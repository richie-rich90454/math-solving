import { useState } from "react";
import { Button } from "@fluentui/react-components";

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
    { label: "d/dx", insert: "d/dx ", row: 4 },
    { label: "\u222B", insert: "integral ", row: 4 },
    { label: "\u221E", insert: "infinity", row: 4 },
    { label: "\u03B1", insert: "alpha", row: 4 },
    { label: "\u03B2", insert: "beta", row: 4 },
    { label: "\u0394", insert: "Delta", row: 4 },
    { label: "\u03A3", insert: "sum ", row: 4 },
];

export function MathKeyboard({
    onInsert,
    onDelete,
}: {
    onInsert: (text: string) => void;
    onDelete: () => void;
}): React.ReactElement {
    const [open, setOpen] = useState(false);

    return (
        <div className="math-keyboard">
            <Button
                appearance="subtle"
                size="small"
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
            >
                {open ? "Hide math keyboard" : "Math keyboard"}
            </Button>
            {open ? (
                <div className="math-keyboard__grid">
                    {[0, 1, 2, 3, 4].map((row) => (
                        <div key={row} className="math-keyboard__row">
                            {KEYS.filter((key) => key.row === row).map((key) => (
                                <Button
                                    key={key.label}
                                    appearance="subtle"
                                    size="small"
                                    className="math-keyboard__key"
                                    onClick={() =>
                                        key.insert === "DELETE" ? onDelete() : onInsert(key.insert)
                                    }
                                >
                                    {key.label}
                                </Button>
                            ))}
                        </div>
                    ))}
                </div>
            ) : null}
        </div>
    );
}
