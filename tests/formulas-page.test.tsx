import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FormulasPage } from "../src/ui/pages/FormulasPage.js";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import { loadOverlays, overlayFor } from "../src/formulas/overlays/index.js";
import { getWorkspace, resetWorkspace } from "../src/session/workspace.js";
import { DATA_CLEARED_EVENT } from "../src/ui/components/SettingsContent.js";
import {
    FORMULAS,
    formulasByCategory,
    latexToPlainText,
    relatedFormulas,
} from "../src/formulas/index.js";

const SEARCH_PLACEHOLDER = "Search formulas";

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

function stubClipboard(writeText: (text: string) => Promise<void>): void {
    Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText },
    });
}

describe("latexToPlainText", () => {
    it("expands greek letters, superscripts and minus signs", () => {
        expect(latexToPlainText("\\Delta = b^2 - 4ac")).toBe("Δ = b² − 4ac");
    });

    it("expands fractions and square roots", () => {
        expect(latexToPlainText("x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}")).toBe(
            "x = (−b ± √(b² − 4ac))/2a",
        );
    });

    it("keeps simple products and squares readable", () => {
        expect(latexToPlainText("(a+b)^2 = a^2 + 2ab + b^2")).toBe("(a+b)² = a² + 2ab + b²");
        expect(latexToPlainText("\\pi r^2")).toBe("π r²");
    });

    it("converts subscripts that are commands, such as T_\\infty", () => {
        expect(latexToPlainText("T_\\infty")).toBe("T∞");
        expect(latexToPlainText("x_\\mathrm{max}")).toBe("xₘₐₓ");
    });

    it("converts symbol commands that are not greek letters", () => {
        expect(latexToPlainText("\\binom{n}{k}")).toBe("C(n, k)");
        expect(latexToPlainText("a \\mid b")).toBe("a | b");
        expect(latexToPlainText("\\lVert u \\rVert")).toBe("‖ u ‖");
        expect(latexToPlainText("\\hbar = \\frac{h}{2\\pi}")).toBe("ℏ = h/(2π)");
        expect(latexToPlainText("\\ell")).toBe("ℓ");
        expect(latexToPlainText("90^\\circ")).toBe("90°");
        expect(latexToPlainText("a \\equiv b \\pmod{n}")).toBe("a ≡ b (mod n)");
    });

    it("handles fractions whose arguments are commands", () => {
        expect(latexToPlainText("\\frac\\pi2")).toBe("π/2");
    });

    it("drops invisible delimiters", () => {
        expect(latexToPlainText("\\left. x \\right|")).toBe("x |");
    });
});

