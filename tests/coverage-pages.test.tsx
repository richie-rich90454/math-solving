import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FormulasPage } from "../src/ui/pages/FormulasPage.js";
import { PracticePage } from "../src/ui/pages/PracticePage.js";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import { resetWorkspace, sendToPractice } from "../src/session/workspace.js";
import type { PracticeProblem, SolverCategory } from "../src/types/index.js";

const rearrange = vi.hoisted(() => ({
    current: null as null | { error?: string; result?: string },
    shouldThrow: false,
}));

vi.mock("../src/tools/EquationRearranger.js", () => ({
    EquationRearranger: class {
        rearrange(): { result: string; steps: string[]; error?: string } {
            if (rearrange.shouldThrow) throw new Error("boom");
            return { result: "", steps: [], ...(rearrange.current ?? {}) };
        }
    },
}));

const practiceStore = vi.hoisted(() => ({ save: vi.fn(), getAll: vi.fn() }));

vi.mock("../src/storage/PracticeStore.js", () => ({
    PracticeStore: class {
        save = practiceStore.save;
        getAll = practiceStore.getAll;
    },
}));

vi.mock("../src/graph/ChartRenderer.js", () => ({
    ChartRenderer: class {
        renderBar = vi.fn();
        destroy = vi.fn();
    },
}));

// jsdom has no ResizeObserver, which Fluent MessageBar uses for reflow.
if (!("ResizeObserver" in window)) {
    window.ResizeObserver = class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
    } as unknown as typeof ResizeObserver;
}

function renderPage(): ReturnType<typeof render> {
    return render(
        <I18nProvider>
            <FormulasPage />
        </I18nProvider>,
    );
}

function cardFor(name: string): HTMLElement {
    const card = screen.getByRole("heading", { name }).closest(".formula-card");
    if (!(card instanceof HTMLElement)) throw new Error(`No card for ${name}`);
    return card;
}

async function chooseTarget(
    user: ReturnType<typeof userEvent.setup>,
    option: RegExp,
): Promise<void> {
    const card = cardFor("Quadratic formula");
    await user.click(within(card).getByRole("combobox", { name: "Solve for" }));
    await user.click(await screen.findByRole("option", { name: option }));
}

function solveQuery(card: HTMLElement): string | null {
    const href = within(card)
        .getByRole("link", { name: /Open in Solve/ })
        .getAttribute("href");
    return new URL(href ?? "", "http://localhost").searchParams.get("q");
}

