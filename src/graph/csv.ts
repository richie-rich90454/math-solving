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
