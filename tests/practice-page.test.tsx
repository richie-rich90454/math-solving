import { describe, it, expect, beforeEach, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import { PracticePage } from "../src/ui/pages/PracticePage.js";
import { DATA_CLEARED_EVENT } from "../src/ui/components/SettingsContent.js";
import { resetWorkspace, sendToPractice } from "../src/session/workspace.js";
import type { PracticeProblem } from "../src/types/index.js";

// jsdom has no ResizeObserver, which Fluent MessageBar uses for reflow.
if (!("ResizeObserver" in window)) {
    window.ResizeObserver = class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
    } as unknown as typeof ResizeObserver;
}

function problem(id = "seed-1"): PracticeProblem {
    return {
        id,
        question: "Solve for x: 2x + 3 = 7",
        questionLatex: "2x + 3 = 7",
        answer: "x = 2",
        answerLatex: "x = 2",
        category: "algebra",
        difficulty: 1,
        hints: ["Subtract 3 from both sides."],
    };
}

function renderPage(): ReturnType<typeof render> {
    return render(
        <I18nProvider>
            <PracticePage />
        </I18nProvider>,
    );
}

describe("Practice page", () => {
    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
        resetWorkspace();
    });

    it("starts a session and reveals hints", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("button", { name: "Start" }));
        expect(await screen.findByText(/Problem 1 of/)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Hint" }));
        expect(document.querySelectorAll(".practice-hints__list li").length).toBe(1);
    });

    it("submits an answer and shows feedback", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("button", { name: "Start" }));
        await user.type(await screen.findByLabelText("Your answer"), "0");
        await user.click(screen.getByRole("button", { name: "Check" }));
        await waitFor(() => expect(screen.getByRole("status")).not.toBeEmptyDOMElement());
    });

    it("explains a wrong answer", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("button", { name: "Start" }));
        await user.type(await screen.findByLabelText("Your answer"), "zzz");
        await user.click(screen.getByRole("button", { name: "Check" }));
        expect(await screen.findByText(/Not quite/, {}, { timeout: 5000 })).toBeInTheDocument();
        expect(
            document.querySelectorAll("#practice-feedback .practice-explanation li").length,
        ).toBeGreaterThan(0);
    });

    it("shows the chosen difficulty while auto-tune suggests another", async () => {
        localStorage.setItem(
            "kalveriel-srs",
            JSON.stringify({ stats: { algebra: { attempts: 5, correct: 5 } } }),
        );
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("checkbox", { name: /Auto-tune difficulty/ }));
        expect(screen.getByText("Suggested: Medium")).toBeInTheDocument();
        expect(screen.getByRole("combobox", { name: "Difficulty" })).toHaveTextContent("Easy");
    });

    it("saves a custom set", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.type(screen.getByLabelText("Set name"), "Warm up");
        await user.click(screen.getByRole("button", { name: "Save set" }));
        expect(screen.getByText("Warm up")).toBeInTheDocument();
        expect(JSON.parse(localStorage.getItem("kalveriel-practice-sets") ?? "[]")).toHaveLength(1);
    });

    it("starts from a solved problem seed only once", async () => {
        sendToPractice([problem()]);
        const first = renderPage();
        expect(await screen.findByText(/Problem 1 of 5/)).toBeInTheDocument();
        first.unmount();
        renderPage();
        expect(await screen.findByText("Set up your session")).toBeInTheDocument();
        expect(screen.queryByText(/Problem 1 of/)).not.toBeInTheDocument();
    });

    it("holds a new seed while a session runs and starts it only on request", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("button", { name: "Start" }));
        expect(await screen.findByText(/Problem 1 of 10/)).toBeInTheDocument();

        act(() => sendToPractice([problem("mid-session")]));

        expect(await screen.findByText("A new problem set is ready.")).toBeInTheDocument();
        expect(screen.getByText(/Problem 1 of 10/)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Start new set" }));
        expect(await screen.findByText(/Problem 1 of 5/)).toBeInTheDocument();
        expect(screen.queryByText("A new problem set is ready.")).not.toBeInTheDocument();
    });

    it("builds a printable worksheet with an answer key", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("button", { name: "Build worksheet" }));
        const dialog = await screen.findByRole("dialog", {}, { timeout: 15000 });
        await user.click(
            await within(dialog).findByRole(
                "button",
                { name: "Generate worksheet" },
                {},
                { timeout: 15000 },
            ),
        );
        expect(await screen.findByText("Answer key", {}, { timeout: 5000 })).toBeInTheDocument();
        expect(
            await screen.findByRole("button", { name: "Print" }, { timeout: 5000 }),
        ).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Close" }));
        expect(screen.queryByText("Answer key")).not.toBeInTheDocument();
    });

    it("shows due study cards with interval and next-due labels", async () => {
        const due = Date.now() - 1000;
        localStorage.setItem(
            "kalveriel-srs",
            JSON.stringify({
                cards: {
                    "algebra:solve": {
                        id: "algebra:solve",
                        problem: { ...problem(), question: "Solve 2x = 4" },
                        ease: 2.5,
                        intervalDays: 3,
                        dueAt: due,
                        lapses: 1,
                        reviews: 2,
                    },
                },
                stats: {},
                updatedAt: due,
            }),
        );
        renderPage();
        expect(await screen.findByText("Study cards")).toBeInTheDocument();
        expect(screen.getByText("1 card due")).toBeInTheDocument();
        expect(screen.getByText(/3 days/)).toBeInTheDocument();
        expect(screen.getByText(/Due now/)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Review due cards" })).toBeInTheDocument();
    });

    it("hides the summary chart until a summary has data", () => {
        renderPage();
        expect(document.querySelector(".practice-chart")).toBeNull();
    });

    it("ticks the elapsed timer in a leaf component", () => {
        vi.useFakeTimers();
        try {
            renderPage();
            fireEvent.click(screen.getByRole("button", { name: "Start" }));
            expect(screen.getByRole("timer")).toHaveTextContent("00:00");
            act(() => {
                vi.advanceTimersByTime(2000);
            });
            expect(screen.getByRole("timer")).toHaveTextContent("00:02");
        } finally {
            vi.useRealTimers();
        }
    });

    it("does not let a pending answer timeout overwrite a new seed session", async () => {
        vi.useFakeTimers();
        try {
            renderPage();
            fireEvent.click(screen.getByRole("button", { name: "Start" }));
            fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "0" } });
            fireEvent.click(screen.getByRole("button", { name: "Check" }));
            await act(async () => {});
            act(() => sendToPractice([problem("mid-session")]));
            fireEvent.click(screen.getByRole("button", { name: "Start new set" }));
            expect(screen.getByText(/Problem 1 of 5/)).toBeInTheDocument();
            await act(async () => {
                vi.advanceTimersByTime(5000);
            });
            expect(screen.getByText(/Problem 1 of 5/)).toBeInTheDocument();
        } finally {
            vi.useRealTimers();
        }
    });

    it("keeps the old answer step from firing when its timer cannot be cleared", async () => {
        vi.useFakeTimers();
        const clear = vi.spyOn(window, "clearTimeout").mockImplementation(() => undefined);
        try {
            renderPage();
            fireEvent.click(screen.getByRole("button", { name: "Start" }));
            fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "0" } });
            fireEvent.click(screen.getByRole("button", { name: "Check" }));
            await act(async () => {});
            act(() => sendToPractice([problem("mid-session")]));
            fireEvent.click(screen.getByRole("button", { name: "Start new set" }));
            await act(async () => {
                vi.advanceTimersByTime(5000);
            });
            expect(screen.getByText(/Problem 1 of 5/)).toBeInTheDocument();
        } finally {
            clear.mockRestore();
            vi.useRealTimers();
        }
    });

    it("does not auto-start a seed that arrived mid-session after New session", async () => {
        const due = Date.now() - 1000;
        localStorage.setItem(
            "kalveriel-srs",
            JSON.stringify({
                cards: {
                    "algebra:solve": {
                        id: "algebra:solve",
                        problem: { ...problem(), question: "Solve 2x = 4" },
                        ease: 2.5,
                        intervalDays: 3,
                        dueAt: due,
                        lapses: 1,
                        reviews: 2,
                    },
                },
                stats: {},
                updatedAt: due,
            }),
        );
        const user = userEvent.setup();
        renderPage();
        await user.click(await screen.findByRole("button", { name: "Review due cards" }));
        expect(await screen.findByText("Problem 1 of 1")).toBeInTheDocument();
        act(() => sendToPractice([problem("mid-session")]));
        expect(await screen.findByText("A new problem set is ready.")).toBeInTheDocument();
        await user.type(await screen.findByLabelText("Your answer"), "0");
        await user.click(screen.getByRole("button", { name: "Check" }));
        expect(
            await screen.findByText("Session summary", {}, { timeout: 5000 }),
        ).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Start new session" }));
        expect(await screen.findByText("Set up your session")).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByText(/Problem 1 of 5/)).toBeNull());
    });

    it("drops study cards after local data is cleared", async () => {
        const due = Date.now() - 1000;
        localStorage.setItem(
            "kalveriel-srs",
            JSON.stringify({
                cards: {
                    "algebra:solve": {
                        id: "algebra:solve",
                        problem: { ...problem(), question: "Solve 2x = 4" },
                        ease: 2.5,
                        intervalDays: 3,
                        dueAt: due,
                        lapses: 1,
                        reviews: 2,
                    },
                },
                stats: {},
                updatedAt: due,
            }),
        );
        renderPage();
        expect(await screen.findByText("Study cards")).toBeInTheDocument();
        localStorage.clear();
        act(() => {
            window.dispatchEvent(new Event(DATA_CLEARED_EVENT));
        });
        expect(screen.queryByText("Study cards")).toBeNull();
    });
});
