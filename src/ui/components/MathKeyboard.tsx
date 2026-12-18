import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Input, Text } from "@fluentui/react-components";
import { MathBlock } from "./MathBlock.js";
import { toLatex } from "../lib/toLatex.js";
import { useI18n } from "../../i18n/I18nProvider.js";

interface Variant {
    label: string;
    parts: (string | { slot: string })[];
}

interface TemplateKey {
    id: string;
    labelKey: string;
    variants: Variant[];
}

const TEMPLATES: TemplateKey[] = [
    {
        id: "fraction",
        labelKey: "solve.tplFraction",
        variants: [
            { label: "(a)/(b)", parts: ["(", { slot: "a" }, ")/(", { slot: "b" }, ")"] },
            { label: "a/b", parts: [{ slot: "a" }, "/", { slot: "b" }] },
        ],
    },
    {
        id: "power",
        labelKey: "solve.tplPower",
        variants: [
            { label: "a^b", parts: [{ slot: "a" }, "^", { slot: "b" }] },
            { label: "(a)^(b)", parts: ["(", { slot: "a" }, ")^(", { slot: "b" }, ")"] },
        ],
    },
    {
        id: "root",
        labelKey: "solve.tplRoot",
        variants: [
            { label: "n\u221Aa", parts: ["(", { slot: "a" }, ")^(1/", { slot: "n" }, ")"] },
            { label: "\u221Aa", parts: ["sqrt(", { slot: "a" }, ")"] },
        ],
    },
    {
        id: "log",
        labelKey: "solve.tplLog",
        variants: [
            { label: "log_b(x)", parts: ["log(", { slot: "x" }, ")/log(", { slot: "b" }, ")"] },
            { label: "ln(x)", parts: ["ln(", { slot: "x" }, ")"] },
            { label: "log(x)", parts: ["log(", { slot: "x" }, ")"] },
        ],
    },
    {
        id: "integral",
        labelKey: "solve.tplIntegral",
        variants: [
            { label: "\u222B f", parts: ["integral (", { slot: "f" }, ")"] },
            {
                label: "\u222B from a to b",
                parts: [
                    "integral from ",
                    { slot: "a" },
                    " to ",
                    { slot: "b" },
                    " of ",
                    { slot: "f" },
                ],
            },
        ],
    },
    {
        id: "derivative",
        labelKey: "solve.tplDerivative",
        variants: [
            { label: "d/dx", parts: ["d/dx (", { slot: "f" }, ")"] },
            { label: "derivative of", parts: ["derivative of ", { slot: "f" }] },
        ],
    },
    {
        id: "sum",
        labelKey: "solve.tplSum",
        variants: [
            {
                label: "\u03A3",
                parts: ["sum from k=", { slot: "1" }, " to ", { slot: "5" }, " of ", { slot: "k" }],
            },
            { label: "sum(...)", parts: ["sum(", { slot: "a" }, ", ", { slot: "b" }, ")"] },
        ],
    },
    {
        id: "product",
        labelKey: "solve.tplProduct",
        variants: [
            {
                label: "\u220F",
                parts: [
                    "product from k=",
                    { slot: "1" },
                    " to ",
                    { slot: "5" },
                    " of ",
                    { slot: "k" },
                ],
            },
            { label: "product(...)", parts: ["product(", { slot: "a" }, ", ", { slot: "b" }, ")"] },
        ],
    },
    {
        id: "limit",
        labelKey: "solve.tplLimit",
        variants: [
            {
                label: "lim x\u2192a",
                parts: ["limit of ", { slot: "f" }, " as x goes to ", { slot: "a" }],
            },
            {
                label: "lim x\u2192\u221E",
                parts: ["limit of ", { slot: "f" }, " as x goes to infinity"],
            },
        ],
    },
    {
        id: "matrix",
        labelKey: "solve.tplMatrix",
        variants: [
            {
                label: "2\u00D72",
                parts: [
                    "[[",
                    { slot: "a" },
                    ", ",
                    { slot: "b" },
                    "], [",
                    { slot: "c" },
                    ", ",
                    { slot: "d" },
                    "]]",
                ],
            },
            {
                label: "det",
                parts: [
                    "det([[",
                    { slot: "a" },
                    ", ",
                    { slot: "b" },
                    "], [",
                    { slot: "c" },
                    ", ",
                    { slot: "d" },
                    "]])",
                ],
            },
        ],
    },
    {
        id: "system",
        labelKey: "solve.tplSystem",
        variants: [
            {
                label: "2\u00D72",
                parts: [
                    { slot: "a" },
                    "x + ",
                    { slot: "b" },
                    "y = ",
                    { slot: "c" },
                    ", ",
                    { slot: "d" },
                    "x - ",
                    { slot: "e" },
                    "y = ",
                    { slot: "f" },
                ],
            },
            {
                label: "2\u00D73",
                parts: [
                    { slot: "a" },
                    "x + ",
                    { slot: "b" },
                    "y + ",
                    { slot: "c" },
                    "z = ",
                    { slot: "d" },
                    ", ",
                    { slot: "e" },
                    "x - ",
                    { slot: "f" },
                    "y = ",
                    { slot: "g" },
                ],
            },
        ],
    },
    {
        id: "piecewise",
        labelKey: "solve.tplPiecewise",
        variants: [
            {
                label: "{",
                parts: [
                    "piecewise(",
                    { slot: "x" },
                    " < 0: ",
                    { slot: "-x" },
                    "; ",
                    { slot: "x" },
                    " >= 0: ",
                    { slot: "x" },
                    ")",
                ],
            },
            { label: "|x|", parts: ["|", { slot: "x" }, "|"] },
        ],
    },
    {
        id: "vector",
        labelKey: "solve.tplVector",
        variants: [
            { label: "(a, b)", parts: ["(", { slot: "a" }, ", ", { slot: "b" }, ")"] },
            {
                label: "(a, b, c)",
                parts: ["(", { slot: "a" }, ", ", { slot: "b" }, ", ", { slot: "c" }, ")"],
            },
        ],
    },
    {
        id: "complex",
        labelKey: "solve.tplComplex",
        variants: [
            { label: "a + bi", parts: [{ slot: "a" }, " + ", { slot: "b" }, "i"] },
            { label: "a - bi", parts: [{ slot: "a" }, " - ", { slot: "b" }, "i"] },
        ],
    },
];

