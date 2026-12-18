// The science library owns the English source text; this module exposes it as
// catalog keys. messages.ts adds the "science." namespace prefix when merging.
import { SCIENCE_MESSAGES_EN } from "../../../science/errors.js";

const en: Record<string, string> = {};
for (const [code, text] of Object.entries(SCIENCE_MESSAGES_EN)) {
    en[code.replace(/^science\./, "")] = text;
}

export default en;
