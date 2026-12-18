import type { OverlayLocale } from "../types.js";

const locale: OverlayLocale = "es";

/**
 * Terminology corrections for the shared glossary, aligned with Mexican
 * Spanish STEM usage. Merged after the base overlay like any other fragment.
 */
export default {
    locale,
    meanings: {
        "Standard deviation": "Desviación estándar",
        Voltage: "Voltaje",
        Expectation: "Valor esperado",
        Capacitance: "Capacitancia",
        Return: "Rendimiento",
    },
};
