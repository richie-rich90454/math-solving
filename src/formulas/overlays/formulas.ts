import type { FormulaOverlay, OverlayLocale } from "./types.js";

/**
 * Per-formula prose translations, keyed by formula id. The LaTeX inside
 * `conditions` stays untouched: only the surrounding words are translated.
 *
 * Add a formula here (all locales) to override the English name, description,
 * conditions or variable meanings. Missing fields fall back to English.
 */
export const FORMULA_OVERLAYS: Record<OverlayLocale, Record<string, FormulaOverlay>> = {
    "zh-Hans": {
        "math.algebra.quadratic": {
            name: "二次方程求根公式",
            description: "二次方程的根。",
            conditions: "a \\neq 0；当 b^2 - 4ac \\geq 0 时有实根",
            variables: {
                a: { meaning: "二次项系数" },
                b: { meaning: "一次项系数" },
                c: { meaning: "常数项" },
                x: { meaning: "未知数" },
            },
        },
        "math.geometry.pythagoras": {
            name: "勾股定理",
            description: "直角三角形三边之间的关系。",
            conditions: "欧几里得平面中的直角三角形",
            variables: {
                a: { meaning: "直角边 a" },
                b: { meaning: "直角边 b" },
                c: { meaning: "斜边" },
            },
        },
        "phys.mech.newton2": {
            name: "牛顿第二定律",
            description: "合外力等于质量乘以加速度。",
            conditions: "惯性参考系；质量不变",
            variables: {
                F: { meaning: "合力" },
                m: { meaning: "质量" },
                a: { meaning: "加速度" },
            },
        },
        "chem.thermo.internal-energy-ideal": {
            name: "理想气体内能变化",
            description: "由温度变化求内能变化。",
            conditions: "理想气体；C_v 恒定",
            variables: {
                U: { meaning: "内能" },
                n: { meaning: "物质的量" },
                C: { meaning: "定容摩尔热容" },
                T: { meaning: "温度" },
            },
        },
    },
    "zh-Hant": {
        "math.algebra.quadratic": {
            name: "二次方程求根公式",
            description: "二次方程的根。",
            conditions: "a \\neq 0；當 b^2 - 4ac \\geq 0 時有實根",
            variables: {
                a: { meaning: "二次項係數" },
                b: { meaning: "一次項係數" },
                c: { meaning: "常數項" },
                x: { meaning: "未知數" },
            },
        },
        "math.geometry.pythagoras": {
            name: "勾股定理",
            description: "直角三角形三邊之間的關係。",
            conditions: "歐幾里得平面中的直角三角形",
            variables: {
                a: { meaning: "直角邊 a" },
                b: { meaning: "直角邊 b" },
                c: { meaning: "斜邊" },
            },
        },
        "phys.mech.newton2": {
            name: "牛頓第二定律",
            description: "合外力等於質量乘以加速度。",
            conditions: "慣性參考系；質量不變",
            variables: {
                F: { meaning: "合力" },
                m: { meaning: "質量" },
                a: { meaning: "加速度" },
            },
        },
        "chem.thermo.internal-energy-ideal": {
            name: "理想氣體內能變化",
            description: "由溫度變化求內能變化。",
            conditions: "理想氣體；C_v 恆定",
            variables: {
                U: { meaning: "內能" },
                n: { meaning: "物質的量" },
                C: { meaning: "定容莫耳熱容" },
                T: { meaning: "溫度" },
            },
        },
    },
    de: {
        "math.algebra.quadratic": {
            name: "Quadratische Lösungsformel",
            description: "Nullstellen einer quadratischen Gleichung.",
            conditions: "a \\neq 0; reelle Nullstellen, wenn b^2 - 4ac \\geq 0",
            variables: {
                a: { meaning: "Leitkoeffizient" },
                b: { meaning: "Linearkoeffizient" },
                c: { meaning: "Konstantes Glied" },
                x: { meaning: "Unbekannte" },
            },
        },
        "math.geometry.pythagoras": {
            name: "Satz des Pythagoras",
            description: "Beziehung zwischen den Seiten eines rechtwinkligen Dreiecks.",
            conditions: "Rechtwinkliges Dreieck in einer euklidischen Ebene",
            variables: {
                a: { meaning: "Kathete a" },
                b: { meaning: "Kathete b" },
                c: { meaning: "Hypotenuse" },
            },
        },
        "phys.mech.newton2": {
            name: "Zweites Newtonsches Gesetz",
            description: "Die resultierende Kraft ist gleich Masse mal Beschleunigung.",
            conditions: "Inertialsystem; konstante Masse",
            variables: {
                F: { meaning: "Resultierende Kraft" },
                m: { meaning: "Masse" },
                a: { meaning: "Beschleunigung" },
            },
        },
        "chem.thermo.internal-energy-ideal": {
            name: "Änderung der inneren Energie eines idealen Gases",
            description: "Innere Energie aus der Temperaturänderung.",
            conditions: "Ideales Gas; konstantes C_v",
            variables: {
                U: { meaning: "Innere Energie" },
                n: { meaning: "Stoffmenge" },
                C: { meaning: "Molare Wärmekapazität bei konstantem Volumen" },
                T: { meaning: "Temperatur" },
            },
        },
    },
    fr: {
        "math.algebra.quadratic": {
            name: "Formule quadratique",
            description: "Racines d'une équation du second degré.",
            conditions: "a \\neq 0 ; racines réelles lorsque b^2 - 4ac \\geq 0",
            variables: {
                a: { meaning: "Coefficient dominant" },
                b: { meaning: "Coefficient linéaire" },
                c: { meaning: "Terme constant" },
                x: { meaning: "Inconnue" },
            },
        },
        "math.geometry.pythagoras": {
            name: "Théorème de Pythagore",
            description: "Relation entre les côtés d'un triangle rectangle.",
            conditions: "Triangle rectangle dans un plan euclidien",
            variables: {
                a: { meaning: "Côté de l'angle droit a" },
                b: { meaning: "Côté de l'angle droit b" },
                c: { meaning: "Hypoténuse" },
            },
        },
        "phys.mech.newton2": {
            name: "Deuxième loi de Newton",
            description: "La force résultante est égale à la masse fois l'accélération.",
            conditions: "Référentiel inertiel ; masse constante",
            variables: {
                F: { meaning: "Force résultante" },
                m: { meaning: "Masse" },
                a: { meaning: "Accélération" },
            },
        },
        "chem.thermo.internal-energy-ideal": {
            name: "Variation de l'énergie interne d'un gaz parfait",
            description: "Énergie interne due à une variation de température.",
            conditions: "Gaz parfait ; C_v constant",
            variables: {
                U: { meaning: "Énergie interne" },
                n: { meaning: "Quantité de matière" },
                C: { meaning: "Capacité thermique molaire à volume constant" },
                T: { meaning: "Température" },
            },
        },
    },
    es: {
        "math.algebra.quadratic": {
            name: "Fórmula cuadrática",
            description: "Raíces de una ecuación cuadrática.",
            conditions: "a \\neq 0; raíces reales cuando b^2 - 4ac \\geq 0",
            variables: {
                a: { meaning: "Coeficiente principal" },
                b: { meaning: "Coeficiente lineal" },
                c: { meaning: "Término independiente" },
                x: { meaning: "Incógnita" },
            },
        },
        "math.geometry.pythagoras": {
            name: "Teorema de Pitágoras",
            description: "Relación entre los lados de un triángulo rectángulo.",
            conditions: "Triángulo rectángulo en un plano euclídeo",
            variables: {
                a: { meaning: "Cateto a" },
                b: { meaning: "Cateto b" },
                c: { meaning: "Hipotenusa" },
            },
        },
        "phys.mech.newton2": {
            name: "Segunda ley de Newton",
            description: "La fuerza neta es igual a la masa por la aceleración.",
            conditions: "Sistema inercial; masa constante",
            variables: {
                F: { meaning: "Fuerza neta" },
                m: { meaning: "Masa" },
                a: { meaning: "Aceleración" },
            },
        },
        "chem.thermo.internal-energy-ideal": {
            name: "Cambio de energía interna de un gas ideal",
            description: "Energía interna a partir del cambio de temperatura.",
            conditions: "Gas ideal; C_v constante",
            variables: {
                U: { meaning: "Energía interna" },
                n: { meaning: "Cantidad de sustancia" },
                C: { meaning: "Capacidad calorífica molar a volumen constante" },
                T: { meaning: "Temperatura" },
            },
        },
    },
};
