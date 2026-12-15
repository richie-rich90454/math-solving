/**
 * A translatable fragment produced by the math modules. The key is fully
 * qualified (`graph.feature.xIntercept`) and parameters are pre-formatted
 * strings, so formulas such as `(x, 0)` survive translation untouched.
 */
export interface GraphMessage {
    key: string;
    params?: Record<string, string | number>;
}

export function graphMessage(key: string, params?: Record<string, string | number>): GraphMessage {
    return params ? { key, params } : { key };
}
