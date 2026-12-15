export type HalfPlane = "above" | "below";

export interface RegionGeometry {
    /** Signed relation value, e.g. L - R for `L < R`. */
    evaluate: (x: number, y: number) => number;
    /** True shades `evaluate < 0`, false shades `evaluate > 0`. */
    less: boolean;
    xMin: number;
    xMax: number;
    yMin: number;
    yMax: number;
    projectX: (x: number) => number;
    projectY: (y: number) => number;
    top: number;
    bottom: number;
    columns?: number;
    rows?: number;
}

/** Shading geometry for a half-plane y > f(x) or y < f(x). */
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

/**
 * For a fixed x, returns the y intervals (data coordinates) where the
 * inequality holds. The column is scanned top to bottom and each sign change
 * is narrowed with bisection, so the boundary is sub-sample accurate even when
 * the region is not a simple half-plane (e.g. x^2 < 4 between its bounds).
 */
export function regionIntervals(
    evaluate: (x: number, y: number) => number,
    less: boolean,
    x: number,
    yMin: number,
    yMax: number,
    rows = 120,
): [number, number][] {
    if (!(yMax > yMin)) return [];
    const holds = (y: number): boolean => {
        const value = evaluate(x, y);
        return Number.isFinite(value) && (less ? value < 0 : value > 0);
    };
    const steps = Math.max(2, rows);
    const intervals: [number, number][] = [];
    const minimumWidth = (yMax - yMin) / 1e6;
    const mergeGap = (yMax - yMin) / steps;
    const pushInterval = (from: number, to: number): void => {
        if (!(to - from > minimumWidth)) return;
        const last = intervals[intervals.length - 1];
        // Adjacent scans of the same region differ by at most one row; merging
        // them keeps the emitted rectangle count (and path string) small.
        if (last && from - last[1] <= mergeGap) {
            last[1] = Math.max(last[1], to);
            return;
        }
        intervals.push([from, to]);
    };
    let previousY = yMin;
    let previousHolds = holds(yMin);
    let start: number | null = previousHolds ? yMin : null;
    for (let index = 1; index <= steps; index += 1) {
        const y = yMin + ((yMax - yMin) * index) / steps;
        const current = holds(y);
        if (current !== previousHolds) {
            let a = previousY;
            let b = y;
            for (let iteration = 0; iteration < 40; iteration += 1) {
                const middle = (a + b) / 2;
                if (holds(middle) === previousHolds) a = middle;
                else b = middle;
            }
            const boundary = (a + b) / 2;
            if (current) start = boundary;
            else {
                // A falling edge is always preceded by a rising one, which set start.
                pushInterval(start as number, boundary);
                start = null;
            }
        }
        previousY = y;
        previousHolds = current;
    }
    if (start !== null) pushInterval(start, yMax);
    return intervals;
}

/**
 * Builds the SVG path of a general inequality region by shading the holding
 * y intervals of each pixel column as rectangles, clipped to the plot bounds.
 * Works for vertical half-planes (x < 2), bands (x^2 < 4) and slanted regions
 * (2y < x), unlike the y = f(x) half-plane path above.
 */
export function regionPath(geometry: RegionGeometry): string {
    const { evaluate, less, projectX, projectY } = geometry;
    // Scale domains may be stored in either order (SVG y grows downwards), so
    // work with the sorted bounds instead of trusting the caller's order.
    const xMin = Math.min(geometry.xMin, geometry.xMax);
    const xMax = Math.max(geometry.xMin, geometry.xMax);
    const yMin = Math.min(geometry.yMin, geometry.yMax);
    const yMax = Math.max(geometry.yMin, geometry.yMax);
    if (!(xMax > xMin) || !(yMax > yMin)) return "";
    const columns = Math.max(2, geometry.columns ?? 120);
    const rows = Math.max(2, geometry.rows ?? 120);
    const upper = Math.min(geometry.top, geometry.bottom);
    const lower = Math.max(geometry.top, geometry.bottom);
    const clamp = (y: number): number => Math.min(lower, Math.max(upper, y));
    const parts: string[] = [];
    let pending: {
        key: string;
        left: number;
        right: number;
        intervals: [number, number][];
    } | null = null;
    const flush = (): void => {
        if (!pending) return;
        const { left, right, intervals } = pending;
        for (const [from, to] of intervals) {
            const top = clamp(projectY(to));
            const bottom = clamp(projectY(from));
            if (!(Math.abs(bottom - top) > 0.01)) continue;
            parts.push(
                `M ${left},${top} L ${right},${top} L ${right},${bottom} L ${left},${bottom} Z`,
            );
        }
        pending = null;
    };
    for (let column = 0; column < columns; column += 1) {
        const x0 = xMin + ((xMax - xMin) * column) / columns;
        const x1 = xMin + ((xMax - xMin) * (column + 1)) / columns;
        const middle = (x0 + x1) / 2;
        const left = projectX(x0);
        const right = projectX(x1);
        const intervals = regionIntervals(evaluate, less, middle, yMin, yMax, rows);
        const key = intervals.map(([from, to]) => `${from},${to}`).join(";");
        // Neighboring pixel columns almost always hold the same interval, so
        // merge them into one wider rectangle instead of emitting per column.
        if (pending && pending.key === key) {
            pending.right = right;
        } else {
            flush();
            pending = { key, left, right, intervals };
        }
    }
    flush();
    return parts.join(" ");
}
