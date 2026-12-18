/**
 * Unit converter with modern and historical units.
 *
 * Every unit stores a conversion to its category's base unit:
 *   base = value * factor + offset          (offset is only used for temperature)
 *   value = (base - offset) / factor
 *
 * `exact` keeps the rational representation of the factor whenever it fits in
 * safe integers, so exact references (1 verst = 1066.8 m) stay reproducible.
 */

import { scienceError } from "../science/errors.js";

export type UnitSystem =
    | "SI"
    | "Imperial"
    | "US"
    | "British"
    | "Russian"
    | "German"
    | "French"
    | "Chinese"
    | "Japanese"
    | "Ottoman"
    | "Roman"
    | "Spanish"
    | "Polish"
    | "Scandinavian"
    | "Indian"
    | "Egyptian";

export type UnitRarity = "common" | "archaic" | "exotic";

export interface Rational {
    num: number;
    den: number;
}

export interface Unit {
    id: string;
    name: string;
    symbol: string;
    aliases: string[];
    system: UnitSystem;
    era: string;
    rarity: UnitRarity;
    factor: number;
    offset?: number;
    exact?: Rational;
}

export interface UnitCategory {
    id: string;
    name: string;
    units: Unit[];
}

const gcd = (a: number, b: number): number => {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y) {
        const t = x % y;
        x = y;
        y = t;
    }
    return x;
};

export function rat(num: number, den: number): Rational {
    if (den === 0) throw scienceError("science.unit.zeroDenominator");
    const sign = den < 0 ? -1 : 1;
    const g = gcd(num, den);
    return { num: (sign * num) / g, den: Math.abs(den) / g };
}

function u(
    id: string,
    name: string,
    symbol: string,
    system: UnitSystem,
    era: string,
    rarity: UnitRarity,
    factor: number | Rational,
    aliases: string[] = [],
    offset?: number,
): Unit {
    const exact = typeof factor === "number" ? undefined : factor;
    const unit: Unit = {
        id,
        name,
        symbol,
        aliases,
        system,
        era,
        rarity,
        factor: typeof factor === "number" ? factor : factor.num / factor.den,
    };
    if (exact) unit.exact = exact;
    if (offset !== undefined) unit.offset = offset;
    return unit;
}

const category = (id: string, name: string, units: Unit[]): UnitCategory => ({
    id,
    name,
    units,
});

/* ------------------------------------------------------------------ */
/* Length (base: meter)                                               */
/* ------------------------------------------------------------------ */

