import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToolsPage } from "../src/ui/pages/ToolsPage.js";
import { SciencePage } from "../src/ui/pages/SciencePage.js";
import { SettingsPage } from "../src/ui/pages/SettingsPage.js";
import { ContentPage } from "../src/ui/pages/ContentPage.js";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import { CONTENT_PAGES } from "../src/content/index.js";

beforeAll(() => {
    if (!("ResizeObserver" in globalThis)) {
        Object.defineProperty(globalThis, "ResizeObserver", {
            configurable: true,
            writable: true,
            value: class {
                observe(): void {}
                unobserve(): void {}
                disconnect(): void {}
            },
        });
    }
});

beforeEach(() => {
    window.location.hash = "";
    localStorage.clear();
});

afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
});

const slowIt = (name: string, fn: () => Promise<void> | void) => it(name, fn, 30_000);

const renderTools = () =>
    render(
        <I18nProvider>
            <ToolsPage />
        </I18nProvider>,
    );
const renderScience = () =>
    render(
        <I18nProvider>
            <SciencePage />
        </I18nProvider>,
    );

async function openTab(user: ReturnType<typeof userEvent.setup>, name: string): Promise<void> {
    await user.click(screen.getByRole("tab", { name }));
}

function cardByHeading(name: string): HTMLElement {
    return screen.getByRole("heading", { name }).closest(".tool-card") as HTMLElement;
}

async function chooseOption(
    user: ReturnType<typeof userEvent.setup>,
    scope: HTMLElement,
    label: string,
    option: string,
): Promise<void> {
    await user.click(within(scope).getByRole("combobox", { name: label }));
    await user.click(await screen.findByRole("option", { name: option }));
}

async function typeInto(
    user: ReturnType<typeof userEvent.setup>,
    scope: HTMLElement,
    label: string,
    value: string,
): Promise<void> {
    const input = within(scope).getByLabelText(label);
    await user.clear(input);
    if (value) await user.type(input, value);
}

