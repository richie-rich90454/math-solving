export function formatNumber(value: number, digits = 3): string {
    if (!Number.isFinite(value)) return "undefined";
    const rounded = Number(value.toFixed(digits));
    return Object.is(rounded, -0) ? "0" : String(rounded);
}