const LENGTH = category("length", "Length", [
    u("m", "Meter", "m", "SI", "1793", "common", rat(1, 1), ["meter", "meters"]),
    u("km", "Kilometer", "km", "SI", "1795", "common", rat(1000, 1), ["kilometer"]),
    u("cm", "Centimeter", "cm", "SI", "1795", "common", rat(1, 100), ["centimeter"]),
    u("mm", "Millimeter", "mm", "SI", "1795", "common", rat(1, 1000), ["millimeter"]),
    u("um", "Micrometer", "µm", "SI", "1879", "common", rat(1, 1_000_000), ["micron"]),
    u("nm", "Nanometer", "nm", "SI", "1879", "common", rat(1, 1_000_000_000)),
    u("in", "Inch", "in", "Imperial", "1066", "common", rat(127, 5000), ["inches"]),
    u("ft", "Foot", "ft", "Imperial", "1300", "common", rat(3048, 10_000), ["feet"]),
    u("yd", "Yard", "yd", "Imperial", "1300", "common", rat(9144, 10_000)),
    u("mi", "Mile", "mi", "Imperial", "1593", "common", rat(1609344, 1000), ["miles"]),
    u("nmi", "Nautical mile", "nmi", "Imperial", "1929", "common", rat(1852, 1), ["NM"]),
    u("thou", "Thou", "thou", "Imperial", "1850", "archaic", rat(254, 10_000_000), ["mil"]),
    u("pt", "Point (typography)", "pt", "Imperial", "1737", "archaic", rat(127, 360000)),
    u("pica", "Pica", "pica", "Imperial", "1737", "archaic", rat(127, 30000)),

    // British / Imperial historical
    u("barleycorn", "Barleycorn", "barleycorn", "British", "Medieval", "archaic", rat(254, 30000), [
        "barley",
    ]),
    u("hand", "Hand", "hand", "British", "Medieval", "archaic", rat(1016, 10_000), ["hands"]),
    u("rod", "Rod", "rod", "British", "Medieval", "archaic", rat(50292, 10_000), ["pole", "perch"]),
    u("chain", "Chain", "chain", "British", "1620", "archaic", rat(201168, 10_000), ["chains"]),
    u("furlong", "Furlong", "furlong", "British", "Medieval", "archaic", rat(201168, 1000)),
    u("fathom", "Fathom", "fathom", "British", "Medieval", "archaic", rat(18288, 10_000)),
    u("league", "League", "league", "British", "Medieval", "archaic", rat(4828032, 1000)),

    // Russian
    u("ru-tochka", "Tochka", "tochka", "Russian", "Russian Empire", "exotic", rat(254, 1_000_000), [
        "dot",
    ]),
    u("ru-liniya", "Liniya", "liniya", "Russian", "Russian Empire", "exotic", rat(254, 100_000), [
        "line",
    ]),
    u("ru-dyuim", "Dyuim", "dyuim", "Russian", "Russian Empire", "archaic", rat(254, 10_000), [
        "inch",
    ]),
    u(
        "ru-vershok",
        "Vershok",
        "vershok",
        "Russian",
        "Russian Empire",
        "archaic",
        rat(4445, 100_000),
        ["vershki"],
    ),
    u("ru-fut", "Fut", "fut", "Russian", "Russian Empire", "archaic", rat(3048, 10_000), ["foot"]),
    u("ru-arshin", "Arshin", "arshin", "Russian", "Russian Empire", "archaic", rat(7112, 10_000)),
    u("ru-sazhen", "Sazhen", "sazhen", "Russian", "Russian Empire", "archaic", rat(21336, 10_000), [
        "sazheni",
    ]),
    u("ru-verst", "Verst", "verst", "Russian", "Russian Empire", "archaic", rat(1066800, 1000)),

    // German
    u("de-fuss", "Fuss", "Fuß", "German", "Prussia", "archaic", rat(313853, 1_000_000), [
        "fuss",
        "foot",
    ]),
    u("de-zoll", "Zoll", "Zoll", "German", "Prussia", "archaic", rat(261544, 10_000_000), ["inch"]),
    u("de-elle", "Elle", "Elle", "German", "Prussia", "archaic", rat(6667, 10_000), ["ell"]),
    u("de-rute", "Rute", "Rute", "German", "Prussia", "exotic", rat(3766236, 1_000_000), ["rod"]),
    u("de-klafter", "Klafter", "Klafter", "German", "Prussia", "exotic", rat(1883118, 1_000_000), [
        "fathom",
    ]),
    u("de-meile", "Meile", "Meile", "German", "Prussia", "exotic", rat(7532482, 1000), ["mile"]),
    u("de-lachter", "Lachter", "Lachter", "German", "Prussia", "exotic", rat(2092353, 1_000_000)),

    // French
    u("fr-ligne", "Ligne", "ligne", "French", "Ancien Régime", "exotic", rat(22558, 10_000_000), [
        "line",
    ]),
    u("fr-pouce", "Pouce", "pouce", "French", "Ancien Régime", "archaic", rat(270699, 10_000_000), [
        "inch",
    ]),
    u(
        "fr-pied",
        "Pied du roi",
        "pied",
        "French",
        "Ancien Régime",
        "archaic",
        rat(3248393, 10_000_000),
        ["foot"],
    ),
    u("fr-toise", "Toise", "toise", "French", "Ancien Régime", "archaic", rat(1949036, 1_000_000)),
    u("fr-aune", "Aune", "aune", "French", "Ancien Régime", "exotic", rat(1188094, 1_000_000), [
        "ell",
    ]),
    u(
        "fr-perche",
        "Perche",
        "perche",
        "French",
        "Ancien Régime",
        "exotic",
        rat(5847048, 1_000_000),
        ["rod"],
    ),
    u("fr-lieue", "Lieue", "lieue", "French", "Ancien Régime", "exotic", rat(3898072, 1000), [
        "league",
    ]),

    // Chinese
    u("cn-fen", "Fen", "fen", "Chinese", "Qing", "exotic", rat(32, 10_000)),
    u("cn-cun", "Cun", "cun", "Chinese", "Qing", "archaic", rat(32, 1000), ["tsun"]),
    u("cn-chi", "Chi", "chi", "Chinese", "Qing", "archaic", rat(32, 100), ["chih", "Chinese foot"]),
    u("cn-bu", "Bu", "bu", "Chinese", "Qing", "exotic", rat(16, 10), ["pace"]),
    u("cn-zhang", "Zhang", "zhang", "Chinese", "Qing", "archaic", rat(32, 10)),
    u("cn-li", "Li", "li", "Chinese", "Qing", "archaic", rat(576, 1), ["Chinese mile"]),

    // Japanese
    u("jp-rin", "Rin", "rin", "Japanese", "Edo", "exotic", rat(10, 33_000)),
    u("jp-sun", "Sun", "sun", "Japanese", "Edo", "archaic", rat(10, 330)),
    u("jp-shaku", "Shaku", "shaku", "Japanese", "Edo", "archaic", rat(10, 33), ["Japanese foot"]),
    u("jp-jo", "Jo", "jō", "Japanese", "Edo", "archaic", rat(100, 33)),
    u("jp-ken", "Ken", "ken", "Japanese", "Edo", "archaic", rat(60, 33)),
    u("jp-ri", "Ri", "ri", "Japanese", "Edo", "archaic", rat(392727, 100), ["Japanese mile"]),

    // Ottoman
    u("ot-arsin", "Arşın", "arsin", "Ottoman", "Ottoman Empire", "archaic", rat(68, 100), [
        "arshin",
        "zira",
    ]),
    u("ot-endaze", "Endaze", "endaze", "Ottoman", "Ottoman Empire", "exotic", rat(65, 100)),
    u("ot-parmak", "Parmak", "parmak", "Ottoman", "Ottoman Empire", "exotic", rat(3175, 100_000), [
        "finger",
    ]),
    u("ot-kirah", "Kirah", "kirah", "Ottoman", "Ottoman Empire", "exotic", rat(55, 1000)),
    u("ot-fersah", "Fersah", "fersah", "Ottoman", "Ottoman Empire", "exotic", rat(5685, 1), [
        "league",
    ]),

    // Roman
    u("ro-digitus", "Digitus", "digitus", "Roman", "Roman Empire", "exotic", rat(185, 10_000), [
        "finger",
    ]),
    u("ro-pes", "Pes", "pes", "Roman", "Roman Empire", "archaic", rat(296, 1000), ["Roman foot"]),
    u("ro-cubitus", "Cubitus", "cubitus", "Roman", "Roman Empire", "exotic", rat(444, 1000), [
        "cubit",
    ]),
    u("ro-passus", "Passus", "passus", "Roman", "Roman Empire", "exotic", rat(148, 100), ["pace"]),
    u("ro-stadium", "Stadium", "stadium", "Roman", "Roman Empire", "exotic", rat(185, 1)),
    u("ro-mille", "Mille passus", "mille passus", "Roman", "Roman Empire", "exotic", rat(1480, 1), [
        "Roman mile",
    ]),

    // Spanish
    u(
        "es-pulgada",
        "Pulgada",
        "pulgada",
        "Spanish",
        "Castile",
        "archaic",
        rat(232196, 10_000_000),
        ["inch"],
    ),
    u("es-pie", "Pie", "pie", "Spanish", "Castile", "archaic", rat(278635, 1_000_000), ["foot"]),
    u("es-vara", "Vara", "vara", "Spanish", "Castile", "archaic", rat(835905, 1_000_000)),
    u("es-legua", "Legua", "legua", "Spanish", "Castile", "exotic", rat(5572700, 1000), ["league"]),

    // Polish
    u("pl-cal", "Cal", "cal", "Polish", "Polish-Lithuanian", "archaic", rat(248, 10_000), ["inch"]),
    u("pl-stopa", "Stopa", "stopa", "Polish", "Polish-Lithuanian", "archaic", rat(2978, 10_000), [
        "foot",
    ]),
    u(
        "pl-lokiec",
        "Łokieć",
        "łokieć",
        "Polish",
        "Polish-Lithuanian",
        "archaic",
        rat(5955, 10_000),
        ["cubit"],
    ),
    u("pl-sazen", "Sążeń", "sążeń", "Polish", "Polish-Lithuanian", "archaic", rat(17865, 10_000), [
        "fathom",
    ]),
    u("pl-mila", "Mila", "mila", "Polish", "Polish-Lithuanian", "exotic", rat(7146, 1), ["mile"]),

    // Scandinavian
    u("sc-tum", "Tum", "tum", "Scandinavian", "Sweden", "archaic", rat(2474, 100_000), ["inch"]),
    u("sc-fot", "Fot", "fot", "Scandinavian", "Sweden", "archaic", rat(2969, 10_000), ["foot"]),
    u("sc-aln", "Aln", "aln", "Scandinavian", "Sweden", "archaic", rat(5938, 10_000), ["ell"]),
    u("sc-famn", "Famn", "famn", "Scandinavian", "Sweden", "exotic", rat(17814, 10_000), [
        "fathom",
    ]),
    u("sc-mil", "Mil", "mil", "Scandinavian", "Sweden", "exotic", rat(10688, 1), ["mile"]),

    // Indian
    u("in-angul", "Angul", "angul", "Indian", "British India", "exotic", rat(1905, 100_000), [
        "finger",
    ]),
    u("in-hath", "Hath", "hath", "Indian", "British India", "archaic", rat(4572, 10_000), [
        "cubit",
    ]),
    u("in-gaz", "Gaz", "gaz", "Indian", "British India", "archaic", rat(9144, 10_000), ["yard"]),
    u("in-kos", "Kos", "kos", "Indian", "British India", "exotic", rat(36576, 10), ["coss"]),

    // Egyptian
    u("eg-finger", "Finger", "djeba", "Egyptian", "Ancient Egypt", "exotic", rat(187, 10_000)),
    u("eg-palm", "Palm", "shesep", "Egyptian", "Ancient Egypt", "exotic", rat(7479, 100_000)),
    u("eg-remen", "Remen", "remen", "Egyptian", "Ancient Egypt", "exotic", rat(373, 1000)),
    u(
        "eg-cubit",
        "Royal cubit",
        "meh niswt",
        "Egyptian",
        "Ancient Egypt",
        "exotic",
        rat(5235, 10_000),
        ["cubit"],
    ),
]);