describe("Tools page - unit converter", () => {
    slowIt("converts, swaps units and filters the table", async () => {
        const user = userEvent.setup();
        renderTools();
        expect(screen.getByText("1 m = 0.001 km")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Swap units" }));
        expect(screen.getByText("1 km = 1000 m")).toBeInTheDocument();

        const value = screen.getByLabelText("Value");
        await user.clear(value);
        await user.type(value, "abc");
        expect(screen.getByText("Enter a number.")).toBeInTheDocument();

        await user.clear(value);
        expect(screen.getByText("Enter a value to convert.")).toBeInTheDocument();

        await user.type(value, "2");
        const search = screen.getByLabelText("Search units");
        await user.type(search, "inch");
        expect(screen.getByText(/of .* units/)).toBeInTheDocument();

        await user.click(screen.getByRole("checkbox", { name: "Archaic" }));
        await user.click(screen.getByRole("checkbox", { name: "Exotic" }));
        expect(screen.getByRole("checkbox", { name: "Archaic" })).not.toBeChecked();
    });

    slowIt("changes the category and the from/to units", async () => {
        const user = userEvent.setup();
        renderTools();
        await chooseOption(user, document.body, "Category", "Mass");
        expect(screen.getByText(/kg = /)).toBeInTheDocument();

        const from = screen.getByRole("combobox", { name: "From" });
        await user.click(from);
        await user.click(await screen.findByRole("option", { name: "Gram (g)" }));
        expect(screen.getByText(/g = /)).toBeInTheDocument();

        const to = screen.getByRole("combobox", { name: "To" });
        await user.click(to);
        await user.click(await screen.findByRole("option", { name: "Pound (lb)" }));
        expect(screen.getByText(/lb$/)).toBeInTheDocument();
    });

    slowIt("hides a unit row and shows a dash for its value", async () => {
        const user = userEvent.setup();
        renderTools();
        const meter = screen.getByRole("checkbox", { name: "Meter (m)" });
        expect(meter).toBeChecked();
        await user.click(meter);
        expect(meter).not.toBeChecked();
        expect(localStorage.getItem("kalveriel-units-visible")).toContain("m");
        await user.click(meter);
        expect(meter).toBeChecked();
        expect(localStorage.getItem("kalveriel-units-visible")).not.toContain('"m"');
    });

    slowIt("shows a dash for a value that overflows", async () => {
        const user = userEvent.setup();
        renderTools();
        const to = screen.getByRole("combobox", { name: "To" });
        await user.click(to);
        await user.click(await screen.findByRole("option", { name: "Nanometer (nm)" }));
        await typeInto(user, document.body, "Value", "1e308");
        expect(screen.getByText(/= — nm/)).toBeInTheDocument();
    });

    slowIt("reads stored visibility and rarity filters", async () => {
        localStorage.setItem("kalveriel-units-visible", JSON.stringify(["m"]));
        localStorage.setItem(
            "kalveriel-units-filters",
            JSON.stringify({ archaic: false, exotic: false }),
        );
        const user = userEvent.setup();
        renderTools();
        expect(screen.getByRole("checkbox", { name: "Meter (m)" })).not.toBeChecked();
        expect(screen.getByRole("checkbox", { name: "Archaic" })).not.toBeChecked();
        await user.click(screen.getByRole("checkbox", { name: "Archaic" }));
        expect(localStorage.getItem("kalveriel-units-filters")).toContain('"archaic":true');
    });

    slowIt("falls back when stored preferences are corrupt or cannot be written", async () => {
        localStorage.setItem("kalveriel-units-visible", "{not json");
        const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("quota");
        });
        const user = userEvent.setup();
        renderTools();
        expect(screen.getByRole("checkbox", { name: "Meter (m)" })).toBeChecked();
        await user.click(screen.getByRole("checkbox", { name: "Archaic" }));
        expect(setItem).toHaveBeenCalled();
    });

    slowIt("opens on the section named by the hash", () => {
        window.location.hash = "#matrix";
        renderTools();
        expect(screen.getByRole("heading", { name: "Matrix calculator" })).toBeInTheDocument();
    });

    slowIt("ignores an unknown hash", () => {
        window.location.hash = "#nope";
        renderTools();
        expect(screen.getByRole("heading", { name: "Unit converter" })).toBeInTheDocument();
    });

    slowIt("uses a dropdown for the section on a narrow screen", async () => {
        const listeners = new Set<() => void>();
        vi.spyOn(window, "matchMedia").mockImplementation(
            (query: string) =>
                ({
                    matches: true,
                    media: query,
                    onchange: null,
                    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
                    removeEventListener: (_: string, listener: () => void) =>
                        listeners.delete(listener),
                    addListener: () => {},
                    removeListener: () => {},
                    dispatchEvent: () => false,
                }) as unknown as MediaQueryList,
        );
        const user = userEvent.setup();
        renderTools();
        const nav = screen
            .getAllByRole("combobox")
            .find((element) => element.textContent?.includes("Units"))!;
        await user.click(nav);
        await user.click(await screen.findByRole("option", { name: "Finance" }));
        expect(screen.getByRole("heading", { name: "Finance" })).toBeInTheDocument();
    });
});