const KEYS: { label: string; insert: string; row: number }[] = [
    { label: "x", insert: "x", row: 0 },
    { label: "y", insert: "y", row: 0 },
    { label: "z", insert: "z", row: 0 },
    { label: "=", insert: "=", row: 0 },
    { label: "(", insert: "(", row: 0 },
    { label: ")", insert: ")", row: 0 },
    { label: "| |", insert: "|", row: 0 },
    { label: "DEL", insert: "DELETE", row: 0 },

    { label: "7", insert: "7", row: 1 },
    { label: "8", insert: "8", row: 1 },
    { label: "9", insert: "9", row: 1 },
    { label: "+", insert: "+", row: 1 },
    { label: "\u2212", insert: "-", row: 1 },
    { label: "x\u207F", insert: "^", row: 1 },
    { label: "\u221A", insert: "sqrt()", row: 1 },
    { label: "\u00F7", insert: "/", row: 1 },

    { label: "4", insert: "4", row: 2 },
    { label: "5", insert: "5", row: 2 },
    { label: "6", insert: "6", row: 2 },
    { label: "\u00D7", insert: "*", row: 2 },
    { label: "log", insert: "log()", row: 2 },
    { label: "ln", insert: "ln()", row: 2 },
    { label: "sin", insert: "sin()", row: 2 },
    { label: "cos", insert: "cos()", row: 2 },

    { label: "1", insert: "1", row: 3 },
    { label: "2", insert: "2", row: 3 },
    { label: "3", insert: "3", row: 3 },
    { label: "0", insert: "0", row: 3 },
    { label: "\u03C0", insert: "pi", row: 3 },
    { label: "e", insert: "e", row: 3 },
    { label: "tan", insert: "tan()", row: 3 },
    { label: "\u03B8", insert: "theta", row: 3 },

    { label: ".", insert: ".", row: 4 },
    { label: "\u221E", insert: "infinity", row: 4 },
    { label: "\u03B1", insert: "alpha", row: 4 },
    { label: "\u03B2", insert: "beta", row: 4 },
    { label: "\u0394", insert: "Delta", row: 4 },
];

function slotsOf(parts: (string | { slot: string })[]): string[] {
    return parts
        .filter((part): part is { slot: string } => typeof part !== "string")
        .map((p) => p.slot);
}

function assemble(parts: (string | { slot: string })[], values: string[]): string {
    let index = 0;
    return parts.map((part) => (typeof part === "string" ? part : values[index++]!)).join("");
}