/* ------------------------------------------------------------------ */
/* Mass (base: kilogram)                                              */
/* ------------------------------------------------------------------ */

const MASS = category("mass", "Mass", [
    u("kg", "Kilogram", "kg", "SI", "1795", "common", rat(1, 1), ["kilograms"]),
    u("g", "Gram", "g", "SI", "1795", "common", rat(1, 1000), ["grams"]),
    u("mg", "Milligram", "mg", "SI", "1795", "common", rat(1, 1_000_000)),
    u("ug", "Microgram", "µg", "SI", "1879", "common", rat(1, 1_000_000_000)),
    u("t", "Tonne", "t", "SI", "1795", "common", rat(1000, 1), ["metric ton"]),
    u("lb", "Pound", "lb", "Imperial", "1959", "common", rat(45359237, 100_000_000), [
        "lbs",
        "pounds",
    ]),
    u("oz", "Ounce", "oz", "Imperial", "1959", "common", rat(45359237, 1_600_000_000), ["ounces"]),
    u("gr", "Grain", "gr", "British", "Medieval", "archaic", rat(6479891, 100_000_000_000), [
        "grains",
    ]),
    u("st", "Stone", "st", "British", "Medieval", "archaic", rat(635029318, 100_000_000), [
        "stones",
    ]),
    u(
        "cwt-long",
        "Hundredweight (long)",
        "cwt",
        "British",
        "Medieval",
        "archaic",
        rat(5080234544, 100_000_000),
        ["hundredweight"],
    ),
    u(
        "cwt-short",
        "Hundredweight (short)",
        "sh cwt",
        "US",
        "1836",
        "archaic",
        rat(45359237, 1_000_000),
    ),
    u(
        "ton-long",
        "Long ton",
        "long ton",
        "British",
        "Medieval",
        "archaic",
        rat(10160469088, 10_000_000),
    ),
    u("ton-short", "Short ton", "short ton", "US", "1836", "archaic", rat(90718474, 100_000)),
    u(
        "drachm",
        "Drachm",
        "drachm",
        "British",
        "Apothecaries",
        "exotic",
        rat(38879346, 10_000_000_000),
        ["dram"],
    ),
    u(
        "scruple",
        "Scruple",
        "scruple",
        "British",
        "Apothecaries",
        "exotic",
        rat(12959782, 10_000_000_000),
    ),

    // Russian
    u(
        "ru-doly",
        "Doly",
        "doly",
        "Russian",
        "Russian Empire",
        "exotic",
        rat(444375, 10_000_000_000),
    ),
    u(
        "ru-zolotnik",
        "Zolotnik",
        "zolotnik",
        "Russian",
        "Russian Empire",
        "archaic",
        rat(4266, 1_000_000),
    ),
    u(
        "ru-funt",
        "Funt",
        "funt",
        "Russian",
        "Russian Empire",
        "archaic",
        rat(4095120375, 10_000_000_000),
        ["pound"],
    ),
    u(
        "ru-pood",
        "Pood",
        "pood",
        "Russian",
        "Russian Empire",
        "archaic",
        rat(163804815, 10_000_000),
        ["pud"],
    ),
    u(
        "ru-berkovets",
        "Berkovets",
        "berkovets",
        "Russian",
        "Russian Empire",
        "exotic",
        rat(163804815, 1_000_000),
    ),

    // German
    u(
        "de-quentchen",
        "Quentchen",
        "Quentchen",
        "German",
        "Prussia",
        "exotic",
        rat(3654, 1_000_000),
    ),
    u("de-lot", "Lot", "Lot", "German", "Prussia", "archaic", rat(14616, 1_000_000)),
    u("de-unze", "Unze", "Unze", "German", "Prussia", "archaic", rat(29232, 1_000_000), ["ounce"]),
    u("de-pfund", "Pfund", "Pfund", "German", "Prussia", "archaic", rat(467711, 1_000_000), [
        "pound",
    ]),
    u("de-zentner", "Zentner", "Zentner", "German", "Prussia", "archaic", rat(467711, 10_000), [
        "hundredweight",
    ]),

    // French
    u("fr-grain", "Grain", "grain", "French", "Ancien Régime", "exotic", rat(531, 10_000_000)),
    u("fr-gros", "Gros", "gros", "French", "Ancien Régime", "exotic", rat(3824, 1_000_000)),
    u("fr-once", "Once", "once", "French", "Ancien Régime", "archaic", rat(30594, 1_000_000), [
        "ounce",
    ]),
    u("fr-livre", "Livre", "livre", "French", "Ancien Régime", "archaic", rat(489506, 1_000_000), [
        "pound",
    ]),

    // Chinese
    u("cn-qian", "Qian", "qian", "Chinese", "Qing", "exotic", rat(37301, 10_000_000), ["mace"]),
    u("cn-liang", "Liang", "liang", "Chinese", "Qing", "archaic", rat(37301, 1_000_000), ["tael"]),
    u("cn-jin", "Jin", "jin", "Chinese", "Qing", "archaic", rat(596816, 1_000_000), ["catty"]),

    // Japanese
    u("jp-momme", "Momme", "momme", "Japanese", "Edo", "archaic", rat(375, 100_000)),
    u("jp-kan", "Kan", "kan", "Japanese", "Edo", "archaic", rat(375, 100)),

    // Ottoman
    u(
        "ot-dirhem",
        "Dirhem",
        "dirhem",
        "Ottoman",
        "Ottoman Empire",
        "exotic",
        rat(320725, 100_000_000),
        ["dram"],
    ),
    u("ot-okka", "Okka", "okka", "Ottoman", "Ottoman Empire", "archaic", rat(12829, 10_000), [
        "oke",
    ]),
    u("ot-kantar", "Kantar", "kantar", "Ottoman", "Ottoman Empire", "exotic", rat(564496, 10_000), [
        "quintal",
    ]),
    u("ot-ceki", "Çeki", "çeki", "Ottoman", "Ottoman Empire", "exotic", rat(225798, 1000)),

    // Roman
    u("ro-uncia", "Uncia", "uncia", "Roman", "Roman Empire", "archaic", rat(274083, 10_000_000), [
        "ounce",
    ]),
    u("ro-libra", "Libra", "libra", "Roman", "Roman Empire", "archaic", rat(3289, 10_000), [
        "pound",
    ]),

    // Spanish
    u("es-onza", "Onza", "onza", "Spanish", "Castile", "archaic", rat(28756, 1_000_000), ["ounce"]),
    u("es-libra", "Libra", "libra (es)", "Spanish", "Castile", "archaic", rat(4601, 10_000), [
        "pound",
    ]),
    u("es-arroba", "Arroba", "arroba", "Spanish", "Castile", "archaic", rat(11502, 1000)),
    u("es-quintal", "Quintal", "quintal", "Spanish", "Castile", "exotic", rat(46008, 1000)),

    // Polish
    u("pl-funt", "Funt", "funt (pl)", "Polish", "Polish-Lithuanian", "archaic", rat(4052, 10_000), [
        "pound",
    ]),
    u("pl-cetnar", "Cetnar", "cetnar", "Polish", "Polish-Lithuanian", "archaic", rat(4052, 100), [
        "hundredweight",
    ]),

    // Scandinavian
    u(
        "sc-skalpund",
        "Skålpund",
        "skålpund",
        "Scandinavian",
        "Sweden",
        "archaic",
        rat(425076, 1_000_000),
        ["pound"],
    ),
    u(
        "sc-lispund",
        "Lispund",
        "lispund",
        "Scandinavian",
        "Sweden",
        "exotic",
        rat(6801216, 1_000_000),
    ),

    // Indian
    u("in-tola", "Tola", "tola", "Indian", "British India", "archaic", rat(116638, 10_000_000)),
    u("in-chatak", "Chatak", "chatak", "Indian", "British India", "exotic", rat(58319, 1_000_000)),
    u("in-ser", "Ser", "ser", "Indian", "British India", "archaic", rat(933105, 1_000_000), [
        "seer",
    ]),
    u("in-maund", "Maund", "maund", "Indian", "British India", "archaic", rat(373242, 10_000), [
        "mun",
    ]),

    // Egyptian
    u("eg-kite", "Kite", "kite", "Egyptian", "Ancient Egypt", "exotic", rat(91, 10_000)),
    u("eg-deben", "Deben", "deben", "Egyptian", "Ancient Egypt", "exotic", rat(91, 1000)),
]);