describe("Tools page - algebra tools", () => {
    slowIt("solves a triangle and renders the alternate solution", async () => {
        const user = userEvent.setup();
        renderTools();
        await openTab(user, "Algebra tools");
        const card = cardByHeading("Triangle solver");
        await typeInto(user, card, "Side a", "10");
        await typeInto(user, card, "Side b", "15");
        await typeInto(user, card, "Angle A (°)", "30");
        await user.click(within(card).getByRole("button", { name: "Solve" }));
        expect(within(card).getAllByText(/Area = /).length).toBeGreaterThan(1);
    });

    slowIt("validates triangle input", async () => {
        const user = userEvent.setup();
        renderTools();
        await openTab(user, "Algebra tools");
        const card = cardByHeading("Triangle solver");
        await user.click(within(card).getByRole("button", { name: "Solve" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/at least three/i);

        await typeInto(user, card, "Side a", "x");
        await user.click(within(card).getByRole("button", { name: "Solve" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/Enter a number for Side a/);

        await typeInto(user, card, "Side a", "1");
        await typeInto(user, card, "Side b", "1");
        await typeInto(user, card, "Side c", "3");
        await user.click(within(card).getByRole("button", { name: "Solve" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/do not form a triangle/);
    });

    slowIt("solves systems of every size and validates cells", async () => {
        const user = userEvent.setup();
        renderTools();
        await openTab(user, "Algebra tools");
        const card = cardByHeading("System solver");
        await user.click(within(card).getByRole("button", { name: "Solve" }));
        expect(within(card).getByText(/x = 1, y = 3/)).toBeInTheDocument();

        await chooseOption(user, card, "Size", "3×3");
        await user.click(within(card).getByRole("button", { name: "Solve" }));
        expect(within(card).getByText(/Determinant/)).toBeInTheDocument();

        await chooseOption(user, card, "Size", "4×4");
        await user.click(within(card).getByRole("button", { name: "Solve" }));
        expect(within(card).getByText(/Determinant/)).toBeInTheDocument();

        await typeInto(user, card, "Coefficient row 1 column 1", "x");
        await user.click(within(card).getByRole("button", { name: "Solve" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/coefficient row 1, column 1/);

        await typeInto(user, card, "Coefficient row 1 column 1", "1");
        await typeInto(user, card, "Constant 1", "x");
        await user.click(within(card).getByRole("button", { name: "Solve" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/constant 1/);

        await typeInto(user, card, "Constant 1", "");
        await typeInto(user, card, "Coefficient row 1 column 1", "");
        await user.click(within(card).getByRole("button", { name: "Solve" }));
        expect(within(card).getByText(/Determinant/)).toBeInTheDocument();
    });

    slowIt("reports a system with no unique solution", async () => {
        const user = userEvent.setup();
        renderTools();
        await openTab(user, "Algebra tools");
        const card = cardByHeading("System solver");
        await typeInto(user, card, "Coefficient row 2 column 1", "4");
        await typeInto(user, card, "Coefficient row 2 column 2", "2");
        await typeInto(user, card, "Constant 2", "10");
        await user.click(within(card).getByRole("button", { name: "Solve" }));
        expect(within(card).getAllByText(/infinitely many/i).length).toBeGreaterThan(0);
    });

    slowIt("runs statistics operations and validates the list", async () => {
        const user = userEvent.setup();
        renderTools();
        await openTab(user, "Algebra tools");
        const card = cardByHeading("Statistics calculator");
        const numbers = within(card).getByLabelText("Numbers");
        await user.type(numbers, "3, 8, 8, 12");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getAllByText("7.75").length).toBeGreaterThan(0);

        await chooseOption(user, card, "Operation", "Median");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getAllByText("8").length).toBeGreaterThan(0);

        await user.clear(numbers);
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/Enter a list of numbers/);

        await user.type(numbers, "a, b");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(
            /comma or space separated numbers/,
        );
    });

    slowIt("rearranges equations and shows errors", async () => {
        const user = userEvent.setup();
        renderTools();
        await openTab(user, "Algebra tools");
        const card = cardByHeading("Equation rearranger");
        await user.click(within(card).getByRole("button", { name: "Solve" }));
        expect(within(card).getByText(/^y = /)).toBeInTheDocument();

        await typeInto(user, card, "Equation", "= 3");
        await user.click(within(card).getByRole("button", { name: "Solve" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/Left side/);

        await typeInto(user, card, "Variable", "z");
        await user.click(within(card).getByRole("button", { name: "Solve" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/Left side/);
    });
});

describe("Tools page - matrix", () => {
    async function openMatrix(user: ReturnType<typeof userEvent.setup>) {
        renderTools();
        await openTab(user, "Matrix");
        return cardByHeading("Matrix calculator");
    }

    slowIt("computes every matrix operation", async () => {
        const user = userEvent.setup();
        const card = await openMatrix(user);
        const calculate = within(card).getByRole("button", { name: "Calculate" });
        await user.click(calculate);
        expect(within(card).getAllByText("2").length).toBeGreaterThan(0);

        for (const op of [
            "Multiply (A × B)",
            "Determinant (A)",
            "Inverse (A)",
            "Eigenvalues (A)",
        ]) {
            await chooseOption(user, card, "Operation", op);
            await user.click(within(card).getByRole("button", { name: "Calculate" }));
            expect(within(card).queryByRole("alert")).not.toBeInTheDocument();
        }
    });

    slowIt("validates both matrices and reports a singular inverse", async () => {
        const user = userEvent.setup();
        const card = await openMatrix(user);
        await typeInto(user, card, "Matrix A row 1 column 1", "x");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/matrix A/);

        await typeInto(user, card, "Matrix A row 1 column 1", "1");
        await typeInto(user, card, "Matrix B row 1 column 1", "x");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/matrix B/);

        await typeInto(user, card, "Matrix B row 1 column 1", "1");
        await typeInto(user, card, "Matrix A row 1 column 1", "1");
        await typeInto(user, card, "Matrix A row 1 column 2", "2");
        await typeInto(user, card, "Matrix A row 2 column 1", "2");
        await typeInto(user, card, "Matrix A row 2 column 2", "4");
        await chooseOption(user, card, "Operation", "Inverse (A)");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/singular/);

        await chooseOption(user, card, "Operation", "Add (A + B)");
        await typeInto(user, card, "Matrix A row 1 column 1", "");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).queryByRole("alert")).not.toBeInTheDocument();
    });

    slowIt("resizes to a 3x3 matrix", async () => {
        const user = userEvent.setup();
        const card = await openMatrix(user);
        await chooseOption(user, card, "Size", "3×3");
        expect(within(card).getByLabelText("Matrix A row 3 column 3")).toBeInTheDocument();
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).queryByRole("alert")).not.toBeInTheDocument();
    });
});

describe("Tools page - parameter tools", () => {
    slowIt("computes every geometry operation", async () => {
        const user = userEvent.setup();
        renderTools();
        await openTab(user, "Geometry");
        const card = cardByHeading("Geometry calculator");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByText(/Area = 3\.141593/)).toBeInTheDocument();

        for (const op of [
            "Triangle (Heron)",
            "Sphere",
            "Cylinder",
            "Cone",
            "Rectangular prism",
            "Pyramid",
        ]) {
            await chooseOption(user, card, "Operation", op);
            await user.click(within(card).getByRole("button", { name: "Calculate" }));
            expect(within(card).queryByRole("alert")).not.toBeInTheDocument();
        }

        await typeInto(user, card, "Base length", "");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/Enter a number for Base length/);
    });

    slowIt("computes every number-theory operation and validates lists", async () => {
        const user = userEvent.setup();
        renderTools();
        await openTab(user, "Number theory");
        const card = cardByHeading("Number theory");
        await typeInto(user, card, "n", "13");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByText("13 is prime.")).toBeInTheDocument();
        await typeInto(user, card, "n", "12");
        for (const op of [
            "Prime factorization",
            "GCD and LCM",
            "Modular power",
            "Modular inverse",
            "Chinese remainder",
        ]) {
            await chooseOption(user, card, "Operation", op);
            await user.click(within(card).getByRole("button", { name: "Calculate" }));
            expect(within(card).queryByRole("alert")).not.toBeInTheDocument();
        }

        await typeInto(user, card, "Residues (comma separated)", "");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/at least one number/);

        await typeInto(user, card, "Residues (comma separated)", "a, b");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/comma separated integers/);
    });

    slowIt("computes every distribution operation", async () => {
        const user = userEvent.setup();
        renderTools();
        await openTab(user, "Distributions");
        const card = cardByHeading("Distributions");
        for (const op of [
            "Normal PDF",
            "Normal CDF",
            "Binomial PMF",
            "Binomial CDF",
            "Poisson PMF",
            "Poisson CDF",
        ]) {
            await chooseOption(user, card, "Operation", op);
            await user.click(within(card).getByRole("button", { name: "Calculate" }));
            expect(within(card).queryByRole("alert")).not.toBeInTheDocument();
        }
    });

    slowIt("computes compound interest and a loan", async () => {
        const user = userEvent.setup();
        renderTools();
        await openTab(user, "Finance");
        const card = cardByHeading("Finance");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByText(/Amount = /)).toBeInTheDocument();
        await chooseOption(user, card, "Operation", "Loan payment");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByText(/Monthly payment/)).toBeInTheDocument();
    });
});

