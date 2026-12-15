export interface GraphExpression {
    id: string;
    source: string;
    color: string;
    visible: boolean;
}

export interface DataPoint {
    x: number;
    y: number;
}

export type MarkerKind =
    | "x-intercept"
    | "y-intercept"
    | "maximum"
    | "minimum"
    | "intersection"
    | "vertical-asymptote"
    | "horizontal-asymptote";

export interface PlotMarker {
    kind: MarkerKind;
    x: number;
    y: number;
    label: string;
    color: string;
}

export interface RegressionCurve {
    fn: string;
    color: string;
}

/** Area between a curve and y = 0 over [from, to]. */
export interface AreaSpec {
    fn: string;
    from: number;
    to: number;
    color: string;
    scope: Record<string, number>;
}

export interface ShadingSpec {
    fn: string;
    /** "none" means a general region (see `less`) instead of a y-based half-plane. */
    orientation: "above" | "below" | "none";
    /** For a region: true shades `fn < 0`, false shades `fn > 0`. */
    less?: boolean;
    color: string;
    scope: Record<string, number>;
}

export interface PlotConfig {
    expressions: GraphExpression[];
    xRange: [number, number];
    yRange: [number, number];
    showGrid: boolean;
    showLabels: boolean;
    parameters: Record<string, number>;
    markers: PlotMarker[];
    points: DataPoint[];
    regression: RegressionCurve | null;
    /** Optional shaded area under a curve, drawn by the plot hook. */
    area?: AreaSpec | null;
    /** Bumped whenever the viewport must be re-applied (reset/zoom buttons). */
    viewRevision: number;
}