/* ------------------------------------------------------------------ */
/* Area (base: square meter)                                          */
/* ------------------------------------------------------------------ */

const AREA = category("area", "Area", [
    u("m2", "Square meter", "m²", "SI", "1795", "common", rat(1, 1), ["sqm"]),
    u("km2", "Square kilometer", "km²", "SI", "1795", "common", rat(1_000_000, 1)),
    u("cm2", "Square centimeter", "cm²", "SI", "1795", "common", rat(1, 10_000)),
    u("ha", "Hectare", "ha", "SI", "1795", "common", rat(10_000, 1)),
    u("a", "Are", "a", "SI", "1795", "archaic", rat(100, 1)),
    u("ac", "Acre", "ac", "Imperial", "1300", "common", rat(40468564224, 10_000_000), ["acres"]),
    u("sqft", "Square foot", "ft²", "Imperial", "1300", "common", rat(9290304, 100_000_000), [
        "sqft",
    ]),
    u("sqin", "Square inch", "in²", "Imperial", "1300", "archaic", rat(64516, 100_000_000)),
    u("sqyd", "Square yard", "yd²", "Imperial", "1300", "archaic", rat(83612736, 100_000_000)),
    u("sqmi", "Square mile", "mi²", "Imperial", "1593", "archaic", rat(2589988110336, 1_000_000)),
    u("rood", "Rood", "rood", "British", "Medieval", "exotic", rat(10117141056, 10_000_000)),

    // Russian
    u(
        "ru-sazhen2",
        "Square sazhen",
        "sazhen²",
        "Russian",
        "Russian Empire",
        "exotic",
        rat(455225, 100_000),
    ),
    u(
        "ru-chetvert",
        "Chetvert (area)",
        "chetvert",
        "Russian",
        "Russian Empire",
        "exotic",
        rat(54627, 10),
    ),
    u(
        "ru-desyatina",
        "Desyatina",
        "desyatina",
        "Russian",
        "Russian Empire",
        "archaic",
        rat(109254, 10),
    ),

    // German
    u("de-morgen", "Morgen", "Morgen", "German", "Prussia", "archaic", rat(25536, 10)),

    // French
    u("fr-arpent", "Arpent", "arpent", "French", "Ancien Régime", "exotic", rat(341889, 100)),

    // Chinese
    u("cn-mu", "Mu", "mu", "Chinese", "Qing", "archaic", rat(6144, 10)),

    // Japanese
    u("jp-tsubo", "Tsubo", "tsubo", "Japanese", "Edo", "archaic", rat(330578, 100_000)),
    u("jp-cho", "Cho", "chō", "Japanese", "Edo", "exotic", rat(991736, 100)),

    // Spanish
    u("es-fanega-area", "Fanega (area)", "fanega", "Spanish", "Castile", "exotic", rat(6440, 1)),

    // Polish
    u("pl-morga", "Morga", "morga", "Polish", "Polish-Lithuanian", "exotic", rat(59856, 10)),

    // Scandinavian
    u("sc-tunnland", "Tunnland", "tunnland", "Scandinavian", "Sweden", "exotic", rat(49364, 10)),

    // Indian
    u("in-bigha", "Bigha", "bigha", "Indian", "British India", "exotic", rat(16187, 10)),

    // Egyptian
    u("eg-arura", "Arura", "arura", "Egyptian", "Ancient Egypt", "exotic", rat(2756, 1), ["setat"]),
]);

/* ------------------------------------------------------------------ */
/* Volume, liquid (base: liter)                                       */
/* ------------------------------------------------------------------ */