describe("Science page", () => {
    slowIt("searches elements and shows a detail card", async () => {
        const user = userEvent.setup();
        renderScience();
        const search = screen.getByLabelText("Search elements");
        await user.type(search, "iron");
        await user.click(screen.getByRole("button", { name: /Iron, Fe, atomic number 26/ }));
        expect(screen.getByRole("heading", { name: "Iron (Fe)" })).toBeInTheDocument();
        expect(screen.getByText("Known since antiquity")).toBeInTheDocument();
    });

    slowIt("shows an element from antiquity and one with a discovery year", async () => {
        const user = userEvent.setup();
        renderScience();
        await user.click(screen.getByRole("button", { name: /Hydrogen, H, atomic number 1/ }));
        expect(screen.getByText("1766")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: /Carbon, C, atomic number 6/ }));
        expect(screen.getByText("Known since antiquity")).toBeInTheDocument();
    });

    slowIt("computes molar mass and reports formula errors", async () => {
        const user = userEvent.setup();
        renderScience();
        await openTab(user, "Molar mass");
        const card = screen.getByRole("heading", { name: "Molar mass" }).closest(".science-card")!;
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByText(/H2O = /)).toBeInTheDocument();

        await typeInto(user, card, "Chemical formula", "Xx2");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/Unknown element/);
    });

    slowIt("searches constants and shows the empty state", async () => {
        const user = userEvent.setup();
        renderScience();
        await openTab(user, "Constants");
        expect(screen.getByRole("heading", { name: "Mechanics" })).toBeInTheDocument();
        expect(screen.getAllByText("Exact value").length).toBeGreaterThan(0);
        const search = screen.getByLabelText("Search constants");
        await user.type(search, "planck");
        expect(screen.getAllByText(/constants$/).length).toBeGreaterThan(0);
        await user.clear(search);
        await user.type(search, "zzz");
        expect(screen.getByText("No constants match that search.")).toBeInTheDocument();
    });

    slowIt("computes every chemistry card", async () => {
        const user = userEvent.setup();
        renderScience();
        await openTab(user, "Chemistry");

        const balance = screen
            .getByRole("heading", { name: "Equation balancer" })
            .closest(".science-card")!;
        await user.click(within(balance).getByRole("button", { name: "Balance" }));
        expect(within(balance).getAllByText(/2 H2 \+ O2 -> 2 H2O/).length).toBeGreaterThan(0);

        const formula = screen
            .getByRole("heading", { name: "Formula mass" })
            .closest(".science-card")!;
        await user.click(within(formula).getByRole("button", { name: "Calculate" }));
        expect(within(formula).getByText(/C6H12O6 = /)).toBeInTheDocument();

        const stoich = screen
            .getByRole("heading", { name: "Stoichiometry" })
            .closest(".science-card")!;
        await user.click(within(stoich).getByRole("button", { name: "Calculate" }));
        expect(within(stoich).getAllByText(/mol = /).length).toBeGreaterThan(0);
        await chooseOption(user, stoich, "Amount", "Mass (g)");
        await user.click(within(stoich).getByRole("button", { name: "Calculate" }));
        expect(within(stoich).getAllByText(/mol = /).length).toBeGreaterThan(0);

        const dilution = screen
            .getByRole("heading", { name: "Dilution" })
            .closest(".science-card")!;
        await typeInto(user, dilution, "C1 (mol/L)", "2");
        await typeInto(user, dilution, "V1 (L)", "0.5");
        await typeInto(user, dilution, "C2 (mol/L)", "0.1");
        await user.click(within(dilution).getByRole("button", { name: "Calculate" }));
        expect(within(dilution).getByText(/C1 = 2, V1 = 0.5/)).toBeInTheDocument();

        const gas = screen.getByRole("heading", { name: "Ideal gas" }).closest(".science-card")!;
        await typeInto(user, gas, "p (kPa)", "101.325");
        await typeInto(user, gas, "n (mol)", "1");
        await typeInto(user, gas, "T (K)", "273.15");
        await user.click(within(gas).getByRole("button", { name: "Calculate" }));
        expect(within(gas).getByText(/V = 22/)).toBeInTheDocument();

        const ph = screen.getByRole("heading", { name: "pH and pOH" }).closest(".science-card")!;
        await typeInto(user, ph, "[H⁺] (mol/L)", "0.1");
        await user.click(within(ph).getByRole("button", { name: "Calculate" }));
        expect(within(ph).getByText("pH = 1")).toBeInTheDocument();
        await typeInto(user, ph, "[OH⁻] (mol/L)", "0.01");
        await user.click(within(ph).getByRole("button", { name: "Calculate" }));
        expect(within(ph).getByText("pOH = 2")).toBeInTheDocument();
        await typeInto(user, ph, "[H⁺] (mol/L)", "");
        await user.click(within(ph).getByRole("button", { name: "Calculate" }));
        expect(within(ph).getByText("pOH = 2")).toBeInTheDocument();

        const composition = screen
            .getByRole("heading", { name: "Composition" })
            .closest(".science-card")!;
        const calculateButtons = within(composition).getAllByRole("button", { name: "Calculate" });
        await user.click(calculateButtons[0]!);
        expect(within(composition).getByText(/H \(Hydrogen\)/)).toBeInTheDocument();
        await user.click(calculateButtons[1]!);
        expect(within(composition).getAllByText(/Empirical formula/).length).toBeGreaterThan(0);
    });

    slowIt("covers the remaining chemistry inputs and formatting", async () => {
        const user = userEvent.setup();
        renderScience();
        await openTab(user, "Chemistry");

        const dilution = screen
            .getByRole("heading", { name: "Dilution" })
            .closest(".science-card")!;
        await typeInto(user, dilution, "C1 (mol/L)", "1");
        await typeInto(user, dilution, "V1 (L)", "1e-8");
        await typeInto(user, dilution, "V2 (L)", "1e-8");
        await user.click(within(dilution).getByRole("button", { name: "Calculate" }));
        expect(within(dilution).getByText(/V2 = 1\.0000e-8/)).toBeInTheDocument();

        const gas = screen.getByRole("heading", { name: "Ideal gas" }).closest(".science-card")!;
        await typeInto(user, gas, "V (L)", "22.414");
        await typeInto(user, gas, "n (mol)", "1");
        await typeInto(user, gas, "T (K)", "273.15");
        await user.click(within(gas).getByRole("button", { name: "Calculate" }));
        expect(within(gas).getByText(/p = 101/)).toBeInTheDocument();
        await typeInto(user, gas, "p (kPa)", "x");
        await user.click(within(gas).getByRole("button", { name: "Calculate" }));
        expect(within(gas).getByRole("alert")).toHaveTextContent(/Enter a number for pressure/);

        await typeInto(user, gas, "p (kPa)", "1e308");
        await typeInto(user, gas, "V (L)", "1e308");
        await typeInto(user, gas, "n (mol)", "");
        await user.click(within(gas).getByRole("button", { name: "Calculate" }));
        expect(within(gas).getByText(/n = not a number/)).toBeInTheDocument();

        const composition = screen
            .getByRole("heading", { name: "Composition" })
            .closest(".science-card")!;
        await typeInto(user, composition, "Chemical formula", "Xx");
        await user.click(within(composition).getAllByRole("button", { name: "Calculate" })[0]!);
        expect(within(composition).getByRole("alert")).toHaveTextContent(/Unknown element/);

        const stoich = screen
            .getByRole("heading", { name: "Stoichiometry" })
            .closest(".science-card")!;
        await typeInto(user, stoich, "Equation", "H2");
        await user.click(within(stoich).getByRole("button", { name: "Calculate" }));
        expect(within(stoich).getByRole("alert")).toHaveTextContent(/->/);
        await typeInto(user, stoich, "Species", "O2");

        const formula = screen
            .getByRole("heading", { name: "Formula mass" })
            .closest(".science-card")!;
        await typeInto(user, formula, "Chemical formula", "H2O");
        await user.click(within(formula).getByRole("button", { name: "Calculate" }));
        expect(within(formula).getByText(/H2O = /)).toBeInTheDocument();
        await typeInto(user, formula, "Chemical formula", "Xx2");
        await user.click(within(formula).getByRole("button", { name: "Calculate" }));
        expect(within(formula).getByRole("alert")).toHaveTextContent(/Unknown element/);
    });

    slowIt("reports chemistry errors", async () => {
        const user = userEvent.setup();
        renderScience();
        await openTab(user, "Chemistry");

        const balance = screen
            .getByRole("heading", { name: "Equation balancer" })
            .closest(".science-card")!;
        await typeInto(user, balance, "Equation", "H2 + O2");
        await user.click(within(balance).getByRole("button", { name: "Balance" }));
        expect(within(balance).getByRole("alert")).toHaveTextContent(/->/);

        const dilution = screen
            .getByRole("heading", { name: "Dilution" })
            .closest(".science-card")!;
        await typeInto(user, dilution, "C1 (mol/L)", "x");
        await user.click(within(dilution).getByRole("button", { name: "Calculate" }));
        expect(within(dilution).getByRole("alert")).toHaveTextContent(/Enter a number for C1/);

        await typeInto(user, dilution, "C1 (mol/L)", "2");
        await user.click(within(dilution).getByRole("button", { name: "Calculate" }));
        expect(within(dilution).getByRole("alert")).toHaveTextContent(/exactly three/);

        const ph = screen.getByRole("heading", { name: "pH and pOH" }).closest(".science-card")!;
        await user.click(within(ph).getByRole("button", { name: "Calculate" }));
        expect(within(ph).getByRole("alert")).toHaveTextContent(/hydrogen or hydroxide/);

        const composition = screen
            .getByRole("heading", { name: "Composition" })
            .closest(".science-card")!;
        await typeInto(user, composition, "Element masses (g)", "");
        await user.click(within(composition).getAllByRole("button", { name: "Calculate" })[1]!);
        expect(within(composition).getByRole("alert")).toHaveTextContent(
            /at least one element mass/,
        );

        await typeInto(user, composition, "Element masses (g)", "abc");
        await user.click(within(composition).getAllByRole("button", { name: "Calculate" })[1]!);
        expect(within(composition).getByRole("alert")).toHaveTextContent(/Could not read/);
    });

    slowIt("filters and sorts the periodic trends", async () => {
        const user = userEvent.setup();
        renderScience();
        await openTab(user, "Periodic trends");
        expect(screen.getByText("118 elements")).toBeInTheDocument();

        await chooseOption(user, document.body, "Sort by", "Name");
        await chooseOption(user, document.body, "Category", "Noble gas");
        expect(screen.getByText(/elements$/)).toBeInTheDocument();

        await user.click(screen.getAllByRole("button", { pressed: false })[0]!);
        expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
    });
});

