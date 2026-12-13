export type HalfPlane = "above" | "below";

export interface ShadingGeometry {
    evaluate: (x: number) => number;
    orientation: HalfPlane;
    xMin: number;
    xMax: number;
    /** Maps a data x to a pixel x. */
    projectX: (x: number) => number;
    /** Maps a data y to a pixel y (screen coordinates grow downwards). */
    projectY: (y: number) => number;
    /** Pixel y of the top edge of the plot. */
    top: number;
    /** Pixel y of the bottom edge of the plot. */
    bottom: number;
    samples?: number;
}

/**
 * Builds the SVG path of the half-plane y > f(x) or y < f(x), sampled per
 * column and closed against the top or bottom edge. Non-finite stretches break
 * the area into separate segments so poles don't produce a diagonal smear.
 */
export function shadingPath(geometry: ShadingGeometry): string {
    const { evaluate, orientation, xMin, xMax, projectX, projectY } = geometry;
    if (!(xMax > xMin)) return "";
    const samples = Math.max(2, geometry.samples ?? 160);
    const upper = Math.min(geometry.top, geometry.bottom);
    const lower = Math.max(geometry.top, geometry.bottom);
    const clamp = (y: number): number => Math.min(lower, Math.max(upper, y));

    const segments: { x: number; y: number }[][] = [];
    let current: { x: number; y: number }[] = [];
    // Estimate the visible height in data units so a sign flip can be told
    // apart from a steep-but-continuous curve by probing the midpoint.
    const unit = Math.abs(projectY(1) - projectY(0)) || 1;
    const dataHeight = (lower - upper) / unit;
    let previousX: number | null = null;
    let previousY: number | null = null;
    const crossesPole = (leftX: number, leftY: number, rightX: number, rightY: number): boolean => {
        if (leftY * rightY >= 0) return false;
        const middle = evaluate((leftX + rightX) / 2);
        return !Number.isFinite(middle) || Math.abs(middle) > dataHeight;
    };

    for (let index = 0; index <= samples; index += 1) {
        const x = xMin + ((xMax - xMin) * index) / samples;
        const y = evaluate(x);
        if (Number.isFinite(y)) {
            if (
                previousX !== null &&
                previousY !== null &&
                current.length > 0 &&
                crossesPole(previousX, previousY, x, y)
            ) {
                segments.push(current);
                current = [];
            }
            current.push({ x: projectX(x), y: clamp(projectY(y)) });
            previousX = x;
            previousY = y;
        } else {
            if (current.length) segments.push(current);
            current = [];
            previousX = null;
            previousY = null;
        }
    }
    if (current.length) segments.push(current);

    return segments
        .filter((segment) => segment.length > 1)
        .map((segment) => {
            const first = segment[0]!;
            const last = segment[segment.length - 1]!;
            const edge = orientation === "above" ? upper : lower;
            const points = segment.map((point) => `${point.x},${point.y}`).join(" L ");
            return `M ${points} L ${last.x},${edge} L ${first.x},${edge} Z`;
        })
        .join(" ");
}
