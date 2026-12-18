import { ScienceError, parseScienceStep } from "../science/errors.js";
import type { TranslateParams } from "./translate.js";

export type Translate = (key: string, params?: TranslateParams) => string;

/**
 * Turns a caught value into display text. Science errors carry a message code
 * that the `science` namespace translates; anything else keeps its own message.
 */
export function translateError(caught: unknown, t: Translate): string {
    if (caught instanceof ScienceError) return t(caught.code, caught.params);
    if (caught instanceof Error) return caught.message;
    return String(caught);
}

/** Translates an encoded science step and leaves plain notation steps as-is. */
export function translateStep(step: string, t: Translate): string {
    const parsed = parseScienceStep(step);
    return parsed ? t(parsed.code, parsed.params) : step;
}