describe("Formulas page - target variable", () => {
    beforeEach(() => {
        window.localStorage.clear();
        window.sessionStorage.clear();
        resetWorkspace();
        rearrange.current = null;
        rearrange.shouldThrow = false;
    });

    it("rearranges the formula for the chosen variable", async () => {
        const user = userEvent.setup();
        rearrange.current = { result: "x = 3" };
        renderPage();
        await chooseTarget(user, /^a — /);
        const card = cardFor("Quadratic formula");
        await waitFor(() =>
            expect(within(card).getByRole("combobox", { name: "Solve for" })).toHaveTextContent(
                "a — Leading coefficient",
            ),
        );
        expect(solveQuery(card)).toBe("x = 3");
    }, 30000);

    it("goes back to the whole formula", async () => {
        const user = userEvent.setup();
        rearrange.current = { result: "x = 3" };
        renderPage();
        await chooseTarget(user, /^a — /);
        const card = cardFor("Quadratic formula");
        await waitFor(() => expect(solveQuery(card)).toBe("x = 3"));
        await user.click(within(card).getByRole("combobox", { name: "Solve for" }));
        await user.click(await screen.findByRole("option", { name: "Whole formula" }));
        expect(within(card).getByRole("combobox", { name: "Solve for" })).toHaveTextContent(
            "Whole formula",
        );
        expect(solveQuery(card)).toBe("x = (−b ± √(b² − 4ac))/2a");
    }, 30000);

    it("keeps the plain formula when rearranging reports an error", async () => {
        const user = userEvent.setup();
        rearrange.current = { error: "No solution for b found.", result: "" };
        renderPage();
        await chooseTarget(user, /^b — /);
        const card = cardFor("Quadratic formula");
        await waitFor(() =>
            expect(within(card).getByRole("combobox", { name: "Solve for" })).toHaveTextContent(
                /^b — /,
            ),
        );
        expect(solveQuery(card)).toBe("x = (−b ± √(b² − 4ac))/2a");
    }, 30000);

    it("keeps the plain formula when rearranging returns nothing", async () => {
        const user = userEvent.setup();
        rearrange.current = { result: "" };
        renderPage();
        await chooseTarget(user, /^c — /);
        const card = cardFor("Quadratic formula");
        await waitFor(() =>
            expect(within(card).getByRole("combobox", { name: "Solve for" })).toHaveTextContent(
                /^c — /,
            ),
        );
        expect(solveQuery(card)).toBe("x = (−b ± √(b² − 4ac))/2a");
    }, 30000);

    it("survives a failing rearranger", async () => {
        const user = userEvent.setup();
        rearrange.shouldThrow = true;
        renderPage();
        await chooseTarget(user, /^a — /);
        const card = cardFor("Quadratic formula");
        await waitFor(() =>
            expect(within(card).getByRole("combobox", { name: "Solve for" })).toHaveTextContent(
                /^a — /,
            ),
        );
        expect(solveQuery(card)).toBe("x = (−b ± √(b² − 4ac))/2a");
    }, 30000);

    it("ignores a result that resolves after the target changed", async () => {
        rearrange.current = { result: "x = 3" };
        renderPage();
        const card = cardFor("Quadratic formula");
        const combobox = () => within(card).getByRole("combobox", { name: "Solve for" });
        fireEvent.click(combobox());
        fireEvent.click(await screen.findByRole("option", { name: /^a — / }));
        fireEvent.click(combobox());
        fireEvent.click(await screen.findByRole("option", { name: /^b — / }));
        // The first target's result is still pending, so the second target shows the plain text.
        expect(solveQuery(card)).toBe("x = (−b ± √(b² − 4ac))/2a");
        await act(async () => {
            await Promise.resolve();
        });
    }, 30000);

    it("ignores a result that resolves after unmount", async () => {
        rearrange.current = { result: "x = 3" };
        const { unmount } = renderPage();
        const card = cardFor("Quadratic formula");
        fireEvent.click(within(card).getByRole("combobox", { name: "Solve for" }));
        fireEvent.click(await screen.findByRole("option", { name: /^a — / }));
        unmount();
        await act(async () => {
            await Promise.resolve();
        });
    }, 30000);
});

function problemFor(index: number, category: SolverCategory, answer: string): PracticeProblem {
    return {
        id: `seed-${index}`,
        question: `Seed question ${index}`,
        questionLatex: "x",
        answer,
        answerLatex: answer,
        category,
        difficulty: 1,
        hints: [`Hint ${index}`],
    };
}

interface SeedCard {
    problem: PracticeProblem;
    intervalDays?: number;
    dueAt?: number;
}

function seedSrs(entries: SeedCard[]): void {
    const cards: Record<string, unknown> = {};
    for (const { problem, intervalDays = 1, dueAt = Date.now() - 1000 } of entries) {
        const id = `${problem.category}:${problem.question.trim().toLowerCase()}`;
        cards[id] = { id, problem, ease: 2.5, intervalDays, dueAt, lapses: 0, reviews: 1 };
    }
    localStorage.setItem(
        "kalveriel-srs",
        JSON.stringify({ cards, stats: {}, updatedAt: Date.now() }),
    );
}

function renderPractice(): ReturnType<typeof render> {
    return render(
        <I18nProvider>
            <PracticePage />
        </I18nProvider>,
    );
}

async function answerCurrent(
    user: ReturnType<typeof userEvent.setup>,
    text: string,
    next: RegExp,
): Promise<void> {
    const input = await screen.findByLabelText("Your answer");
    await user.clear(input);
    await user.type(input, text);
    await user.click(screen.getByRole("button", { name: "Check" }));
    expect(await screen.findByText(next, {}, { timeout: 5000 })).toBeInTheDocument();
}