export function MathKeyboard({
    onInsert,
    onDelete,
}: {
    onInsert: (text: string) => void;
    onDelete: () => void;
}): React.ReactElement {
    const { t } = useI18n();
    const [open, setOpen] = useState(false);
    const [templateId, setTemplateId] = useState<string | null>(null);
    const [variant, setVariant] = useState(0);
    const [values, setValues] = useState<string[]>([]);
    const [variantFor, setVariantFor] = useState<string | null>(null);
    const pressTimer = useRef<number | null>(null);
    const longPressed = useRef(false);

    useEffect(
        () => () => {
            if (pressTimer.current !== null) window.clearTimeout(pressTimer.current);
        },
        [],
    );

    const template = TEMPLATES.find((item) => item.id === templateId) ?? null;
    const parts = useMemo(() => template?.variants[variant]?.parts ?? [], [template, variant]);
    const slots = useMemo(() => slotsOf(parts), [parts]);
    const assembled = useMemo(() => assemble(parts, values), [parts, values]);

    const openTemplate = (item: TemplateKey, variantIndex: number): void => {
        setTemplateId(item.id);
        setVariant(variantIndex);
        setValues(slotsOf(item.variants[variantIndex]!.parts).map(() => ""));
        setVariantFor(null);
    };

    const startPress = (id: string): void => {
        longPressed.current = false;
        if (pressTimer.current !== null) window.clearTimeout(pressTimer.current);
        pressTimer.current = window.setTimeout(() => {
            longPressed.current = true;
            setVariantFor(id);
        }, 500);
    };

    const endPress = (): void => {
        if (pressTimer.current !== null) {
            window.clearTimeout(pressTimer.current);
            pressTimer.current = null;
        }
    };

    return (
        <div className="math-keyboard">
            <Button
                appearance="subtle"
                size="small"
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
            >
                {open ? t("solve.keyboardHide") : t("solve.keyboardShow")}
            </Button>
            {open ? (
                <div className="math-keyboard__body">
                    <div
                        className="math-keyboard__templates"
                        role="group"
                        aria-label={t("solve.keyboardTemplate")}
                    >
                        {TEMPLATES.map((item) => (
                            <Button
                                key={item.id}
                                appearance="subtle"
                                size="small"
                                className="math-keyboard__template-key"
                                aria-haspopup="menu"
                                aria-expanded={variantFor === item.id}
                                onPointerDown={() => startPress(item.id)}
                                onPointerUp={endPress}
                                onPointerLeave={endPress}
                                onPointerCancel={endPress}
                                onContextMenu={(event) => {
                                    event.preventDefault();
                                    setVariantFor(item.id);
                                }}
                                onKeyDown={(event) => {
                                    if (event.key === "F10" && event.shiftKey) {
                                        event.preventDefault();
                                        setVariantFor(item.id);
                                    }
                                }}
                                onClick={() => {
                                    if (longPressed.current) {
                                        longPressed.current = false;
                                        return;
                                    }
                                    openTemplate(item, 0);
                                }}
                            >
                                {t(item.labelKey)}
                            </Button>
                        ))}
                    </div>

                    {variantFor ? (
                        <div
                            className="math-keyboard__variants"
                            role="menu"
                            aria-label={t("solve.keyboardVariants")}
                        >
                            {TEMPLATES.find((item) => item.id === variantFor)!.variants.map(
                                (option, index) => (
                                    <Button
                                        key={`${variantFor}-${index}`}
                                        role="menuitem"
                                        appearance="subtle"
                                        size="small"
                                        onClick={() =>
                                            openTemplate(
                                                TEMPLATES.find((entry) => entry.id === variantFor)!,
                                                index,
                                            )
                                        }
                                    >
                                        {option.label}
                                    </Button>
                                ),
                            )}
                            <Button
                                appearance="transparent"
                                size="small"
                                aria-label={t("solve.keyboardCancel")}
                                onClick={() => setVariantFor(null)}
                            >
                                {"\u00D7"}
                            </Button>
                        </div>
                    ) : null}

                    {template ? (
                        <div
                            className="math-keyboard__editor"
                            role="group"
                            aria-label={t(template.labelKey)}
                        >
                            <div className="math-keyboard__slots">
                                {slots.map((hint, index) => (
                                    <Input
                                        key={`${template.id}-${variant}-${index}`}
                                        size="small"
                                        className="math-keyboard__slot"
                                        value={values[index]!}
                                        placeholder={hint}
                                        aria-label={t("solve.keyboardSlot", { index: index + 1 })}
                                        onChange={(_, data) =>
                                            setValues((current) =>
                                                current.map((value, i) =>
                                                    i === index ? data.value : value,
                                                ),
                                            )
                                        }
                                    />
                                ))}
                            </div>
                            <div className="math-keyboard__preview" aria-live="polite">
                                <Text className="math-keyboard__preview-label">
                                    {t("solve.keyboardPreview")}
                                </Text>
                                <MathBlock latex={toLatex(assembled)} />
                            </div>
                            <div className="math-keyboard__editor-actions">
                                <Button
                                    appearance="subtle"
                                    size="small"
                                    onClick={() => setTemplateId(null)}
                                >
                                    {t("solve.keyboardCancel")}
                                </Button>
                                <Button
                                    appearance="primary"
                                    size="small"
                                    disabled={!assembled.trim()}
                                    onClick={() => {
                                        onInsert(assembled);
                                        setTemplateId(null);
                                    }}
                                >
                                    {t("solve.keyboardInsert")}
                                </Button>
                            </div>
                        </div>
                    ) : null}

                    <div className="math-keyboard__grid">
                        {[0, 1, 2, 3, 4].map((row) => (
                            <div key={row} className="math-keyboard__row">
                                {KEYS.filter((key) => key.row === row).map((key) => (
                                    <Button
                                        key={key.label}
                                        appearance="subtle"
                                        size="small"
                                        className="math-keyboard__key"
                                        aria-label={
                                            key.insert === "DELETE"
                                                ? t("solve.keyboardDelete")
                                                : key.label
                                        }
                                        onClick={() =>
                                            key.insert === "DELETE"
                                                ? onDelete()
                                                : onInsert(key.insert)
                                        }
                                    >
                                        {key.label}
                                    </Button>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            ) : null}
        </div>
    );
}
