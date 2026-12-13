import type { DataPoint } from "./types.js";

export interface CsvResult {
    points: DataPoint[];
    error: string;
}

/**
 * Reads the first two numeric columns of each row. Accepts comma, tab,
 * semicolon or whitespace separators and skips headers/blank lines.
 */
export function parseCsv(text: string): CsvResult {
    const points: DataPoint[] = [];
    for (const line of text.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const cells = trimmed.split(/[,\t;]+|\s+/).filter(Boolean);
        if (cells.length < 2) continue;
        const x = Number(cells[0]);
        const y = Number(cells[1]);
        if (Number.isFinite(x) && Number.isFinite(y)) points.push({ x, y });
    }
    return points.length ? { points, error: "" } : { points, error: "No numeric x,y rows found." };
}

const escapeCell = (value: string | number): string => {
    const text = String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** Serializes a header row plus data rows into RFC 4180-ish CSV text. */
export function toCsv(headers: string[], rows: (string | number)[][]): string {
    return [headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\n");
}