describe("Practice page - full sessions", () => {
    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
        resetWorkspace();
        practiceStore.save.mockReset().mockResolvedValue(undefined);
        practiceStore.getAll.mockReset().mockResolvedValue([]);
    });

    it("runs a session with a mistake, saves it and restarts", async () => {
        seedSrs([
            { problem: problemFor(1, "algebra", "2") },
            { problem: problemFor(2, "algebra", "3") },
            { problem: problemFor(3, "algebra", "4") },
            { problem: problemFor(4, "algebra", "5") },
            { problem: problemFor(5, "algebra", "6") },
        ]);
        practiceStore.getAll.mockResolvedValue([
            {
                id: "old-session",
                date: Date.now() - 1000,
                problems: [{ problemId: "seed-1", correct: true, timeMs: 10 }],
                score: 100,
            },
            {
                id: "older-session",
                date: Date.now() - 5000,
                problems: [{ problemId: "seed-2", correct: false, timeMs: 10 }],
                score: 0,
            },
        ]);
        const user = userEvent.setup();
        renderPractice();
        await user.click(screen.getByRole("combobox", { name: "Problems" }));
        await user.click(screen.getByRole("option", { name: "5 problems" }));
        await user.click(screen.getByRole("button", { name: "Start" }));

        expect(await screen.findByText("Problem 1 of 5")).toBeInTheDocument();
        await answerCurrent(user, "2", /Problem 2 of 5/);
        await answerCurrent(user, "zzz", /Problem 3 of 5/);
        await answerCurrent(user, "4", /Problem 4 of 5/);
        await answerCurrent(user, "5", /Problem 5 of 5/);
        await answerCurrent(user, "6", /Session summary/);

        expect(screen.getByText("80%")).toBeInTheDocument();
        expect(screen.getByText("Problem 2")).toBeInTheDocument();
        expect(practiceStore.save).toHaveBeenCalledTimes(1);
        await waitFor(() =>
            expect(document.querySelector(".practice-chart__canvas")).not.toBeNull(),
        );
        await waitFor(() =>
            expect(document.querySelector(".practice-history__item")).not.toBeNull(),
        );
        expect(document.querySelectorAll(".practice-history__item")).toHaveLength(2);

        const add = screen.getByRole("button", { name: "Add to study cards" });
        await user.click(add);
        expect(screen.getByRole("button", { name: "Added" })).toBeDisabled();

        await user.click(screen.getByRole("button", { name: "Start new session" }));
        expect(await screen.findByText("Set up your session")).toBeInTheDocument();
    }, 30000);

    it("charts several categories and reports storage failures", async () => {
        seedSrs([
            { problem: problemFor(1, "algebra", "2") },
            { problem: problemFor(2, "calculus", "3") },
            { problem: problemFor(3, "algebra", "4") },
            { problem: problemFor(4, "calculus", "5") },
            { problem: problemFor(5, "algebra", "6") },
        ]);
        practiceStore.save.mockRejectedValue(new Error("quota"));
        practiceStore.getAll.mockRejectedValue(new Error("blocked"));
        const user = userEvent.setup();
        renderPractice();
        await user.click(screen.getByRole("combobox", { name: "Problems" }));
        await user.click(screen.getByRole("option", { name: "5 problems" }));
        await user.click(screen.getByRole("button", { name: "Start" }));
        expect(await screen.findByText("Problem 1 of 5")).toBeInTheDocument();
        await answerCurrent(user, "2", /Problem 2 of 5/);
        await answerCurrent(user, "3", /Problem 3 of 5/);
        await answerCurrent(user, "4", /Problem 4 of 5/);
        await answerCurrent(user, "5", /Problem 5 of 5/);
        await answerCurrent(user, "6", /Session summary/);

        expect(screen.getByText("Could not save this session.")).toBeInTheDocument();
        expect(await screen.findByText("Could not load saved sessions.")).toBeInTheDocument();
        expect(screen.getByText("Saved sessions will appear here.")).toBeInTheDocument();
        expect(screen.getByText("100%")).toBeInTheDocument();
    }, 30000);

    it("shows due labels for future and new study cards without a review button", () => {
        seedSrs([
            {
                problem: problemFor(1, "algebra", "2"),
                intervalDays: 0,
                dueAt: Date.now() + 2 * 86_400_000,
            },
        ]);
        renderPractice();
        expect(screen.getByText("Study cards")).toBeInTheDocument();
        expect(screen.getByText(/New/)).toBeInTheDocument();
        expect(screen.getByText(/Due in 2 days/)).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Review due cards" })).not.toBeInTheDocument();
    }, 30000);
});

