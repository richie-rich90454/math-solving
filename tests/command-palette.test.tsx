import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CalculatorRegular } from "@fluentui/react-icons";
import { CommandPalette } from "../src/ui/components/CommandPalette.js";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import type { AppRoute } from "../src/ui/routes.js";

// jsdom has no ResizeObserver, which Fluent's dialog measures itself with.
if (!("ResizeObserver" in globalThis)) {
    globalThis.ResizeObserver = class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
    } as unknown as typeof ResizeObserver;
}

const routes: AppRoute[] = [
    {
        path: "/solve",
        title: "Solve",
        titleKey: "app.nav.solve",
        icon: <CalculatorRegular />,
        Component: () => null,
    },
    {
        path: "/formulas",
        title: "Formulas",
        titleKey: "app.nav.formulas",
        icon: <CalculatorRegular />,
        Component: () => null,
    },
    {
        path: "/plain",
        title: "Plain Page",
        icon: <CalculatorRegular />,
        Component: () => null,
    },
    {
        path: "/quadratic-solver",
        title: "Quadratic Equation Solver",
        icon: <CalculatorRegular />,
        Component: () => null,
    },
];

function renderPalette(initialLocale: "en" | "de" = "en") {
    const onNavigate = vi.fn();
    const onClose = vi.fn();
    render(
        <I18nProvider initialLocale={initialLocale}>
            <CommandPalette routes={routes} onNavigate={onNavigate} onClose={onClose} />
        </I18nProvider>,
    );
    return { onNavigate, onClose, input: screen.getByPlaceholderText("Jump to a page") };
}

describe("CommandPalette inline evaluation", () => {
    it("shows an arithmetic result as the first row and inserts it", async () => {
        const user = userEvent.setup();
        const { input } = renderPalette();

        await user.type(input, "2 + 3 * 4");

        const row = await screen.findByRole("option", { name: /2 \+ 3 \* 4 = 14/ });
        expect(screen.getAllByRole("option")[0]).toBe(row);

        await user.click(row);
        expect(input).toHaveValue("14");
    });

    it("converts units, accepting to as a synonym of in", async () => {
        const user = userEvent.setup();
        const { input } = renderPalette();

        await user.type(input, "1 km to m");

        expect(await screen.findByRole("option", { name: /1 km to m = 1\D?000 m/ })).toBeVisible();
    });

    it("keeps unit names that contain to intact", async () => {
        const user = userEvent.setup();
        const { input } = renderPalette();

        await user.type(input, "2 stones to kg");
        expect(await screen.findByRole("option", { name: /2 stones to kg =/ })).toBeVisible();
        expect(screen.queryByText(/s in nes/)).not.toBeInTheDocument();

        await user.clear(input);
        await user.type(input, "1 torr to pa");
        expect(await screen.findByRole("option", { name: /1 torr to pa =/ })).toBeVisible();
        expect(screen.queryByText(/t in rr/)).not.toBeInTheDocument();
    });

    it("formats converted values with the active app locale", async () => {
        const user = userEvent.setup();
        const { input } = renderPalette("de");

        await user.type(input, "1 km to m");

        expect(await screen.findByRole("option", { name: /1 km to m = 1\.000 m/ })).toBeVisible();
    });

    it("uses the localized content title for content pages", async () => {
        const user = userEvent.setup();
        const { input } = renderPalette("de");

        await user.type(input, "Quadratischer");

        expect(
            await screen.findByRole("option", { name: /Quadratischer Gleichungslöser/ }),
        ).toBeVisible();
    });

    it("does not add a row for plain page searches", async () => {
        const user = userEvent.setup();
        const { input } = renderPalette();

        await user.type(input, "Formulas");

        const options = await screen.findAllByRole("option");
        expect(options).toHaveLength(1);
        expect(options[0]).toHaveTextContent("Formulas");
    });
});

describe("CommandPalette navigation", () => {
    it("exposes combobox semantics tied to the active option", async () => {
        const user = userEvent.setup();
        const { input } = renderPalette();

        expect(input).toHaveAttribute("role", "combobox");
        expect(input).toHaveAttribute("aria-expanded", "true");
        expect(input).toHaveAttribute("aria-controls", "command-palette-listbox");
        expect(document.getElementById("command-palette-listbox")).not.toBeNull();
        expect(input).toHaveAccessibleName("Jump to a page");

        const options = screen.getAllByRole("option");
        expect(document.getElementById(input.getAttribute("aria-activedescendant")!)).toBe(
            options[0],
        );
        await user.click(input);
        await user.keyboard("{ArrowDown}");
        expect(document.getElementById(input.getAttribute("aria-activedescendant")!)).toBe(
            options[1],
        );
    });

    it("moves the active row with the keyboard and opens it with Enter", async () => {
        const user = userEvent.setup();
        const { input, onNavigate, onClose } = renderPalette();

        await user.type(input, "Solve");
        await user.keyboard("{ArrowDown}{ArrowUp}{Enter}");

        expect(onNavigate).toHaveBeenCalledWith("/solve");
        expect(onClose).toHaveBeenCalled();
    });

    it("clamps the active row when there is nothing to select", async () => {
        const user = userEvent.setup();
        const { input } = renderPalette();

        await user.type(input, "zzzz");
        expect(screen.getByText("No matching page")).toBeInTheDocument();
        await user.keyboard("{ArrowDown}{ArrowUp}{Enter}");
        expect(input).toHaveValue("zzzz");
    });

    it("highlights a row on hover and selects it", async () => {
        const user = userEvent.setup();
        const { input, onNavigate } = renderPalette();

        await user.type(input, "Plain");
        const option = await screen.findByRole("option", { name: /Plain Page/ });
        await user.hover(option);
        await user.click(option);

        expect(onNavigate).toHaveBeenCalledWith("/plain");
    });

    it("closes when Escape is pressed", async () => {
        const user = userEvent.setup();
        const { onClose } = renderPalette();
        await user.keyboard("{Escape}");
        await waitFor(() => expect(onClose).toHaveBeenCalled());
    });

    it("leaves non-convertible and unknown-unit queries without a row", async () => {
        const user = userEvent.setup();
        const { input } = renderPalette();

        await user.type(input, "5 apples");
        expect(screen.queryByText(/5 apples =/)).not.toBeInTheDocument();

        await user.clear(input);
        await user.type(input, "1e308 km to m");
        expect(screen.queryByText(/1e308 km to m =/)).not.toBeInTheDocument();

        await user.clear(input);
        await user.type(input, "1 km to banana");
        expect(screen.queryByText(/1 km to banana =/)).not.toBeInTheDocument();
    });
});