const VOLUME_LIQUID = category("volume-liquid", "Volume (liquid)", [
    u("l", "Liter", "L", "SI", "1795", "common", rat(1, 1), ["litre"]),
    u("ml", "Milliliter", "mL", "SI", "1795", "common", rat(1, 1000)),
    u("cl", "Centiliter", "cL", "SI", "1795", "common", rat(1, 100)),
    u("dl", "Deciliter", "dL", "SI", "1795", "common", rat(1, 10)),
    u("m3", "Cubic meter", "m³", "SI", "1795", "common", rat(1000, 1)),
    u("cm3", "Cubic centimeter", "cm³", "SI", "1795", "common", rat(1, 1000), ["cc"]),
    u("us-gal", "US gallon", "gal", "US", "1824", "common", rat(3785411784, 1_000_000_000), [
        "gallon",
    ]),
    u("us-qt", "US quart", "qt", "US", "1824", "common", rat(946352946, 1_000_000_000)),
    u("us-pt", "US pint", "pt", "US", "1824", "common", rat(473176473, 1_000_000_000)),
    u("us-cup", "US cup", "cup", "US", "1824", "common", rat(2365882365, 10_000_000_000)),
    u(
        "us-floz",
        "US fluid ounce",
        "fl oz",
        "US",
        "1824",
        "common",
        rat(295735295625, 10_000_000_000_000),
    ),
    u(
        "us-tbsp",
        "US tablespoon",
        "tbsp",
        "US",
        "1824",
        "common",
        rat(14786764785, 1_000_000_000_000),
    ),
    u("us-tsp", "US teaspoon", "tsp", "US", "1824", "common", rat(4928921595, 1_000_000_000_000)),
    u("us-gill", "US gill", "gill", "US", "1824", "archaic", rat(11829411825, 100_000_000_000)),
    u(
        "us-hogshead",
        "Hogshead",
        "hogshead",
        "British",
        "Medieval",
        "exotic",
        rat(238480942392, 1_000_000_000),
    ),
    u(
        "us-barrel",
        "Barrel (oil)",
        "bbl",
        "US",
        "1866",
        "archaic",
        rat(158987294928, 1_000_000_000),
    ),

    // British imperial
    u(
        "imp-gal",
        "Imperial gallon",
        "gal (imp)",
        "British",
        "1824",
        "archaic",
        rat(454609, 100_000),
    ),
    u(
        "imp-qt",
        "Imperial quart",
        "qt (imp)",
        "British",
        "1824",
        "archaic",
        rat(11365225, 10_000_000),
    ),
    u(
        "imp-pt",
        "Imperial pint",
        "pt (imp)",
        "British",
        "1824",
        "archaic",
        rat(56826125, 100_000_000),
    ),
    u(
        "imp-gill",
        "Imperial gill",
        "gill (imp)",
        "British",
        "1824",
        "exotic",
        rat(1420653125, 10_000_000_000),
    ),

    // Russian
    u(
        "ru-shkalik",
        "Shkalik",
        "shkalik",
        "Russian",
        "Russian Empire",
        "exotic",
        rat(61497, 1_000_000),
    ),
    u(
        "ru-charka",
        "Charka",
        "charka",
        "Russian",
        "Russian Empire",
        "archaic",
        rat(122994, 1_000_000),
    ),
    u(
        "ru-shtof",
        "Shtof",
        "shtof",
        "Russian",
        "Russian Empire",
        "archaic",
        rat(1229941, 1_000_000),
    ),
    u(
        "ru-vedro",
        "Vedro",
        "vedro",
        "Russian",
        "Russian Empire",
        "archaic",
        rat(12299410, 1_000_000),
    ),
    u(
        "ru-kvarta",
        "Kvarta",
        "kvarta",
        "Russian",
        "Russian Empire",
        "exotic",
        rat(307485, 1_000_000),
    ),

    // German
    u("de-kanne", "Kanne", "Kanne", "German", "Prussia", "exotic", rat(1375, 1000)),
    u("de-eimer", "Eimer", "Eimer", "German", "Prussia", "exotic", rat(68710, 1000)),
    u("de-mass", "Maß", "Maß", "German", "Bavaria", "archaic", rat(1069, 1000)),

    // French
    u("fr-pinte", "Pinte", "pinte", "French", "Ancien Régime", "exotic", rat(931, 1000)),
    u("fr-muid", "Muid", "muid", "French", "Ancien Régime", "exotic", rat(268, 1)),

    // Roman
    u("ro-sextarius", "Sextarius", "sextarius", "Roman", "Roman Empire", "exotic", rat(546, 1000)),

    // Spanish
    u("es-cantara", "Cántara", "cántara", "Spanish", "Castile", "exotic", rat(16133, 1000)),

    // Egyptian
    u("eg-hin", "Hin", "hin", "Egyptian", "Ancient Egypt", "exotic", rat(48, 100)),
    u("eg-oipe", "Oipe", "oipe", "Egyptian", "Ancient Egypt", "exotic", rat(48, 10)),
]);

/* ------------------------------------------------------------------ */
/* Volume, dry (base: liter)                                          */
/* ------------------------------------------------------------------ */

const VOLUME_DRY = category("volume-dry", "Volume (dry)", [
    u("us-bu", "US bushel", "bu", "US", "1836", "archaic", rat(352390704, 10_000_000), ["bushel"]),
    u("us-pk", "US peck", "pk", "US", "1836", "archaic", rat(88097676, 10_000_000), ["peck"]),
    u(
        "us-qt-dry",
        "US dry quart",
        "qt (dry)",
        "US",
        "1836",
        "exotic",
        rat(1101220942, 1_000_000_000),
    ),
    u(
        "us-pt-dry",
        "US dry pint",
        "pt (dry)",
        "US",
        "1836",
        "exotic",
        rat(550610471, 1_000_000_000),
    ),
    u("imp-bu", "Imperial bushel", "bu (imp)", "British", "1824", "archaic", rat(3636872, 100_000)),
    u("imp-pk", "Imperial peck", "pk (imp)", "British", "1824", "archaic", rat(909218, 100_000)),

    // Russian
    u(
        "ru-chetvert-dry",
        "Chetvert (grain)",
        "chetvert",
        "Russian",
        "Russian Empire",
        "exotic",
        rat(209909, 1000),
    ),
    u(
        "ru-chetverik",
        "Chetverik",
        "chetverik",
        "Russian",
        "Russian Empire",
        "exotic",
        rat(26239, 1000),
    ),

    // German
    u("de-scheffel", "Scheffel", "Scheffel", "German", "Prussia", "exotic", rat(54962, 1000)),

    // French
    u("fr-boisseau", "Boisseau", "boisseau", "French", "Ancien Régime", "exotic", rat(1322, 100)),

    // Chinese
    u("cn-sheng", "Sheng", "sheng", "Chinese", "Qing", "exotic", rat(103547, 100_000)),
    u("cn-dou", "Dou", "dou", "Chinese", "Qing", "exotic", rat(103547, 10_000)),

    // Japanese
    u("jp-sho", "Shō", "shō", "Japanese", "Edo", "exotic", rat(18039, 10_000)),
    u("jp-to", "To", "to", "Japanese", "Edo", "exotic", rat(18039, 1000)),

    // Ottoman
    u("ot-kile", "Kile", "kile", "Ottoman", "Ottoman Empire", "exotic", rat(3687, 100)),

    // Roman
    u("ro-modius", "Modius", "modius", "Roman", "Roman Empire", "exotic", rat(875, 100)),

    // Spanish
    u("es-fanega", "Fanega (grain)", "fanega", "Spanish", "Castile", "exotic", rat(555, 10)),
]);

