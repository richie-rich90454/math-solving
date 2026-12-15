import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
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
];

function renderPalette() {
    const onNavigate = vi.fn();
    const onClose = vi.fn();
    render(
        <I18nProvider>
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

    it("does not add a row for plain page searches", async () => {
        const user = userEvent.setup();
        const { input } = renderPalette();

        await user.type(input, "Formulas");

        const options = await screen.findAllByRole("option");
        expect(options).toHaveLength(1);
        expect(options[0]).toHaveTextContent("Formulas");
    });
});
