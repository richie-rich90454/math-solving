import type { DataPoint } from "./types.js";

export interface CsvResult {
    points: DataPoint[];
    error: string;
}

/**
 * Splits text into rows of cells following RFC 4180: double quotes group a
 * cell (so separators and newlines inside quotes are literal) and `""` is an
 * escaped quote. Unquoted separators are comma, tab, semicolon or whitespace.
 */
function splitRows(text: string): string[][] {
    const rows: string[][] = [];
    let row: string[] = [];
    let cell = "";
    let quoted = false;
    const endCell = (): void => {
        // Empty cells are kept so columns never shift: in "1,,3" the 3 stays
        // in the third column.
        row.push(cell);
        cell = "";
    };
    const endRow = (): void => {
        endCell();
        rows.push(row);
        row = [];
    };
    for (let index = 0; index < text.length; index += 1) {
        const char = text.charAt(index);
        if (quoted) {
            if (char === '"') {
                if (text[index + 1] === '"') {
                    cell += '"';
                    index += 1;
                } else {
                    quoted = false;
                }
            } else {
                cell += char;
            }
        } else if (char === '"') {
            quoted = true;
        } else if (char === "," || char === "\t" || char === ";" || /\s/.test(char)) {
            if (char === "\n" || char === "\r") {
                if (char === "\r" && text[index + 1] === "\n") index += 1;
                endRow();
            } else {
                endCell();
            }
        } else {
            cell += char;
        }
    }
    endRow();
    return rows;
}

/**
 * Reads the first two numeric columns of each row. Accepts comma, tab,
 * semicolon or whitespace separators and skips headers/blank lines.
 */
export function parseCsv(text: string): CsvResult {
    const points: DataPoint[] = [];
    for (const row of splitRows(text)) {
        const first = row[0]!.trim();
        if (!first || first.startsWith("#")) continue;
        const second = row[1]?.trim() ?? "";
        // Number("") is 0, so an empty cell must be rejected before converting.
        if (second === "") continue;
        const x = Number(first);
        const y = Number(second);
        if (Number.isFinite(x) && Number.isFinite(y)) points.push({ x, y });
    }
    return points.length ? { points, error: "" } : { points, error: "graph.csv.empty" };
}

const escapeCell = (value: string | number): string => {
    const text = String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** Serializes a header row plus data rows into RFC 4180-ish CSV text. */
export function toCsv(headers: string[], rows: (string | number)[][]): string {
    return [headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\n");
}