describe("Formulas page", () => {
    beforeEach(() => {
        window.localStorage.clear();
        window.sessionStorage.clear();
        resetWorkspace();
        stubClipboard(() => Promise.resolve());
    });

    it("shows category and subcategory without uppercase separators", () => {
        renderPage();
        const card = cardFor("Quadratic formula");
        expect(within(card).getByText("Mathematics")).toBeInTheDocument();
        expect(within(card).getByText("Algebra")).toBeInTheDocument();
        expect(within(card).queryByText(/·/)).not.toBeInTheDocument();
        expect(within(card).queryByText("Mathematics · Algebra")).not.toBeInTheDocument();
    });

    it("shows the equation in plain standard notation next to the rendered LaTeX", () => {
        renderPage();
        const card = cardFor("Square of a binomial");
        expect(within(card).getByText("(a+b)² = a² + 2ab + b²")).toBeInTheDocument();
        expect(within(card).getByText("First term")).toBeInTheDocument();
        expect(within(card).getByText(/Conditions:/)).toBeInTheDocument();
    });

    it("renders conditions as prose with inline math", () => {
        renderPage();
        const card = cardFor("Quadratic formula");
        expect(within(card).getByText(/real roots when/)).toBeInTheDocument();
        expect(card.querySelector(".formula-condition__math")).not.toBeNull();
    });

    it("filters the cards by search", () => {
        renderPage();
        fireEvent.change(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), {
            target: { value: "Pythagorean" },
        });
        expect(
            screen.queryByRole("heading", { name: "Quadratic formula" }),
        ).not.toBeInTheDocument();
        expect(screen.getAllByRole("heading", { name: /Pythagorean/ }).length).toBeGreaterThan(0);
    }, 30000);

    it("searches across all categories while a category is selected", () => {
        renderPage();
        expect(screen.getByText(/formulas in Mathematics/)).toBeInTheDocument();
        fireEvent.change(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), {
            target: { value: "Pythagorean" },
        });
        expect(screen.getByText(/across all categories/)).toBeInTheDocument();
        expect(screen.getByRole("combobox", { name: "Category" })).toBeDisabled();
        expect(screen.getByRole("combobox", { name: "Subcategory" })).toBeDisabled();
    }, 30000);

    it("switches to the formula sheet grouped by subcategory", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("tab", { name: "Sheet" }));
        expect(screen.getByRole("heading", { name: "Algebra" })).toBeInTheDocument();
        expect(screen.getByText("Quadratic formula")).toBeInTheDocument();
    }, 30000);

    it("applies the same search inside the sheet view", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("tab", { name: "Sheet" }));
        fireEvent.change(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), {
            target: { value: "Pythagorean" },
        });
        expect(screen.queryByText("Quadratic formula")).not.toBeInTheDocument();
        expect(screen.getAllByText(/Pythagorean/).length).toBeGreaterThan(0);
    }, 30000);

    it("shows the empty state in both views when nothing matches", async () => {
        const user = userEvent.setup();
        renderPage();
        fireEvent.change(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), {
            target: { value: "zzzz-no-such-formula" },
        });
        expect(screen.getByText("No formulas match your filters.")).toBeInTheDocument();
        await user.click(screen.getByRole("tab", { name: "Sheet" }));
        expect(screen.getByText("No formulas match your filters.")).toBeInTheDocument();
    }, 30000);

    it("compact mode keeps the equation and hides explanations", async () => {
        const user = userEvent.setup();
        renderPage();
        expect(
            within(cardFor("Quadratic formula")).getByText("Roots of a quadratic equation."),
        ).toBeInTheDocument();

        await user.click(screen.getByRole("switch", { name: "Compact" }));

        const card = cardFor("Quadratic formula");
        expect(within(card).getByText("x = (−b ± √(b² − 4ac))/2a")).toBeInTheDocument();
        expect(within(card).queryByText("Roots of a quadratic equation.")).not.toBeInTheDocument();
        expect(within(card).queryByText("Leading coefficient")).not.toBeInTheDocument();
        expect(within(card).queryByText(/Conditions:/)).not.toBeInTheDocument();
        expect(within(card).queryByRole("button", { name: /Copy LaTeX/ })).not.toBeInTheDocument();
        expect(window.localStorage.getItem("kalveriel-formula-compact")).toBe("1");
    }, 30000);

    it("renders the first page of cards and reveals more on demand", async () => {
        const user = userEvent.setup();
        const { container } = renderPage();

        expect(container.querySelectorAll(".formula-card")).toHaveLength(40);
        expect(screen.getByText(/Showing 40 of \d+/)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Show more" }));

        expect(container.querySelectorAll(".formula-card")).toHaveLength(80);
        expect(screen.getByText(/Showing 80 of \d+/)).toBeInTheDocument();
    }, 30000);

    it("resets pagination when the search query changes", async () => {
        const user = userEvent.setup();
        const { container } = renderPage();
        await user.click(screen.getByRole("button", { name: "Show more" }));
        expect(container.querySelectorAll(".formula-card")).toHaveLength(80);

        fireEvent.change(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), {
            target: { value: "energy" },
        });

        expect(container.querySelectorAll(".formula-card")).toHaveLength(40);
        expect(screen.getByText(/Showing 40 of \d+/)).toBeInTheDocument();
    }, 30000);

    it("resets pagination when the category changes", async () => {
        const user = userEvent.setup();
        const { container } = renderPage();
        await user.click(screen.getByRole("button", { name: "Show more" }));
        expect(container.querySelectorAll(".formula-card")).toHaveLength(80);

        await user.click(screen.getByRole("combobox", { name: "Category" }));
        await user.click(screen.getByRole("option", { name: /Physics/ }));

        expect(screen.getByText(/formulas in Physics/)).toBeInTheDocument();
        expect(container.querySelectorAll(".formula-card")).toHaveLength(40);
    }, 30000);

    it("hides the show more control when the results fit on one page", () => {
        renderPage();
        fireEvent.change(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), {
            target: { value: "Pythagorean" },
        });
        expect(screen.queryByRole("button", { name: "Show more" })).not.toBeInTheDocument();
    }, 30000);

    it("copies the LaTeX and clears the confirmation afterwards", async () => {
        vi.useFakeTimers();
        const writeText = vi.fn(() => Promise.resolve());
        stubClipboard(writeText);
        try {
            renderPage();
            const card = cardFor("Quadratic formula");
            fireEvent.click(within(card).getByRole("button", { name: /Copy LaTeX/ }));
            await act(async () => {
                await Promise.resolve();
            });
            expect(writeText).toHaveBeenCalledWith("x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}");
            expect(within(card).getByRole("button", { name: "Copied" })).toBeInTheDocument();

            act(() => {
                vi.advanceTimersByTime(2000);
            });

            expect(within(card).getByRole("button", { name: /Copy LaTeX/ })).toBeInTheDocument();
        } finally {
            vi.useRealTimers();
        }
    }, 30000);

    it("persists favorites across mounts", async () => {
        const user = userEvent.setup();
        const { unmount } = renderPage();
        const card = cardFor("Quadratic formula");
        await user.click(
            within(card).getByRole("button", { name: "Add Quadratic formula to favorites" }),
        );
        expect(
            within(card).getByRole("button", { name: "Remove Quadratic formula from favorites" }),
        ).toHaveAttribute("aria-pressed", "true");
        expect(window.localStorage.getItem("kalveriel-formula-favorites")).toContain(
            "math.algebra.quadratic",
        );

        unmount();
        renderPage();

        expect(
            within(cardFor("Quadratic formula")).getByRole("button", {
                name: "Remove Quadratic formula from favorites",
            }),
        ).toHaveAttribute("aria-pressed", "true");
    }, 30000);

    it("names the view tab list", () => {
        renderPage();
        expect(screen.getByRole("tablist", { name: "View" })).toBeInTheDocument();
    });

    it("drops favorites after local data is cleared", async () => {
        const user = userEvent.setup();
        renderPage();
        const card = cardFor("Quadratic formula");
        await user.click(
            within(card).getByRole("button", { name: "Add Quadratic formula to favorites" }),
        );
        window.localStorage.clear();
        act(() => {
            window.dispatchEvent(new Event(DATA_CLEARED_EVENT));
        });
        expect(
            within(card).getByRole("button", { name: "Add Quadratic formula to favorites" }),
        ).toHaveAttribute("aria-pressed", "false");
    }, 30000);

    it("migrates legacy favorite ids when reading storage", () => {
        window.localStorage.setItem(
            "kalveriel-formula-favorites",
            JSON.stringify(["phys.momentum.circular-L", "math.algebra.quadratic"]),
        );

        renderPage();

        const stored = window.localStorage.getItem("kalveriel-formula-favorites") ?? "";
        expect(stored).toContain("phys.momentum.circular-l");
        expect(stored).not.toContain("circular-L");
        expect(stored).toContain("math.algebra.quadratic");
    });

    it("filters to favorites only and shows an empty state without favorites", async () => {
        const user = userEvent.setup();
        const { container } = renderPage();
        await user.click(screen.getByRole("checkbox", { name: "Favorites only" }));
        expect(screen.getByText("No formulas match your filters.")).toBeInTheDocument();
        expect(container.querySelectorAll(".formula-card")).toHaveLength(0);

        await user.click(screen.getByRole("checkbox", { name: "Favorites only" }));
        const card = cardFor("Quadratic formula");
        await user.click(
            within(card).getByRole("button", { name: "Add Quadratic formula to favorites" }),
        );
        await user.click(screen.getByRole("checkbox", { name: "Favorites only" }));

        expect(container.querySelectorAll(".formula-card")).toHaveLength(1);
        expect(cardFor("Quadratic formula")).toBeInTheDocument();
    }, 30000);

    it("offers a target variable and links to Solve and Graph with the expression", () => {
        renderPage();
        const card = cardFor("Quadratic formula");

        expect(within(card).getByRole("combobox", { name: "Solve for" })).toBeInTheDocument();

        const solve = within(card).getByRole("link", { name: /Open in Solve/ });
        const href = solve.getAttribute("href") ?? "";
        const url = new URL(href, "http://localhost");
        expect(url.pathname).toBe("/solve");
        expect(url.searchParams.get("q")).toBe("x = (−b ± √(b² − 4ac))/2a");

        expect(within(card).getByRole("link", { name: /Plot in Graph/ })).toHaveAttribute(
            "href",
            "/graph",
        );
    }, 30000);

    it("lists related formulas from the same subcategory and filters by them", async () => {
        const user = userEvent.setup();
        renderPage();
        const card = cardFor("Quadratic formula");
        const related = within(card).getByRole("button", { name: "Square of a binomial" });
        await user.click(related);
        expect(screen.getByPlaceholderText(SEARCH_PLACEHOLDER)).toHaveValue("Square of a binomial");
    }, 30000);

    it("sends the equation and its name to the notebook", async () => {
        const user = userEvent.setup();
        renderPage();
        const card = cardFor("Quadratic formula");
        await user.click(within(card).getByRole("button", { name: /Send to Notebook/ }));
        expect(getWorkspace().notebook?.cards).toEqual([
            { kind: "expression", text: "x = (−b ± √(b² − 4ac))/2a" },
            { kind: "note", text: "Quadratic formula" },
        ]);
    }, 30000);

    it("localizes formula content for the active locale", async () => {
        render(
            <I18nProvider initialLocale="de">
                <FormulasPage />
            </I18nProvider>,
        );
        expect(
            await screen.findByRole(
                "heading",
                { name: "Quadratische Lösungsformel" },
                { timeout: 15000 },
            ),
        ).toBeInTheDocument();
    }, 30000);

    it("drops a translation overlay that arrives after unmount", async () => {
        const { unmount } = render(
            <I18nProvider initialLocale="de">
                <FormulasPage />
            </I18nProvider>,
        );
        unmount();
        await act(async () => {
            await loadOverlays("de");
        });
        expect(overlayFor("de")).toBeDefined();
    }, 30000);

    it("falls back to defaults when preferences cannot be read", () => {
        const descriptor = Object.getOwnPropertyDescriptor(window, "localStorage");
        Object.defineProperty(window, "localStorage", {
            configurable: true,
            get() {
                throw new Error("blocked");
            },
        });
        try {
            renderPage();
            expect(document.querySelectorAll(".formula-card")).toHaveLength(40);
            expect(screen.getByRole("switch", { name: "Compact" })).not.toBeChecked();
        } finally {
            if (descriptor) Object.defineProperty(window, "localStorage", descriptor);
            else delete (window as { localStorage?: Storage }).localStorage;
        }
    });

    it("filters by subcategory and resets it when the category changes", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("combobox", { name: "Subcategory" }));
        await user.click(screen.getByRole("option", { name: "Algebra" }));
        expect(screen.getByRole("combobox", { name: "Subcategory" })).toHaveTextContent("Algebra");
        expect(screen.getByText(/formulas in Mathematics/)).toBeInTheDocument();

        await user.click(screen.getByRole("combobox", { name: "Category" }));
        await user.click(screen.getByRole("option", { name: /Physics/ }));
        expect(screen.getByRole("combobox", { name: "Subcategory" })).toHaveTextContent("All");
    }, 30000);

    it("removes a favorite again", async () => {
        const user = userEvent.setup();
        renderPage();
        const card = cardFor("Quadratic formula");
        await user.click(
            within(card).getByRole("button", { name: "Add Quadratic formula to favorites" }),
        );
        await user.click(
            within(card).getByRole("button", { name: "Remove Quadratic formula from favorites" }),
        );
        expect(window.localStorage.getItem("kalveriel-formula-favorites")).not.toContain(
            "math.algebra.quadratic",
        );
    }, 30000);

    it("toggles compact mode back off", async () => {
        const user = userEvent.setup();
        renderPage();
        const toggle = screen.getByRole("switch", { name: "Compact" });
        await user.click(toggle);
        await user.click(toggle);
        expect(window.localStorage.getItem("kalveriel-formula-compact")).toBe("0");
        expect(within(cardFor("Quadratic formula")).getByText(/Conditions:/)).toBeInTheDocument();
    }, 30000);

    it("switches back from the sheet to the cards", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("tab", { name: "Sheet" }));
        await user.click(screen.getByRole("tab", { name: "Cards" }));
        expect(document.querySelector(".formula-sheet")).toBeNull();
        expect(document.querySelectorAll(".formula-card")).toHaveLength(40);
    }, 30000);

    it("ignores copy when the clipboard is unavailable", async () => {
        const user = userEvent.setup();
        Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
        renderPage();
        const card = cardFor("Quadratic formula");
        await user.click(within(card).getByRole("button", { name: /Copy LaTeX/ }));
        expect(within(card).getByRole("button", { name: /Copy LaTeX/ })).toBeInTheDocument();
    }, 30000);

    it("keeps the copy label when writing to the clipboard fails", async () => {
        const user = userEvent.setup();
        stubClipboard(() => Promise.reject(new Error("denied")));
        renderPage();
        const card = cardFor("Quadratic formula");
        await user.click(within(card).getByRole("button", { name: /Copy LaTeX/ }));
        await act(async () => {
            await Promise.resolve();
        });
        expect(within(card).getByRole("button", { name: /Copy LaTeX/ })).toBeInTheDocument();
    }, 30000);

    it("shows a variant's note", async () => {
        const withNote = FORMULAS.find((formula) => formula.variants?.some((v) => v.note));
        expect(withNote).toBeDefined();
        renderPage();
        fireEvent.change(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), {
            target: { value: withNote!.name },
        });
        const variants = cardFor(withNote!.name).querySelectorAll(".formula-variant");
        expect(variants.length).toBeGreaterThan(0);
        expect(
            [...variants].some((variant) => variant.querySelector(".formula-card__description")),
        ).toBe(true);
    }, 30000);

    it("hides the related section for a formula with no relatives", () => {
        const lonely = FORMULAS.find((formula) => relatedFormulas(formula).length === 0);
        expect(lonely).toBeDefined();
        renderPage();
        fireEvent.change(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), {
            target: { value: lonely!.name },
        });
        expect(cardFor(lonely!.name).querySelector(".formula-card__related")).toBeNull();
    }, 30000);

    it("hides show more once every result is visible", async () => {
        const user = userEvent.setup();
        const ids = formulasByCategory("Mathematics")
            .slice(0, 41)
            .map((formula) => formula.id);
        window.localStorage.setItem("kalveriel-formula-favorites", JSON.stringify(ids));
        const { container } = renderPage();
        await user.click(screen.getByRole("checkbox", { name: "Favorites only" }));
        expect(container.querySelectorAll(".formula-card")).toHaveLength(40);
        await user.click(screen.getByRole("button", { name: "Show more" }));
        expect(container.querySelectorAll(".formula-card")).toHaveLength(41);
        expect(screen.queryByRole("button", { name: "Show more" })).not.toBeInTheDocument();
    }, 30000);

    it("sends the plain expression to the graph workspace", async () => {
        const user = userEvent.setup();
        renderPage();
        const card = cardFor("Quadratic formula");
        const link = within(card).getByRole("link", { name: /Plot in Graph/ });
        link.addEventListener("click", (event) => event.preventDefault(), { once: true });
        await user.click(link);
        expect(getWorkspace().graph?.expressions).toEqual([
            latexToPlainText("x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}"),
        ]);
    }, 30000);
});