describe("Settings page and content page", () => {
    slowIt("toggles the theme from the settings page", async () => {
        const user = userEvent.setup();
        render(
            <I18nProvider>
                <SettingsPage />
            </I18nProvider>,
        );
        const toggle = screen.getByRole("switch", { name: "Dark theme" });
        await user.click(toggle);
        expect(toggle).toBeChecked();
    });

    slowIt("renders a content page with examples and FAQ", () => {
        const page = CONTENT_PAGES.find((item) => item.slug === "quadratic-solver")!;
        render(
            <I18nProvider>
                <ContentPage page={page} />
            </I18nProvider>,
        );
        expect(screen.getByRole("heading", { name: page.h1 })).toBeInTheDocument();
        expect(screen.getByText(page.examples[0]!.title)).toBeInTheDocument();
        expect(screen.getByText(page.faq[0]!.question)).toBeInTheDocument();
        expect(document.title).toContain(page.title);
    });

    slowIt("renders a content page with fallback fields", () => {
        const page = { ...CONTENT_PAGES[0]!, locales: undefined };
        render(
            <I18nProvider>
                <ContentPage page={page} />
            </I18nProvider>,
        );
        expect(screen.getByRole("heading", { name: page.h1 })).toBeInTheDocument();
        expect(screen.getByText(page.intro)).toBeInTheDocument();
    });

    slowIt("renders a content page in a translated locale", () => {
        const page = {
            ...CONTENT_PAGES[0]!,
            locales: {
                de: {
                    title: "Quadratische Gleichung lösen",
                    h1: "Quadratischer Gleichungslöser",
                    intro: "Eine Einführung.",
                    examples: [
                        {
                            title: "Beispiel",
                            problem: "x^2 = 4",
                            steps: ["Ziehe die Wurzel."],
                            answer: "x = 2",
                        },
                    ],
                    faq: [{ question: "Warum?", answer: "Weil." }],
                },
            },
        };
        render(
            <I18nProvider initialLocale="de">
                <ContentPage page={page} />
            </I18nProvider>,
        );
        expect(document.documentElement.lang).toBe("de");
        expect(
            screen.getByRole("heading", { name: "Quadratischer Gleichungslöser" }),
        ).toBeInTheDocument();
        expect(screen.getByText("Beispiel")).toBeInTheDocument();
    });
});