/* ------------------------------------------------------------------ */
/* Temperature (base: degree Celsius, affine)                          */
/* ------------------------------------------------------------------ */

const TEMPERATURE = category("temperature", "Temperature", [
    u("c", "Celsius", "°C", "SI", "1742", "common", rat(1, 1), ["centigrade"]),
    u("f", "Fahrenheit", "°F", "Imperial", "1724", "common", rat(5, 9), ["fahrenheit"], -160 / 9),
    u("k", "Kelvin", "K", "SI", "1848", "common", rat(1, 1), ["kelvins"], -273.15),
    u("r", "Rankine", "°R", "Imperial", "1859", "archaic", rat(5, 9), ["rankine"], -273.15),
    u("re", "Réaumur", "°Ré", "French", "1730", "archaic", rat(5, 4), ["reaumur"]),
    u("romer", "Rømer", "°Rø", "Scandinavian", "1701", "exotic", rat(40, 21), ["romer"], -100 / 7),
    u("de", "Delisle", "°De", "Russian", "1732", "exotic", rat(-2, 3), ["delisle"], 100),
    u("newton", "Newton", "°N", "British", "1701", "exotic", rat(100, 33), ["newton scale"]),
]);

/* ------------------------------------------------------------------ */
/* Speed (base: meter per second)                                     */
/* ------------------------------------------------------------------ */

const SPEED = category("speed", "Speed", [
    u("mps", "Meter per second", "m/s", "SI", "1795", "common", rat(1, 1)),
    u("kph", "Kilometer per hour", "km/h", "SI", "1795", "common", rat(5, 18)),
    u("mph", "Mile per hour", "mph", "Imperial", "1593", "common", rat(1397, 3125)),
    u("kn", "Knot", "kn", "Imperial", "1929", "common", rat(463, 900)),
    u("fps", "Foot per second", "ft/s", "Imperial", "1300", "archaic", rat(381, 1250)),
    u("mach", "Mach", "Ma", "SI", "1929", "common", rat(3403, 10), ["mach number"]),
    u("speed-of-light", "Speed of light", "c", "SI", "1905", "common", rat(299792458, 1), [
        "lightspeed",
    ]),
    u(
        "fur-fort",
        "Furlong per fortnight",
        "fur/fortnight",
        "British",
        "Medieval",
        "exotic",
        rat(1397, 8_400_000),
    ),
]);

/* ------------------------------------------------------------------ */
/* Time (base: second)                                                */
/* ------------------------------------------------------------------ */

const TIME = category("time", "Time", [
    u("s", "Second", "s", "SI", "1967", "common", rat(1, 1), ["sec"]),
    u("ms", "Millisecond", "ms", "SI", "1967", "common", rat(1, 1000)),
    u("us", "Microsecond", "µs", "SI", "1967", "common", rat(1, 1_000_000)),
    u("ns", "Nanosecond", "ns", "SI", "1967", "common", rat(1, 1_000_000_000)),
    u("shake", "Shake", "shake", "US", "1945", "exotic", rat(1, 100_000_000)),
    u("min", "Minute", "min", "SI", "1967", "common", rat(60, 1)),
    u("h", "Hour", "h", "SI", "1967", "common", rat(3600, 1), ["hr"]),
    u("day", "Day", "day", "SI", "1967", "common", rat(86400, 1)),
    u("wk", "Week", "wk", "SI", "1967", "common", rat(604800, 1)),
    u("fortnight", "Fortnight", "fortnight", "British", "Medieval", "archaic", rat(1209600, 1)),
    u(
        "sidereal-day",
        "Sidereal day",
        "sidereal day",
        "SI",
        "1900",
        "exotic",
        rat(861640905, 10_000),
    ),
    u("mo", "Month (mean)", "mo", "SI", "1900", "common", rat(2629800, 1)),
    u("yr", "Year (Julian)", "yr", "SI", "1900", "common", rat(31557600, 1)),
    u("decade", "Decade", "decade", "SI", "1900", "common", rat(315576000, 1)),
    u("century", "Century", "century", "SI", "1900", "common", rat(3155760000, 1)),
]);

/* ------------------------------------------------------------------ */
/* Pressure (base: pascal)                                            */
/* ------------------------------------------------------------------ */

const PRESSURE = category("pressure", "Pressure", [
    u("pa", "Pascal", "Pa", "SI", "1971", "common", rat(1, 1)),
    u("kpa", "Kilopascal", "kPa", "SI", "1971", "common", rat(1000, 1)),
    u("mpa", "Megapascal", "MPa", "SI", "1971", "common", rat(1_000_000, 1)),
    u("hpa", "Hectopascal", "hPa", "SI", "1971", "common", rat(100, 1)),
    u("bar", "Bar", "bar", "SI", "1909", "common", rat(100_000, 1)),
    u("mbar", "Millibar", "mbar", "SI", "1909", "common", rat(100, 1)),
    u("atm", "Atmosphere", "atm", "SI", "1954", "common", rat(101325, 1)),
    u(
        "mmhg",
        "Millimeter of mercury",
        "mmHg",
        "SI",
        "1954",
        "common",
        rat(133322387415, 1_000_000_000),
    ),
    u("torr", "Torr", "Torr", "SI", "1954", "archaic", rat(101325, 760)),
    u(
        "psi",
        "Pound per square inch",
        "psi",
        "Imperial",
        "1850",
        "common",
        rat(6894757293, 1_000_000),
    ),
    u("inhg", "Inch of mercury", "inHg", "Imperial", "1850", "archaic", rat(3386389, 1000)),
    u("kgfcm2", "Kilogram-force per cm²", "kgf/cm²", "SI", "1900", "archaic", rat(980665, 10)),
    u("at", "Technical atmosphere", "at", "SI", "1900", "exotic", rat(980665, 10)),
]);