describe("Practice page - setup controls", () => {
    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
        resetWorkspace();
        practiceStore.save.mockReset().mockResolvedValue(undefined);
        practiceStore.getAll.mockReset().mockResolvedValue([]);
    });

    it("changes categories, difficulty, count and review options", async () => {
        seedSrs([{ problem: problemFor(1, "algebra", "2") }]);
        const user = userEvent.setup();
        renderPractice();
        const algebra = screen.getByRole("checkbox", { name: "Algebra" });
        await user.click(algebra);
        await user.click(algebra);

        for (const level of ["Easy", "Medium", "Hard"]) {
            await user.click(screen.getByRole("combobox", { name: "Difficulty" }));
            await user.click(screen.getByRole("option", { name: level }));
        }
        expect(screen.getByRole("combobox", { name: "Difficulty" })).toHaveTextContent("Hard");

        await user.click(screen.getByRole("combobox", { name: "Problems" }));
        await user.click(screen.getByRole("option", { name: "15 problems" }));
        expect(screen.getByRole("combobox", { name: "Problems" })).toHaveTextContent("15 problems");

        const reviews = screen.getByRole("checkbox", { name: /Review 1 due problem/ });
        await user.click(reviews);
        await user.click(reviews);
    }, 30000);

    it("starts without including due reviews", async () => {
        seedSrs([{ problem: problemFor(1, "algebra", "2") }]);
        const user = userEvent.setup();
        renderPractice();
        await user.click(screen.getByRole("checkbox", { name: /Review 1 due problem/ }));
        await user.click(screen.getByRole("button", { name: "Start" }));
        expect(await screen.findByText("Problem 1 of 10")).toBeInTheDocument();
    }, 30000);

    it("saves, loads and deletes a custom set", async () => {
        const user = userEvent.setup();
        renderPractice();
        const nameInput = screen.getByLabelText("Set name");
        await user.click(nameInput);
        await user.keyboard("{Enter}");
        await user.type(nameInput, "My set{Enter}");
        expect(screen.getByText("My set")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Load" }));
        await user.click(screen.getByRole("button", { name: "Delete" }));
        expect(screen.queryByText("My set")).toBeNull();
    }, 30000);

    it("starts a review session from the study list", async () => {
        seedSrs([{ problem: problemFor(1, "algebra", "2") }]);
        const user = userEvent.setup();
        renderPractice();
        await user.click(screen.getByRole("button", { name: "Review due cards" }));
        expect(await screen.findByText("Problem 1 of 1")).toBeInTheDocument();
    }, 30000);

    it("dismisses a pending seed", async () => {
        const user = userEvent.setup();
        renderPractice();
        await user.click(screen.getByRole("button", { name: "Start" }));
        act(() => sendToPractice([problemFor(9, "algebra", "2")]));
        expect(await screen.findByText("A new problem set is ready.")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Dismiss" }));
        await waitFor(() => expect(screen.queryByText("A new problem set is ready.")).toBeNull());
    }, 30000);

    it("starts cleanly when the seed marker cannot be read", () => {
        const descriptor = Object.getOwnPropertyDescriptor(window, "sessionStorage");
        Object.defineProperty(window, "sessionStorage", {
            configurable: true,
            get() {
                throw new Error("blocked");
            },
        });
        try {
            renderPractice();
            expect(screen.getByText("Set up your session")).toBeInTheDocument();
        } finally {
            if (descriptor) Object.defineProperty(window, "sessionStorage", descriptor);
            else delete (window as { sessionStorage?: Storage }).sessionStorage;
        }
    }, 30000);

    it("ignores an empty answer submission", async () => {
        const user = userEvent.setup();
        renderPractice();
        await user.click(screen.getByRole("button", { name: "Start" }));
        const input = await screen.findByLabelText("Your answer");
        fireEvent.submit(input.closest("form")!);
        expect(screen.getByText("Problem 1 of 10")).toBeInTheDocument();
    }, 30000);
});

