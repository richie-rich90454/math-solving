import { describe, expect, it, vi } from "vitest";
import { useRef, useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import { EquationEditor, latexToPlain } from "../src/ui/components/EquationEditor.js";
import { ExpressionInput } from "../src/ui/components/ExpressionInput.js";
import { MathKeyboard } from "../src/ui/components/MathKeyboard.js";

describe("latexToPlain", () => {
    it.each([
        ["\\frac{1}{2}", "1/2"],
        ["\\frac{a+b}{c-d}", "(a+b)/(c-d)"],
        ["\\frac{(a)}{b}", "(a)/b"],
        ["\\frac\\alpha2", "alpha/2"],
        ["\\frac", "/"],
        ["\\sqrt{x}", "sqrt(x)"],
        ["\\sqrt[3]{x}", "(x)^(1/3)"],
        ["\\sqrt[3x}", "sqrt([)3x"],
        ["\\left(x\\right)", "(x)"],
        ["\\left\\{x\\right\\}", "{x}"],
        ["\\left\\langle x\\right\\rangle", "< x>"],
        ["\\left\\vert x\\right\\vert", "| x|"],
        ["\\left\\lvert x\\right\\rvert", "| x|"],
        ["\\left|x\\right|", "|x|"],
        ["\\left\\lfloor x\\right\\rfloor", "floor( x)"],
        ["\\left\\lceil x\\right\\rceil", "ceil( x)"],
        ["\\left. x \\right|", "x |"],
        ["\\left\\. x \\right|", "x |"],
        ["\\left\\alpha x\\right", "alpha x"],
        ["\\left", ""],
        ["\\text{ hi }", "hi"],
        ["\\textrm{a}", "a"],
        ["\\mbox{a}", "a"],
        ["\\mathrm{a}", "a"],
        ["\\mathit{a}", "a"],
        ["\\mathbf{a}", "a"],
        ["\\operatorname{sin}", "sin"],
        ["2 \\cdot 3", "2 * 3"],
        ["2 \\times 3", "2 * 3"],
        ["2 \\ast 3", "2 * 3"],
        ["2 \\div 3", "2 / 3"],
        ["\\pm 1", "+- 1"],
        ["\\mp 1", "-+ 1"],
        ["a \\leq b", "a <= b"],
        ["a \\le b", "a <= b"],
        ["a \\geq b", "a >= b"],
        ["a \\ge b", "a >= b"],
        ["a \\neq b", "a != b"],
        ["a \\ne b", "a != b"],
        ["a \\approx b", "a ~= b"],
        ["\\infty", "infinity"],
        ["\\exponentialE", "e"],
        ["\\imaginaryI", "i"],
        ["\\placeholder{ignored}x", "x"],
        ["\\displaystyle x", "x"],
        ["\\textstyle x", "x"],
        ["\\scriptstyle x", "x"],
        ["\\limits x", "x"],
        ["\\nolimits x", "x"],
        ["\\{ \\} \\% \\$ \\& \\_ \\#", "{ } % $ & _ #"],
        ["a \\, b", "a   b"],
        ["a \\; b", "a   b"],
        ["a \\: b", "a   b"],
        ["a \\! b", "a   b"],
        ["a \\ b", "a  b"],
        ["a \\quad b", "a   b"],
        ["a \\qquad b", "a   b"],
        ["a \\enspace b", "a   b"],
        ["a \\thinspace b", "a   b"],
        ["a \\medspace b", "a   b"],
        ["a \\thickspace b", "a   b"],
        ["a \\negthinspace b", "a   b"],
        ["\\alpha \\Gamma", "alpha Gamma"],
        ["\\sin x", "sin x"],
        ["\\foo x", "foo x"],
        ["\\", ""],
        ["{x", "x"],
        ["{a\\}b}", "a}b"],
        ["x^{2}", "x^2"],
        ["x^2", "x^2"],
        ["x^\\pi", "x^pi"],
        ["x^", "x^()"],
        ["x^\\", "x^()"],
        ["\\left\\", "\\"],
        ["x_{1}", "x_1"],
        ["x_\\pi", "x_pi"],
        ["x^(2n+1)", "x^(()2n+1)"],
        ["a~b", "a b"],
        ["a&b", "ab"],
        ["a}b", "ab"],
        ["", ""],
    ])("converts %s", (latex, plain) => {
        expect(latexToPlain(latex)).toBe(plain);
    });
});

describe("EquationEditor", () => {
    function renderEditor(props: Partial<Parameters<typeof EquationEditor>[0]> = {}) {
        const onChange = vi.fn();
        const onSolve = vi.fn();
        const onClose = vi.fn();
        const view = render(
            <I18nProvider>
                <EquationEditor
                    onChange={onChange}
                    onSolve={onSolve}
                    onClose={onClose}
                    {...props}
                />
            </I18nProvider>,
        );
        return { ...view, onChange, onSolve, onClose };
    }

    const field = (): (HTMLElement & { value: string }) | null =>
        document.querySelector("math-field") as (HTMLElement & { value: string }) | null;

    it("renders the editor chrome and wires the buttons", async () => {
        const user = userEvent.setup();
        const { onSolve, onClose } = renderEditor();
        expect(screen.getByLabelText("Visual equation editor")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(onSolve).toHaveBeenCalledTimes(1);
        await user.click(screen.getByRole("button", { name: "Close" }));
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("loads the initial latex and emits plain text on input", async () => {
        const { onChange } = renderEditor({ initialLatex: "\\frac{1}{2}" });
        await waitFor(() => expect(field()?.value).toBe("\\frac{1}{2}"));
        expect(onChange).toHaveBeenCalledWith("1/2");
        onChange.mockClear();
        await act(async () => {
            field()!.value = "x^{2}";
            field()!.dispatchEvent(new Event("input"));
        });
        expect(onChange).toHaveBeenCalledWith("x^2");
    });

    it("solves on Enter but not on Shift+Enter", async () => {
        const { onSolve } = renderEditor({ initialLatex: "x" });
        await waitFor(() => expect(field()?.value).toBe("x"));
        fireEvent.keyDown(field()!, { key: "Enter", shiftKey: true });
        expect(onSolve).not.toHaveBeenCalled();
        fireEvent.keyDown(field()!, { key: "Enter" });
        expect(onSolve).toHaveBeenCalledTimes(1);
    });

    it("uses the latest callbacks after a re-render", async () => {
        const first = renderEditor({ initialLatex: "a" });
        await waitFor(() => expect(field()?.value).toBe("a"));
        const secondOnChange = vi.fn();
        first.rerender(
            <I18nProvider>
                <EquationEditor
                    onChange={secondOnChange}
                    onSolve={first.onSolve}
                    onClose={first.onClose}
                    initialLatex="b"
                />
            </I18nProvider>,
        );
        await act(async () => {
            field()!.value = "y";
            field()!.dispatchEvent(new Event("input"));
        });
        expect(secondOnChange).toHaveBeenCalledWith("y");
        first.unmount();
    });

    it("ignores the lazy import after unmounting", async () => {
        const view = renderEditor();
        view.unmount();
        await act(async () => {
            await import("mathlive");
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
    });
});

describe("ExpressionInput", () => {
    function Harness(): React.ReactElement {
        const [value, setValue] = useState("2+3");
        const textareaRef = useRef<HTMLTextAreaElement>(null);
        return (
            <ExpressionInput
                value={value}
                onChange={setValue}
                textareaRef={textareaRef}
                onSolve={vi.fn()}
                onClear={vi.fn()}
                onPaste={vi.fn()}
                intent={<span>intent chip</span>}
                toolbar={<span>toolbar</span>}
            >
                <span>child panel</span>
            </ExpressionInput>
        );
    }

    it("calls onSolve for Ctrl+Enter and Meta+Enter", () => {
        const onSolve = vi.fn();
        render(
            <I18nProvider>
                <ExpressionInput
                    value="2+3"
                    onChange={vi.fn()}
                    textareaRef={{ current: null }}
                    onSolve={onSolve}
                    onClear={vi.fn()}
                />
            </I18nProvider>,
        );
        const input = screen.getByLabelText("Math expression");
        fireEvent.keyDown(input, { key: "Enter", ctrlKey: true });
        fireEvent.keyDown(input, { key: "Enter", metaKey: true });
        fireEvent.keyDown(input, { key: "a", ctrlKey: true });
        expect(onSolve).toHaveBeenCalledTimes(2);
        expect(document.querySelector(".expression-input__preview")).not.toBeNull();
    });

    it("renders the optional slots and calls the handlers", () => {
        const onPaste = vi.fn();
        const onClear = vi.fn();
        render(
            <I18nProvider>
                <ExpressionInput
                    value="2+3"
                    onChange={vi.fn()}
                    textareaRef={{ current: null }}
                    onSolve={vi.fn()}
                    onClear={onClear}
                    onPaste={onPaste}
                    intent={<span>intent chip</span>}
                    toolbar={<span>toolbar</span>}
                >
                    <span>child panel</span>
                </ExpressionInput>
            </I18nProvider>,
        );
        expect(screen.getByText("intent chip")).toBeInTheDocument();
        expect(screen.getByText("toolbar")).toBeInTheDocument();
        expect(screen.getByText("child panel")).toBeInTheDocument();
        fireEvent.paste(screen.getByLabelText("Math expression"), {
            clipboardData: { items: [], getData: () => "x" },
        });
        expect(onPaste).toHaveBeenCalledTimes(1);
        fireEvent.click(screen.getByRole("button", { name: "Clear" }));
        expect(onClear).toHaveBeenCalledTimes(1);
    });

    it("keeps state through the harness and hides the preview when empty", () => {
        render(
            <I18nProvider>
                <Harness />
            </I18nProvider>,
        );
        const input = screen.getByLabelText("Math expression");
        expect(document.querySelector(".expression-input__preview")).not.toBeNull();
        fireEvent.change(input, { target: { value: "  " } });
        expect(document.querySelector(".expression-input__preview")).toBeNull();
    });
});

describe("MathKeyboard", () => {
    function renderKeyboard() {
        const onInsert = vi.fn();
        const onDelete = vi.fn();
        const view = render(
            <I18nProvider>
                <MathKeyboard onInsert={onInsert} onDelete={onDelete} />
            </I18nProvider>,
        );
        return { ...view, onInsert, onDelete };
    }

    it("opens and closes the keyboard and inserts keys", async () => {
        const user = userEvent.setup();
        const { onInsert, onDelete } = renderKeyboard();
        await user.click(screen.getByRole("button", { name: "Math keyboard" }));
        await user.click(screen.getByRole("button", { name: "7" }));
        expect(onInsert).toHaveBeenCalledWith("7");
        await user.click(screen.getByRole("button", { name: "Delete" }));
        expect(onDelete).toHaveBeenCalledTimes(1);
        await user.click(screen.getByRole("button", { name: "Hide math keyboard" }));
        expect(screen.queryByRole("button", { name: "7" })).toBeNull();
    });

    it("builds a template from its slots", async () => {
        const user = userEvent.setup();
        const { onInsert } = renderKeyboard();
        await user.click(screen.getByRole("button", { name: "Math keyboard" }));
        await user.click(screen.getByRole("button", { name: "Fraction" }));
        await user.type(screen.getByLabelText("Slot 1"), "1");
        await user.type(screen.getByLabelText("Slot 2"), "2");
        await user.click(screen.getByRole("button", { name: "Insert" }));
        expect(onInsert).toHaveBeenCalledWith("(1)/(2)");
        expect(screen.queryByLabelText("Slot 1")).toBeNull();
    });

    it("cancels a template", async () => {
        const user = userEvent.setup();
        renderKeyboard();
        await user.click(screen.getByRole("button", { name: "Math keyboard" }));
        await user.click(screen.getByRole("button", { name: "Fraction" }));
        await user.click(screen.getByRole("button", { name: "Cancel" }));
        expect(screen.queryByLabelText("Slot 1")).toBeNull();
    });

    it("opens the variant menu with a long press and suppresses the click", async () => {
        vi.useFakeTimers();
        try {
            renderKeyboard();
            fireEvent.click(screen.getByRole("button", { name: "Math keyboard" }));
            const template = screen.getByRole("button", { name: "Fraction" });
            fireEvent.pointerDown(template);
            act(() => vi.advanceTimersByTime(500));
            fireEvent.pointerUp(template);
            expect(screen.getByRole("menu")).toBeInTheDocument();
            fireEvent.click(template);
            expect(screen.queryByLabelText("Slot 1")).toBeNull();
        } finally {
            vi.useRealTimers();
        }
    });

    it("picks a variant from the menu", async () => {
        const user = userEvent.setup();
        renderKeyboard();
        await user.click(screen.getByRole("button", { name: "Math keyboard" }));
        fireEvent.contextMenu(screen.getByRole("button", { name: "Fraction" }));
        const variants = screen.getAllByRole("menuitem");
        await user.click(variants[1]!);
        expect(screen.getByLabelText("Slot 1")).toBeInTheDocument();
    });

    it("opens the variant menu with Shift+F10 and closes it", async () => {
        const user = userEvent.setup();
        renderKeyboard();
        await user.click(screen.getByRole("button", { name: "Math keyboard" }));
        const template = screen.getByRole("button", { name: "Power" });
        fireEvent.keyDown(template, { key: "F10", shiftKey: true });
        expect(screen.getByRole("menu")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Cancel" }));
        expect(screen.queryByRole("menu")).toBeNull();
    });

    it("cancels the long-press timer on leave and cancel", () => {
        vi.useFakeTimers();
        try {
            renderKeyboard();
            fireEvent.click(screen.getByRole("button", { name: "Math keyboard" }));
            const template = screen.getByRole("button", { name: "Fraction" });
            fireEvent.pointerDown(template);
            fireEvent.pointerLeave(template);
            act(() => vi.advanceTimersByTime(500));
            expect(screen.queryByRole("menu")).toBeNull();
            fireEvent.pointerDown(template);
            fireEvent.pointerCancel(template);
            act(() => vi.advanceTimersByTime(500));
            expect(screen.queryByRole("menu")).toBeNull();
            fireEvent.pointerUp(template);
        } finally {
            vi.useRealTimers();
        }
    });

    it("clears a pending long-press timer on pointer up", () => {
        vi.useFakeTimers();
        try {
            renderKeyboard();
            fireEvent.click(screen.getByRole("button", { name: "Math keyboard" }));
            const template = screen.getByRole("button", { name: "Fraction" });
            fireEvent.pointerDown(template);
            // A second press clears the still-pending timer.
            fireEvent.pointerDown(template);
            fireEvent.pointerUp(template);
            act(() => vi.advanceTimersByTime(500));
            expect(screen.queryByRole("menu")).toBeNull();
        } finally {
            vi.useRealTimers();
        }
    });

    it("ignores F10 without shift", () => {
        renderKeyboard();
        fireEvent.click(screen.getByRole("button", { name: "Math keyboard" }));
        fireEvent.keyDown(screen.getByRole("button", { name: "Fraction" }), { key: "F10" });
        expect(screen.queryByRole("menu")).toBeNull();
    });

    it("clears a pending long-press timer on unmount", () => {
        vi.useFakeTimers();
        try {
            const { unmount } = renderKeyboard();
            fireEvent.click(screen.getByRole("button", { name: "Math keyboard" }));
            fireEvent.pointerDown(screen.getByRole("button", { name: "Fraction" }));
            expect(vi.getTimerCount()).toBe(1);
            unmount();
            expect(vi.getTimerCount()).toBe(0);
        } finally {
            vi.useRealTimers();
        }
    });
});