/* ------------------------------------------------------------------ */
/* Energy (base: joule)                                               */
/* ------------------------------------------------------------------ */

const ENERGY = category("energy", "Energy", [
    u("j", "Joule", "J", "SI", "1948", "common", rat(1, 1)),
    u("kj", "Kilojoule", "kJ", "SI", "1948", "common", rat(1000, 1)),
    u("mj", "Megajoule", "MJ", "SI", "1948", "common", rat(1_000_000, 1)),
    u("cal", "Calorie", "cal", "SI", "1850", "common", rat(4184, 1000)),
    u("kcal", "Kilocalorie", "kcal", "SI", "1850", "common", rat(4184, 1)),
    u("wh", "Watt-hour", "Wh", "SI", "1882", "common", rat(3600, 1)),
    u("kwh", "Kilowatt-hour", "kWh", "SI", "1882", "common", rat(3_600_000, 1)),
    u("ev", "Electronvolt", "eV", "SI", "1913", "common", 1.602176634e-19),
    u(
        "btu",
        "British thermal unit",
        "BTU",
        "British",
        "1850",
        "archaic",
        rat(105505585262, 100_000_000),
    ),
    u("therm", "Therm", "therm", "US", "1900", "exotic", rat(105505585262, 1000)),
    u("erg", "Erg", "erg", "SI", "1873", "archaic", rat(1, 10_000_000)),
    u(
        "ftlbf",
        "Foot-pound force",
        "ft·lbf",
        "Imperial",
        "1850",
        "archaic",
        rat(13558179483314, 10_000_000_000_000),
    ),
    u("tnt", "Tonne of TNT", "t TNT", "SI", "1945", "exotic", rat(4_184_000_000, 1)),
]);

/* ------------------------------------------------------------------ */
/* Power (base: watt)                                                 */
/* ------------------------------------------------------------------ */

const POWER = category("power", "Power", [
    u("w", "Watt", "W", "SI", "1960", "common", rat(1, 1)),
    u("kw", "Kilowatt", "kW", "SI", "1960", "common", rat(1000, 1)),
    u("mw", "Megawatt", "MW", "SI", "1960", "common", rat(1_000_000, 1)),
    u("gw", "Gigawatt", "GW", "SI", "1960", "common", rat(1_000_000_000, 1)),
    u(
        "hp",
        "Horsepower (mechanical)",
        "hp",
        "Imperial",
        "1800",
        "common",
        rat(7456998715822702, 10_000_000_000_000),
    ),
    u(
        "hp-metric",
        "Horsepower (metric)",
        "PS",
        "German",
        "1800",
        "archaic",
        rat(73549875, 100_000),
    ),
    u("btuh", "BTU per hour", "BTU/h", "British", "1850", "archaic", rat(29307107, 100_000_000)),
    u("cal-s", "Calorie per second", "cal/s", "SI", "1850", "archaic", rat(4184, 1000)),
    u(
        "ftlbf-s",
        "Foot-pound per second",
        "ft·lbf/s",
        "Imperial",
        "1850",
        "exotic",
        rat(13558179483314, 10_000_000_000_000),
    ),
    u("ton-ref", "Ton of refrigeration", "TR", "US", "1900", "exotic", rat(351685284, 100_000)),
]);

/* ------------------------------------------------------------------ */
/* Force (base: newton)                                               */
/* ------------------------------------------------------------------ */

const FORCE = category("force", "Force", [
    u("n", "Newton", "N", "SI", "1948", "common", rat(1, 1)),
    u("kn-f", "Kilonewton", "kN", "SI", "1948", "common", rat(1000, 1)),
    u("mn-f", "Meganewton", "MN", "SI", "1948", "common", rat(1_000_000, 1)),
    u("dyn", "Dyne", "dyn", "SI", "1873", "archaic", rat(1, 100_000)),
    u(
        "lbf",
        "Pound-force",
        "lbf",
        "Imperial",
        "1850",
        "common",
        rat(44482216152605, 10_000_000_000_000),
    ),
    u("kgf", "Kilogram-force", "kgf", "SI", "1900", "archaic", rat(980665, 100_000)),
    u("kip", "Kip", "kip", "US", "1900", "exotic", rat(44482216152605, 10_000_000_000)),
    u("pdl", "Poundal", "pdl", "British", "1877", "exotic", rat(138254954, 1_000_000_000)),
    u("ozf", "Ounce-force", "ozf", "Imperial", "1850", "exotic", rat(278013851, 1_000_000_000)),
]);

/* ------------------------------------------------------------------ */
/* Angle (base: degree)                                               */
/* ------------------------------------------------------------------ */

const ANGLE = category("angle", "Angle", [
    u("deg", "Degree", "°", "SI", "Antiquity", "common", rat(1, 1), ["degrees"]),
    u("rad", "Radian", "rad", "SI", "1714", "common", rat(180000000000, 3141592654), ["radians"]),
    u("grad", "Gradian", "gon", "SI", "1795", "archaic", rat(9, 10), ["grad"]),
    u("arcmin", "Arcminute", "′", "SI", "Antiquity", "common", rat(1, 60), ["minute of arc"]),
    u("arcsec", "Arcsecond", "″", "SI", "Antiquity", "common", rat(1, 3600), ["second of arc"]),
    u("turn", "Turn", "turn", "SI", "Antiquity", "common", rat(360, 1), ["revolution"]),
    u("mil", "Mil (NATO)", "mil", "US", "1900", "exotic", rat(9, 160)),
    u("mrad", "Milliradian", "mrad", "SI", "1900", "archaic", rat(180000000, 3141592654)),
    u("quadrant", "Quadrant", "quadrant", "SI", "Antiquity", "archaic", rat(90, 1)),
    u("sextant", "Sextant", "sextant", "SI", "Antiquity", "exotic", rat(60, 1)),
    u("octant", "Octant", "octant", "SI", "Antiquity", "exotic", rat(45, 1)),
]);

export const UNIT_CATEGORIES: UnitCategory[] = [
    LENGTH,
    MASS,
    AREA,
    VOLUME_LIQUID,
    VOLUME_DRY,
    TEMPERATURE,
    SPEED,
    TIME,
    PRESSURE,
    ENERGY,
    POWER,
    FORCE,
    ANGLE,
];

export const UNIT_SYSTEMS: UnitSystem[] = [
    "SI",
    "Imperial",
    "US",
    "British",
    "Russian",
    "German",
    "French",
    "Chinese",
    "Japanese",
    "Ottoman",
    "Roman",
    "Spanish",
    "Polish",
    "Scandinavian",
    "Indian",
    "Egyptian",
];