describe("Practice page - worksheet", () => {
    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
        resetWorkspace();
        practiceStore.save.mockReset().mockResolvedValue(undefined);
        practiceStore.getAll.mockReset().mockResolvedValue([]);
    });

    it("validates options, builds a worksheet and prints it", async () => {
        const user = userEvent.setup();
        const print = vi.spyOn(window, "print").mockImplementation(() => undefined);
        renderPractice();
        await user.click(screen.getByRole("button", { name: "Build worksheet" }));
        // Anchor on the worksheet heading so the right dialog is used even when
        // a parallel test run leaves another surface mounted for a moment.
        const heading = await screen.findByText("Worksheet builder", {}, { timeout: 15000 });
        const dialog = heading.closest('[role="dialog"]') as HTMLElement;
        expect(dialog).not.toBeNull();

        // Tabster may mark the surface aria-hidden for a moment while another
        // modalizer settles under parallel load, so match hidden nodes too.
        const hidden = { hidden: true };
        for (const name of ["Algebra", "Arithmetic", "Trigonometry", "Calculus"]) {
            const checkbox = await within(dialog).findByRole(
                "checkbox",
                { name, ...hidden },
                { timeout: 15000 },
            );
            await user.click(checkbox);
        }
        await user.click(
            within(dialog).getByRole("button", { name: "Generate worksheet", ...hidden }),
        );
        expect(screen.getByText("Choose at least one category.")).toBeInTheDocument();

        await user.click(within(dialog).getByRole("checkbox", { name: "Algebra", ...hidden }));
        await user.click(within(dialog).getByRole("checkbox", { name: "Easy", ...hidden }));
        await user.click(within(dialog).getByRole("checkbox", { name: "Medium", ...hidden }));
        await user.click(
            within(dialog).getByRole("button", { name: "Generate worksheet", ...hidden }),
        );
        expect(screen.getByText("Choose at least one difficulty.")).toBeInTheDocument();

        await user.click(within(dialog).getByRole("checkbox", { name: "Easy", ...hidden }));
        await user.click(within(dialog).getByRole("combobox", { name: "Problems", ...hidden }));
        await user.click(screen.getByRole("option", { name: "15 problems" }));
        await user.click(
            within(dialog).getByRole("checkbox", { name: "Include answer key", ...hidden }),
        );
        // A fixed random source makes every generated problem identical, so the
        // worksheet's duplicate-avoidance loop retries before giving up.
        const random = vi.spyOn(Math, "random").mockReturnValue(0.5);
        try {
            await user.click(
                within(dialog).getByRole("button", { name: "Generate worksheet", ...hidden }),
            );
        } finally {
            random.mockRestore();
        }

        await waitFor(
            () => expect(screen.queryAllByRole("dialog", { hidden: true })).toHaveLength(0),
            { timeout: 5000 },
        );
        expect(await screen.findByText("Practice worksheet")).toBeInTheDocument();
        expect(screen.queryByText("Answer key")).toBeNull();
        await user.click(await screen.findByRole("button", { name: "Print" }, { timeout: 5000 }));
        expect(print).toHaveBeenCalled();
        await user.click(screen.getByRole("button", { name: "Close" }));
        expect(screen.queryByText("Practice worksheet")).toBeNull();
    }, 30000);

    it("closes the builder with cancel and escape", async () => {
        const user = userEvent.setup();
        renderPractice();
        await user.click(screen.getByRole("button", { name: "Build worksheet" }));
        await user.click(await screen.findByRole("button", { name: "Cancel" }, { timeout: 5000 }));
        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), { timeout: 5000 });

        await user.click(screen.getByRole("button", { name: "Build worksheet" }));
        await user.keyboard("{Escape}");
        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    }, 30000);
});
