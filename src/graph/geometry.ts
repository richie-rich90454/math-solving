export interface Vec2 {
    x: number;
    y: number;
}

export interface PolygonMetrics {
    /** Length of each edge, in vertex order. */
    sides: number[];
    /** Interior angle at each vertex, in degrees. */
    angles: number[];
    area: number;
    perimeter: number;
}

export type ShapeKind = "triangle" | "rectangle";

/** Side lengths, interior angles, shoelace area and perimeter of a polygon. */
export function polygonMetrics(points: Vec2[]): PolygonMetrics {
    const count = points.length;
    if (count < 3) return { sides: [], angles: [], area: 0, perimeter: 0 };

    const sides: number[] = [];
    for (let index = 0; index < count; index += 1) {
        const current = points[index]!;
        const next = points[(index + 1) % count]!;
        sides.push(Math.hypot(next.x - current.x, next.y - current.y));
    }
    const perimeter = sides.reduce((sum, side) => sum + side, 0);

    let doubleArea = 0;
    for (let index = 0; index < count; index += 1) {
        const current = points[index]!;
        const next = points[(index + 1) % count]!;
        doubleArea += current.x * next.y - next.x * current.y;
    }
    const area = Math.abs(doubleArea) / 2;
    const orientation = Math.sign(doubleArea);

    const angles = points.map((point, index) => {
        const previous = points[(index - 1 + count) % count]!;
        const next = points[(index + 1) % count]!;
        const first = { x: previous.x - point.x, y: previous.y - point.y };
        const second = { x: next.x - point.x, y: next.y - point.y };
        const magnitude = Math.hypot(first.x, first.y) * Math.hypot(second.x, second.y);
        if (magnitude === 0) return 0;
        const cosine = (first.x * second.x + first.y * second.y) / magnitude;
        const angle = (Math.acos(Math.min(1, Math.max(-1, cosine))) * 180) / Math.PI;
        // The cross product turns the same way as the polygon at a reflex
        // vertex and the opposite way at a convex one, so a concave corner
        // reports its interior angle (360 - the angle between the edges).
        const cross = first.x * second.y - first.y * second.x;
        const reflex = orientation !== 0 && cross !== 0 && Math.sign(cross) === orientation;
        return reflex ? 360 - angle : angle;
    });

    return { sides, angles, area, perimeter };
}

/** Starting vertices in data units, sized to sit comfortably on a ±5 grid. */
export function defaultPoints(kind: ShapeKind): Vec2[] {
    if (kind === "rectangle") {
        return [
            { x: -2, y: -1 },
            { x: 2, y: -1 },
            { x: 2, y: 1 },
            { x: -2, y: 1 },
        ];
    }
    return [
        { x: -2, y: -1 },
        { x: 2, y: -1 },
        { x: 0, y: 2 },
    ];
}

export function clampPoint(point: Vec2, min: number, max: number): Vec2 {
    return {
        x: Math.min(max, Math.max(min, point.x)),
        y: Math.min(max, Math.max(min, point.y)),
    };
}