interface CategoryIndex {
    byId: Map<string, Unit>;
    bySymbol: Map<string, Unit>;
    byLookup: Map<string, Unit>;
    searchText: Map<string, string>;
}

// Built once per category object: unit tables never change at runtime, so the
// linear scans in findUnit/matchesUnitQuery collapse to map lookups.
const categoryIndexes = new WeakMap<UnitCategory, CategoryIndex>();

function indexOf(category: UnitCategory): CategoryIndex {
    let index = categoryIndexes.get(category);
    if (index) return index;
    const byId = new Map<string, Unit>();
    const bySymbol = new Map<string, Unit>();
    const byLookup = new Map<string, Unit>();
    const searchText = new Map<string, string>();
    for (const unit of category.units) {
        byId.set(unit.id, unit);
        if (!bySymbol.has(unit.symbol)) bySymbol.set(unit.symbol, unit);
        for (const key of [unit.id, unit.symbol, unit.name, ...unit.aliases]) {
            const normalized = key.toLowerCase();
            if (!byLookup.has(normalized)) byLookup.set(normalized, unit);
        }
        searchText.set(
            unit.id,
            [unit.name, unit.symbol, unit.id, ...unit.aliases].join(" ").toLowerCase(),
        );
    }
    index = { byId, bySymbol, byLookup, searchText };
    categoryIndexes.set(category, index);
    return index;
}

export function findUnit(category: UnitCategory, idOrSymbol: string): Unit | undefined {
    const index = indexOf(category);
    return index.byId.get(idOrSymbol) ?? index.bySymbol.get(idOrSymbol);
}

export function toBase(unit: Unit, value: number): number {
    return value * unit.factor + (unit.offset ?? 0);
}

export function fromBase(unit: Unit, value: number): number {
    return (value - (unit.offset ?? 0)) / unit.factor;
}

export function convertValue(
    category: UnitCategory,
    fromId: string,
    toId: string,
    value: number,
): number {
    const from = findUnit(category, fromId);
    const to = findUnit(category, toId);
    if (!from || !to) return value;
    return fromBase(to, toBase(from, value));
}

export interface ConvertedValue {
    unit: Unit;
    value: number;
}

/** Converts one input into every unit of the category (optionally a subset). */
export function convertMany(
    category: UnitCategory,
    fromId: string,
    value: number,
    unitIds?: Iterable<string>,
): ConvertedValue[] {
    const from = findUnit(category, fromId);
    if (!from) return [];
    const base = toBase(from, value);
    const allowed = unitIds ? new Set(unitIds) : null;
    return category.units
        .filter((unit) => !allowed || allowed.has(unit.id))
        .map((unit) => ({ unit, value: fromBase(unit, base) }));
}

export function matchesUnitQuery(unit: Unit, query: string): boolean {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const category = UNIT_CATEGORIES.find((candidate) =>
        candidate.units.some((candidateUnit) => candidateUnit.id === unit.id),
    );
    const text = category ? indexOf(category).searchText.get(unit.id) : undefined;
    const haystack =
        text ?? [unit.name, unit.symbol, unit.id, ...unit.aliases].join(" ").toLowerCase();
    return haystack.includes(q);
}

export interface UnitArithmeticResult {
    value: number;
    category: UnitCategory;
    target: Unit;
    /** One line per input term explaining the conversion that was summed. */
    steps: string[];
}

function findUnitAnywhere(token: string): { category: UnitCategory; unit: Unit } | undefined {
    const normalized = token.trim().toLowerCase();
    const firstMatch = (
        predicate: (unit: Unit) => boolean,
    ): { category: UnitCategory; unit: Unit } | undefined => {
        for (const category of UNIT_CATEGORIES) {
            const unit = category.units.find(predicate);
            if (unit) return { category, unit };
        }
        return undefined;
    };
    // Exact ids win over symbols, and both win over names and aliases: "mil"
    // is the NATO angle unit, not the Scandinavian length unit or thou.
    const byId = firstMatch((unit) => unit.id.toLowerCase() === normalized);
    if (byId) return byId;
    const bySymbol = firstMatch((unit) => unit.symbol.toLowerCase() === normalized);
    if (bySymbol) return bySymbol;
    for (const category of UNIT_CATEGORIES) {
        const unit = indexOf(category).byLookup.get(normalized);
        if (unit) return { category, unit };
    }
    return undefined;
}

/**
 * Evaluates a unit expression such as "5 km + 300 m in miles".
 *
 * Every term is converted into the target unit and summed. All units must
 * belong to one category; mixing them is an error rather than a silent guess.
 */
export function evaluateUnitExpression(expression: string): UnitArithmeticResult {
    const text = expression.trim();
    const split = /^(.*\S)\s+in\s+(\S+)$/i.exec(text);
    if (!split) throw scienceError("science.unit.badExpression");
    const [, body, targetToken] = split as unknown as [string, string, string];

    const target = findUnitAnywhere(targetToken);
    if (!target) throw scienceError("science.unit.unknownUnit", { unit: targetToken });

    // The exponent's sign stays inside its number ("1e-3 km" is one term).
    const tokens = body.match(/[+-]?\s*(?:\d*\.?\d+(?:[eE][-+]?\d+)?)?\s*[^+-]+/g);
    if (!tokens || tokens.length === 0) throw scienceError("science.unit.noQuantity");

    const steps: string[] = [];
    let total = 0;
    let category = target.category;
    for (const raw of tokens) {
        const term = raw.trim();
        const match = /^([+-]?)\s*(\d*\.?\d+(?:[eE][-+]?\d+)?)?\s*(.+)$/.exec(term)!;
        const sign = match[1] === "-" ? -1 : 1;
        const amount = match[2] === undefined ? 1 : Number(match[2]);
        const unitToken = match[3]!.trim();
        if (!Number.isFinite(amount))
            throw scienceError("science.unit.badNumber", { term });

        const found = findUnitAnywhere(unitToken);
        if (!found) throw scienceError("science.unit.unknownUnit", { unit: unitToken });
        if (found.category.id !== target.category.id) {
            throw scienceError("science.unit.mixedCategories", {
                first: found.category.name,
                second: target.category.name,
            });
        }
        category = found.category;
        const converted = convertValue(category, found.unit.id, target.unit.id, amount) * sign;
        total += converted;
        steps.push(
            `${sign < 0 ? "-" : "+"}${amount} ${found.unit.symbol} = ${converted} ${target.unit.symbol}`,
        );
    }
    steps.push(`Total = ${total} ${target.unit.symbol}`);
    return { value: total, category, target: target.unit, steps };
}

export class UnitConverter {
    convert(category: UnitCategory, fromUnit: string, toUnit: string, value: number): number {
        return convertValue(category, fromUnit, toUnit, value);
    }
}
