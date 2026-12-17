import type { FormulaOverlay, OverlayLocale } from "../types.js";

const locale: OverlayLocale = "es";

const formulas: Record<string, FormulaOverlay> = {
    "chem.stoich.avogadro": {
        name: "Cantidad de sustancia",
        description: "Cantidad de sustancia a partir de un número de partículas.",
        conditions: "N_A es la constante de Avogadro, 6.022×10²³ mol⁻¹",
        variables: {
            n: { meaning: "Cantidad de sustancia" },
            N: { meaning: "Número de partículas" },
        },
    },
    "chem.stoich.molar-mass": {
        name: "Cantidad de sustancia a partir de la masa",
        description: "Cantidad de sustancia a partir de la masa y la masa molar.",
        conditions: "Sustancia pura",
        variables: {
            n: { meaning: "Cantidad de sustancia" },
            m: { meaning: "Masa" },
            M: { meaning: "Masa molar" },
        },
    },
    "chem.stoich.molarity": {
        name: "Molaridad",
        description: "Concentración en moles por volumen.",
        conditions: "Volumen de la disolución",
        variables: {
            c: { meaning: "Concentración" },
            n: { meaning: "Cantidad de sustancia" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.stoich.dilution": {
        name: "Dilución",
        description: "Conserva el soluto al diluir una disolución.",
        conditions: "Misma cantidad de soluto antes y después",
        variables: {
            c: { meaning: "Concentración" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.stoich.mass-percent": {
        name: "Porcentaje en masa",
        description: "Composición en masa.",
        conditions: "Disolución homogénea",
        variables: {
            w: { meaning: "Fracción másica" },
            m: { meaning: "Masa" },
        },
    },
    "chem.stoich.percent-yield": {
        name: "Rendimiento porcentual",
        description: "Rendimiento de una reacción.",
        conditions: "Masa teórica a partir del reactivo limitante",
        variables: {
            Y: { meaning: "Rendimiento porcentual" },
            m: { meaning: "Masa" },
        },
    },
    "chem.stoich.mole-fraction": {
        name: "Fracción molar",
        description: "Proporción de un componente en una mezcla.",
        conditions: "La suma de las fracciones molares es 1",
        variables: {
            x: { meaning: "Fracción molar" },
            n: { meaning: "Cantidad de sustancia" },
            i: { meaning: "Índice de componente" },
        },
    },
    "chem.stoich.molarity-mass": {
        name: "Molaridad a partir de la masa",
        description: "Concentración a partir de la masa disuelta.",
        conditions: "Volumen de la disolución",
        variables: {
            c: { meaning: "Concentración" },
            m: { meaning: "Masa" },
            M: { meaning: "Masa molar" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.gas.boyle-temperature": {
        name: "Temperatura de Boyle",
        description: "Temperatura a la que un gas real se comporta como ideal.",
        conditions: "Gas de van der Waals; el factor de compresibilidad tiende a 1",
        variables: {
            T: { meaning: "Temperatura de Boyle" },
            a: { meaning: "Parámetro de atracción" },
            R: { meaning: "Constante de los gases" },
            b: { meaning: "Covolumen molar" },
        },
    },
    "chem.gas.joule-thomson": {
        name: "Coeficiente de Joule-Thomson",
        description: "Variación de temperatura en una expansión isoentálpica.",
        conditions: "Estrangulamiento isoentálpico",
        variables: {
            μ: { meaning: "Coeficiente de Joule-Thomson" },
            T: { meaning: "Temperatura" },
            P: { meaning: "Presión" },
            H: { meaning: "Entalpía" },
        },
    },
    "chem.gas.knudsen-number": {
        name: "Número de Knudsen",
        description: "Recorrido libre medio relativo a una longitud característica.",
        conditions: "Dinámica de gases enrarecidos",
        variables: {
            Kn: { meaning: "Número de Knudsen" },
            λ: { meaning: "Recorrido libre medio" },
            L: { meaning: "Longitud característica" },
        },
    },
    "chem.gas.collision-frequency": {
        name: "Frecuencia de colisión",
        description: "Colisiones por molécula y por unidad de tiempo.",
        conditions: "Gas de esferas duras",
        variables: {
            z: { meaning: "Frecuencia de colisión" },
            d: { meaning: "Diámetro de colisión" },
            v: { meaning: "Velocidad media" },
            N: { meaning: "Número de moléculas" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.gas.mass-to-mole-fraction": {
        name: "Fracción molar a partir de la fracción másica",
        description: "Convierte fracciones másicas en fracciones molares.",
        conditions: "Mezcla de composición conocida",
        variables: {
            x: { meaning: "Fracción molar" },
            w: { meaning: "Fracción másica" },
            M: { meaning: "Masa molar" },
            i: { meaning: "Índice de componente" },
        },
    },
    "chem.gas.dalton": {
        name: "Ley de Dalton de las presiones parciales",
        description: "Presión total de una mezcla sin reacción.",
        conditions: "Mezcla de gases ideales",
        variables: {
            P: { meaning: "Presión parcial" },
            i: { meaning: "Índice de componente" },
        },
    },
    "chem.gas.graham": {
        name: "Ley de Graham de la difusión",
        description: "Cociente de las velocidades de efusión de dos gases.",
        conditions: "Misma temperatura y presión",
        variables: {
            r: { meaning: "Velocidad de efusión" },
            M: { meaning: "Masa molar" },
        },
    },
    "chem.gas.molar-volume": {
        name: "Volumen molar",
        description: "Volumen ocupado por mol.",
        conditions: "Gas ideal en condiciones dadas",
        variables: {
            V: { meaning: "Volumen" },
            n: { meaning: "Cantidad de sustancia" },
        },
    },
    "chem.thermo.trouton": {
        name: "Regla de Trouton",
        description: "La entropía de vaporización es aproximadamente constante.",
        conditions: "Muchos líquidos no asociados",
        variables: {
            H: { meaning: "Entalpía de vaporización" },
            T: { meaning: "Punto de ebullición normal" },
        },
    },
    "chem.thermo.enthalpy": {
        name: "Entalpía de reacción",
        description: "Variación de entalpía de una reacción.",
        conditions: "Presión constante",
        variables: {
            H: { meaning: "Entalpía" },
        },
    },
    "chem.thermo.hess": {
        name: "Ley de Hess",
        description: "La entalpía es independiente del camino.",
        conditions: "Entalpías estándar de formación",
        variables: {
            H: { meaning: "Entalpía" },
        },
    },
    "chem.thermo.bond-energy": {
        name: "Entalpía a partir de las energías de enlace",
        description: "Variación de entalpía estimada a partir de los enlaces.",
        conditions: "Energías de enlace medias; fase gaseosa",
        variables: {
            H: { meaning: "Entalpía" },
            D: { meaning: "Energía de disociación de enlace" },
        },
    },
    "chem.thermo.gibbs": {
        name: "Energía libre de Gibbs",
        description: "Espontaneidad a T y P constantes.",
        conditions: "Temperatura y presión constantes",
        variables: {
            G: { meaning: "Energía libre de Gibbs" },
            H: { meaning: "Entalpía" },
            T: { meaning: "Temperatura" },
            S: { meaning: "Entropía" },
        },
    },
    "chem.thermo.gibbs-k": {
        name: "Energía de Gibbs y equilibrio",
        description: "Relaciona la energía libre con la constante de equilibrio.",
        conditions: "Energía libre estándar",
        variables: {
            G: { meaning: "Energía libre de Gibbs" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
            K: { meaning: "Constante de equilibrio" },
        },
    },
    "chem.thermo.gibbs-emf": {
        name: "Energía de Gibbs y fuerza electromotriz",
        description: "Energía libre de una celda electroquímica.",
        conditions: "Celda reversible",
        variables: {
            G: { meaning: "Energía libre de Gibbs" },
            n: { meaning: "Electrones transferidos" },
            F: { meaning: "Constante de Faraday" },
            E: { meaning: "Potencial de celda" },
        },
    },
    "chem.thermo.calorimetry": {
        name: "Calorimetría",
        description: "Calor a partir de la capacidad calorífica de un calorímetro.",
        conditions: "Capacidad calorífica constante",
        variables: {
            q: { meaning: "Calor" },
            C: { meaning: "Capacidad calorífica" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.thermo.entropy": {
        name: "Variación de entropía",
        description: "Entropía para un proceso reversible.",
        conditions: "Reversible; T en kelvin",
        variables: {
            S: { meaning: "Entropía" },
            q: { meaning: "Calor" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.eq.constant": {
        name: "Constante de equilibrio",
        description: "Cociente de actividades de productos y reactivos.",
        conditions: "Para aA + bB ⇌ cC + dD en equilibrio",
        variables: {
            K: { meaning: "Constante de equilibrio" },
            A: { meaning: "Reactivo A" },
            B: { meaning: "Reactivo B" },
            C: { meaning: "Producto C" },
            D: { meaning: "Producto D" },
            a: { meaning: "Coeficiente estequiométrico" },
            b: { meaning: "Coeficiente estequiométrico" },
            c: { meaning: "Coeficiente estequiométrico" },
            d: { meaning: "Coeficiente estequiométrico" },
        },
    },
    "chem.eq.kp-kc": {
        name: "Kp y Kc",
        description: "Relaciona las constantes en presiones y en concentraciones.",
        conditions: "Comportamiento de gas ideal",
        variables: {
            K: { meaning: "Constante de equilibrio" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
            n: { meaning: "Variación del número de moles de gas" },
        },
    },
    "chem.eq.ph": {
        name: "pH",
        description: "Logaritmo negativo de la actividad de los iones hidrógeno.",
        conditions: "Disolución acuosa a 25 °C",
        variables: {
            H: { meaning: "Concentración de iones hidrógeno" },
        },
    },
    "chem.eq.poh": {
        name: "pOH",
        description: "Logaritmo negativo de la actividad de los iones hidróxido.",
        conditions: "Disolución acuosa a 25 °C",
        variables: {
            O: { meaning: "Concentración de hidróxido" },
            H: { meaning: "Átomo de hidrógeno en OH" },
        },
    },
    "chem.eq.ka": {
        name: "Constante de disociación ácida",
        description: "Fuerza de un ácido débil.",
        conditions: "Disolución acuosa diluida",
        variables: {
            K: { meaning: "Constante de acidez" },
            H: { meaning: "Concentración de iones hidrógeno" },
            A: { meaning: "Concentración de la base conjugada" },
        },
    },
    "chem.eq.kb": {
        name: "Constante de disociación básica",
        description: "Fuerza de una base débil.",
        conditions: "Disolución acuosa diluida",
        variables: {
            K: { meaning: "Constante de basicidad" },
            B: { meaning: "Concentración de la base" },
            H: { meaning: "Hidrógeno en BH⁺" },
            O: { meaning: "Concentración de hidróxido" },
        },
    },
    "chem.eq.henderson": {
        name: "Henderson-Hasselbalch",
        description: "pH de una disolución tampón.",
        conditions: "Ácido débil y su base conjugada",
        variables: {
            H: { meaning: "Actividad de los iones hidrógeno" },
            K: { meaning: "Constante de acidez" },
            A: { meaning: "Concentración de la base conjugada" },
        },
    },
    "chem.eq.kw": {
        name: "Autoionización del agua",
        description: "Producto iónico del agua.",
        conditions: "Agua pura; K_w = 10⁻¹⁴ a 25 °C",
        variables: {
            K: { meaning: "Constante del producto iónico" },
            H: { meaning: "Concentración de iones hidrógeno" },
            O: { meaning: "Concentración de hidróxido" },
        },
    },
    "chem.eq.ksp": {
        name: "Producto de solubilidad",
        description: "Equilibrio de una sal poco soluble.",
        conditions: "Disolución saturada de A_aB_b",
        variables: {
            K: { meaning: "Producto de solubilidad" },
            A: { meaning: "Concentración de cationes" },
            B: { meaning: "Concentración de aniones" },
            a: { meaning: "Coeficiente estequiométrico" },
            b: { meaning: "Coeficiente estequiométrico" },
        },
    },
    "chem.sol.molality": {
        name: "Molalidad",
        description: "Moles de soluto por kilogramo de disolvente.",
        conditions: "Masa de disolvente en kilogramos",
        variables: {
            m: { meaning: "Molalidad" },
            n: { meaning: "Cantidad de sustancia" },
        },
    },
    "chem.sol.raoult": {
        name: "Ley de Raoult",
        description: "Presión de vapor de una disolución.",
        conditions: "Disolución ideal; P° es la presión de vapor del componente puro",
        variables: {
            P: { meaning: "Presión parcial" },
            x: { meaning: "Fracción molar" },
        },
    },
    "chem.sol.osmotic": {
        name: "Presión osmótica",
        description: "Presión a través de una membrana semipermeable.",
        conditions: "Disolución diluida; T en kelvin",
        variables: {
            π: { meaning: "Presión osmótica" },
            M: { meaning: "Molaridad" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.sol.freezing": {
        name: "Descenso del punto de congelación",
        description: "Descenso del punto de congelación.",
        conditions: "Disolución ideal diluida",
        variables: {
            T: { meaning: "Variación de temperatura" },
            K: { meaning: "Constante crioscópica" },
            m: { meaning: "Molalidad" },
        },
    },
    "chem.sol.boiling": {
        name: "Elevación del punto de ebullición",
        description: "Elevación del punto de ebullición.",
        conditions: "Disolución ideal diluida",
        variables: {
            T: { meaning: "Variación de temperatura" },
            K: { meaning: "Constante ebulloscópica" },
            m: { meaning: "Molalidad" },
        },
    },
    "chem.sol.ppm": {
        name: "Partes por millón",
        description: "Concentración traza en masa.",
        conditions: "Relación de masas; disolución diluida",
        variables: {
            m: { meaning: "Masa" },
        },
    },
    "chem.kin.rate-law": {
        name: "Ley de velocidad",
        description: "Velocidad de reacción a partir de las concentraciones.",
        conditions: "Órdenes elementales o empíricos",
        variables: {
            r: { meaning: "Velocidad" },
            k: { meaning: "Constante de velocidad" },
            A: { meaning: "Concentración del reactivo A" },
            B: { meaning: "Concentración del reactivo B" },
            m: { meaning: "Orden respecto a A" },
            n: { meaning: "Orden respecto a B" },
        },
    },
    "chem.kin.half-first": {
        name: "Semivida (primer orden)",
        description: "Semivida de una reacción de primer orden.",
        conditions: "Cinética de primer orden",
        variables: {
            t: { meaning: "Semivida" },
            k: { meaning: "Constante de velocidad" },
        },
    },
    "chem.kin.half-zero": {
        name: "Semivida (orden cero)",
        description: "Semivida de una reacción de orden cero.",
        conditions: "Cinética de orden cero",
        variables: {
            t: { meaning: "Semivida" },
            A: { meaning: "Concentración inicial" },
            k: { meaning: "Constante de velocidad" },
        },
    },
    "chem.kin.half-second": {
        name: "Semivida (segundo orden)",
        description: "Semivida de una reacción de segundo orden.",
        conditions: "Cinética de segundo orden",
        variables: {
            t: { meaning: "Semivida" },
            k: { meaning: "Constante de velocidad" },
            A: { meaning: "Concentración inicial" },
        },
    },
    "chem.kin.arrhenius": {
        name: "Ecuación de Arrhenius",
        description: "Dependencia de la constante de velocidad con la temperatura.",
        conditions: "T en kelvin",
        variables: {
            k: { meaning: "Constante de velocidad" },
            A: { meaning: "Factor preexponencial" },
            E: { meaning: "Energía de activación" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.kin.integrated-first": {
        name: "Ley integrada de primer orden",
        description: "Concentración frente al tiempo para orden uno.",
        conditions: "Cinética de primer orden",
        variables: {
            A: { meaning: "Concentración" },
            k: { meaning: "Constante de velocidad" },
            t: { meaning: "Tiempo" },
        },
    },
    "chem.electro.nernst": {
        name: "Ecuación de Nernst",
        description: "Potencial de celda fuera de las condiciones estándar.",
        conditions: "Celda electroquímica reversible",
        variables: {
            E: { meaning: "Potencial de celda" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
            n: { meaning: "Electrones transferidos" },
            F: { meaning: "Constante de Faraday" },
            Q: { meaning: "Cociente de reacción" },
        },
    },
    "chem.electro.faraday-mass": {
        name: "Ley de Faraday de la electrólisis",
        description: "Masa depositada por una carga eléctrica.",
        conditions: "Electrólisis cuantitativa",
        variables: {
            m: { meaning: "Masa" },
            Q: { meaning: "Carga" },
            M: { meaning: "Masa molar" },
            n: { meaning: "Electrones por ion" },
            F: { meaning: "Constante de Faraday" },
        },
    },
    "chem.stoich.ppb": {
        name: "Partes por mil millones",
        description: "Fracción másica traza expresada en partes por mil millones.",
        conditions: "Disolución homogénea diluida",
        variables: {
            m: { meaning: "Masa" },
        },
    },
    "chem.stoich.mass-concentration": {
        name: "Concentración másica",
        description: "Masa de soluto por unidad de volumen de disolución.",
        conditions: "Disolución homogénea",
        variables: {
            c: { meaning: "Concentración másica" },
            m: { meaning: "Masa" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.stoich.volume-percent": {
        name: "Porcentaje en volumen",
        description: "Composición en volumen.",
        conditions: "Mezcla líquida o gaseosa",
        variables: {
            φ: { meaning: "Fracción volumétrica" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.stoich.normality": {
        name: "Normalidad",
        description: "Equivalentes de soluto por unidad de volumen.",
        conditions: "Concentración equivalente",
        variables: {
            N: { meaning: "Normalidad" },
            n: { meaning: "Número de equivalentes" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.stoich.equivalents": {
        name: "Número de equivalentes",
        description: "Equivalentes a partir de la masa y la masa equivalente.",
        conditions: "Análisis volumétrico",
        variables: {
            n: { meaning: "Número de equivalentes" },
            m: { meaning: "Masa" },
            E: { meaning: "Masa equivalente" },
        },
    },
    "chem.stoich.solute-mass": {
        name: "Masa de soluto",
        description: "Masa de soluto a partir de la fracción másica.",
        conditions: "Disolución homogénea",
        variables: {
            m: { meaning: "Masa" },
            w: { meaning: "Fracción másica" },
        },
    },
    "chem.stoich.mixing": {
        name: "Mezcla de dos disoluciones",
        description: "Concentración tras mezclar dos disoluciones del mismo soluto.",
        conditions: "Sin reacción entre solutos; volúmenes aditivos",
        variables: {
            c: { meaning: "Concentración" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.stoich.titration": {
        name: "Relación de valoración",
        description: "Relaciona el volumen de valorante añadido con la cantidad de analito.",
        conditions: "Reacción completa en el punto de equivalencia",
        variables: {
            n: { meaning: "Moles de analito o valorante" },
            c: { meaning: "Concentración" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.stoich.molarity-from-percent": {
        name: "Molaridad a partir del porcentaje en masa",
        description: "Molaridad a partir de la densidad y la fracción másica.",
        conditions: "Densidad y composición de la disolución conocidas",
        variables: {
            c: { meaning: "Molaridad" },
            ρ: { meaning: "Densidad" },
            w: { meaning: "Fracción másica" },
            M: { meaning: "Masa molar" },
        },
    },
    "chem.stoich.mole-fraction-molality": {
        name: "Fracción molar a partir de la molalidad",
        description: "Fracción molar del soluto dada la molalidad.",
        conditions: "Disolución binaria",
        variables: {
            x: { meaning: "Fracción molar del soluto" },
            m: { meaning: "Molalidad" },
            M: { meaning: "Masa molar del disolvente" },
        },
    },
    "chem.stoich.molality-from-fraction": {
        name: "Molalidad a partir de la fracción molar",
        description: "Molalidad a partir de la fracción molar del soluto.",
        conditions: "Disolución binaria",
        variables: {
            m: { meaning: "Molalidad" },
            x: { meaning: "Fracción molar" },
            M: { meaning: "Masa molar del disolvente" },
        },
    },
    "chem.stoich.molarity-from-molality": {
        name: "Molaridad a partir de la molalidad",
        description: "Convierte la molalidad en molaridad usando la densidad de la disolución.",
        conditions: "Densidad de la disolución conocida",
        variables: {
            c: { meaning: "Molaridad" },
            ρ: { meaning: "Densidad de la disolución" },
            m: { meaning: "Molalidad" },
            M: { meaning: "Masa molar del soluto" },
        },
    },
    "chem.stoich.henry": {
        name: "Ley de Henry",
        description: "Solubilidad del gas proporcional a su fracción molar.",
        conditions: "Disolución diluida; presión baja",
        variables: {
            p: { meaning: "Presión parcial del soluto" },
            K: { meaning: "Constante de Henry" },
            x: { meaning: "Fracción molar en el líquido" },
        },
    },
    "chem.stoich.partial-volume": {
        name: "Ley de Amagat",
        description: "Volumen parcial de un componente en una mezcla de gases.",
        conditions: "Mezcla de gases ideales",
        variables: {
            V: { meaning: "Volumen parcial" },
            x: { meaning: "Fracción molar" },
            i: { meaning: "Índice de componente" },
        },
    },
    "chem.stoich.gas-density-molar": {
        name: "Densidad de un gas a partir de la masa molar",
        description: "Densidad a partir de la masa molar y el volumen molar.",
        conditions: "Gas cualquiera con volumen molar conocido",
        variables: {
            ρ: { meaning: "Densidad" },
            M: { meaning: "Masa molar" },
            V: { meaning: "Volumen molar" },
        },
    },
    "chem.stoich.gas-density-ideal": {
        name: "Densidad de un gas ideal",
        description: "Densidad de un gas ideal a partir de la presión y la temperatura.",
        conditions: "Comportamiento de gas ideal",
        variables: {
            ρ: { meaning: "Densidad" },
            P: { meaning: "Presión" },
            M: { meaning: "Masa molar" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.stoich.solvent-mass": {
        name: "Masa del disolvente",
        description: "Masa de disolvente por diferencia.",
        conditions: "Disolución binaria",
        variables: {
            m: { meaning: "Masa" },
        },
    },
    "chem.stoich.solution-density": {
        name: "Densidad de una disolución",
        description: "Masa de disolución por unidad de volumen.",
        conditions: "Disolución homogénea",
        variables: {
            ρ: { meaning: "Densidad" },
            m: { meaning: "Masa de la disolución" },
            V: { meaning: "Volumen de disolución" },
        },
    },
    "chem.stoich.osmolarity": {
        name: "Osmolaridad",
        description: "Concentración de partículas osmóticamente activas.",
        conditions: "Disolución diluida; disociación completa supuesta",
        variables: {
            "c_{osm}": { meaning: "Osmolaridad" },
            i: { meaning: "Factor de van't Hoff" },
            c: { meaning: "Molaridad" },
        },
    },
    "chem.gas.vdw-second-virial": {
        name: "Segundo coeficiente del virial (van der Waals)",
        description: "Corrección de baja presión a partir de los parámetros de van der Waals.",
        conditions: "Gas de van der Waals",
        variables: {
            B: { meaning: "Segundo coeficiente del virial" },
            b: { meaning: "Covolumen molar" },
            a: { meaning: "Parámetro de atracción" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.gas.critical-constants": {
        name: "Relación entre las constantes críticas",
        description: "Relaciona las tres constantes críticas.",
        conditions: "En el punto crítico",
        variables: {
            P: { meaning: "Presión crítica" },
            V: { meaning: "Volumen molar crítico" },
            Z: { meaning: "Factor de compresibilidad crítico" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura crítica" },
        },
    },
    "chem.gas.critical-pressure": {
        name: "Presión crítica (van der Waals)",
        description: "Presión crítica a partir de los parámetros de van der Waals.",
        conditions: "Gas de van der Waals",
        variables: {
            P: { meaning: "Presión crítica" },
            a: { meaning: "Parámetro de atracción" },
            b: { meaning: "Covolumen molar" },
        },
    },
    "chem.gas.critical-volume": {
        name: "Volumen molar crítico (van der Waals)",
        description: "Volumen molar crítico a partir del covolumen.",
        conditions: "Gas de van der Waals",
        variables: {
            V: { meaning: "Volumen molar crítico" },
            b: { meaning: "Covolumen molar" },
        },
    },
    "chem.gas.critical-temperature": {
        name: "Temperatura crítica (van der Waals)",
        description: "Temperatura crítica a partir de los parámetros de van der Waals.",
        conditions: "Gas de van der Waals",
        variables: {
            T: { meaning: "Temperatura crítica" },
            a: { meaning: "Parámetro de atracción" },
            R: { meaning: "Constante de los gases" },
            b: { meaning: "Covolumen molar" },
        },
    },
    "chem.gas.critical-z": {
        name: "Factor de compresibilidad crítico (van der Waals)",
        description: "Factor de compresibilidad crítico universal del gas de van der Waals.",
        conditions: "Gas de van der Waals",
        variables: {
            Z: { meaning: "Factor de compresibilidad crítico" },
        },
    },
    "chem.gas.reduced-equation": {
        name: "Ecuación de estado reducida",
        description: "Ecuación de van der Waals en variables reducidas.",
        conditions: "Estados correspondientes; r denota la división por el valor crítico",
        variables: {
            P: { meaning: "Presión reducida" },
            V: { meaning: "Volumen reducido" },
            T: { meaning: "Temperatura reducida" },
        },
    },
    "chem.gas.virial": {
        name: "Ecuación de estado del virial",
        description: "Factor de compresibilidad desarrollado en potencias del volumen molar.",
        conditions: "Presión moderada; truncado tras el tercer coeficiente del virial",
        variables: {
            Z: { meaning: "Factor de compresibilidad" },
            B: { meaning: "Segundo coeficiente del virial" },
            C: { meaning: "Tercer coeficiente del virial" },
            V: { meaning: "Volumen molar" },
        },
    },
    "chem.gas.thermal-wavelength": {
        name: "Longitud de onda de De Broglie térmica",
        description: "Escala de longitud cuántica de una molécula a temperatura T.",
        conditions: "Gas ideal no relativista",
        variables: {
            λ: { meaning: "Longitud de onda térmica" },
            h: { meaning: "Constante de Planck" },
            m: { meaning: "Masa molecular" },
            k: { meaning: "Constante de Boltzmann" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.gas.most-probable-speed": {
        name: "Velocidad más probable",
        description: "Máximo de la distribución de velocidades.",
        conditions: "Distribución de Maxwell-Boltzmann",
        variables: {
            v: { meaning: "Velocidad más probable" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
            M: { meaning: "Masa molar" },
        },
    },
    "chem.gas.maxwell-boltzmann": {
        name: "Distribución de Maxwell-Boltzmann",
        description: "Densidad de probabilidad de la velocidad molecular.",
        conditions: "Gas ideal en equilibrio térmico",
        variables: {
            f: { meaning: "Densidad de probabilidad" },
            v: { meaning: "Velocidad" },
            M: { meaning: "Masa molar" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.gas.mean-free-path": {
        name: "Recorrido libre medio",
        description: "Distancia media entre colisiones moleculares.",
        conditions: "Gas de esferas duras",
        variables: {
            λ: { meaning: "Recorrido libre medio" },
            k: { meaning: "Constante de Boltzmann" },
            T: { meaning: "Temperatura" },
            d: { meaning: "Diámetro de colisión" },
            P: { meaning: "Presión" },
        },
    },
    "chem.gas.knudsen-effusion": {
        name: "Velocidad de efusión de Knudsen",
        description: "Velocidad de efusión de partículas por un pequeño orificio.",
        conditions: "Orificio pequeño frente al recorrido libre medio",
        variables: {
            N: { meaning: "Número de partículas efundidas" },
            t: { meaning: "Tiempo" },
            P: { meaning: "Presión" },
            A: { meaning: "Área del orificio" },
            m: { meaning: "Masa molecular" },
            k: { meaning: "Constante de Boltzmann" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.gas.barometric": {
        name: "Fórmula barométrica",
        description: "Variación de la presión con la altitud.",
        conditions: "Atmósfera isoterma; gas ideal",
        variables: {
            P: { meaning: "Presión a la altura h" },
            P_0: { meaning: "Presión al nivel del mar" },
            M: { meaning: "Masa molar del aire" },
            g: { meaning: "Aceleración gravitatoria" },
            h: { meaning: "Altitud" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.gas.adiabatic-process": {
        name: "Proceso adiabático",
        description: "Expansión adiabática reversible de un gas ideal.",
        conditions: "Reversible; sin intercambio de calor",
        variables: {
            P: { meaning: "Presión" },
            V: { meaning: "Volumen" },
            γ: { meaning: "Relación de capacidades caloríficas" },
        },
    },
    "chem.thermo.entropy-isobaric": {
        name: "Variación de entropía a presión constante",
        description: "Variación de entropía al calentar a presión constante.",
        conditions: "C_p constante; sin cambio de fase",
        variables: {
            S: { meaning: "Entropía" },
            n: { meaning: "Cantidad de sustancia" },
            C: { meaning: "Capacidad calorífica molar a presión constante" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.gas.adiabatic-work": {
        name: "Trabajo adiabático",
        description: "Trabajo realizado en un proceso adiabático reversible.",
        conditions: "Gas ideal; camino adiabático reversible",
        variables: {
            W: { meaning: "Trabajo" },
            n: { meaning: "Cantidad de sustancia" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
            γ: { meaning: "Relación de capacidades caloríficas" },
        },
    },
    "chem.gas.mixture-molar-mass": {
        name: "Masa molar de una mezcla",
        description:
            "Media de las masas molares de los componentes ponderada por las fracciones molares.",
        conditions: "Mezcla de gases",
        variables: {
            M: { meaning: "Masa molar" },
            x: { meaning: "Fracción molar" },
            i: { meaning: "Índice de componente" },
        },
    },
    "chem.gas.partial-pressure": {
        name: "Presión parcial",
        description: "Presión parcial de un componente a partir de su fracción molar.",
        conditions: "Mezcla de gases ideales",
        variables: {
            P: { meaning: "Presión parcial" },
            x: { meaning: "Fracción molar" },
            i: { meaning: "Índice de componente" },
        },
    },
    "chem.gas.mean-kinetic-energy": {
        name: "Energía cinética de traslación media",
        description: "Energía cinética media por molécula.",
        conditions: "Gas ideal; tres grados de libertad de traslación",
        variables: {
            E: { meaning: "Energía cinética media" },
            k: { meaning: "Constante de Boltzmann" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.gas.wet-gas": {
        name: "Presión de un gas recogido sobre agua",
        description: "Corrige la presión medida por el vapor de agua.",
        conditions: "Gas saturado de vapor de agua",
        variables: {
            P: { meaning: "Presión" },
        },
    },
    "chem.thermo.first-law": {
        name: "Primer principio (forma química)",
        description: "Variación de la energía interna por calor y trabajo.",
        conditions: "Sistema cerrado; convenio de signos con el trabajo realizado sobre el sistema",
        variables: {
            U: { meaning: "Energía interna" },
            q: { meaning: "Calor" },
            w: { meaning: "Trabajo" },
        },
    },
    "chem.thermo.enthalpy-change": {
        name: "Variación de entalpía con los moles de gas",
        description: "Relaciona la entalpía de reacción con la energía interna.",
        conditions: "Temperatura y presión constantes",
        variables: {
            H: { meaning: "Entalpía" },
            U: { meaning: "Energía interna" },
            n: { meaning: "Variación del número de moles de gas" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.thermo.pv-work": {
        name: "Trabajo presión-volumen",
        description: "Trabajo de expansión contra una presión externa constante.",
        conditions: "Proceso irreversible a presión externa constante",
        variables: {
            w: { meaning: "Trabajo" },
            P: { meaning: "Presión externa" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.thermo.reversible-work": {
        name: "Trabajo reversible",
        description: "Trabajo en un cambio de volumen reversible.",
        conditions: "Camino reversible",
        variables: {
            w: { meaning: "Trabajo" },
            P: { meaning: "Presión" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.thermo.kirchhoff": {
        name: "Ley de Kirchhoff",
        description: "Dependencia de la entalpía de reacción con la temperatura.",
        conditions: "Sin cambio de fase entre T₁ y T₂",
        variables: {
            H: { meaning: "Entalpía" },
            T: { meaning: "Temperatura" },
            C: { meaning: "Variación de la capacidad calorífica" },
        },
    },
    "chem.thermo.phase-entropy": {
        name: "Entropía de un cambio de fase",
        description: "Variación de entropía en una transición reversible.",
        conditions: "Transición de fase en equilibrio",
        variables: {
            S: { meaning: "Entropía" },
            H: { meaning: "Entalpía" },
            T: { meaning: "Temperatura de transición" },
        },
    },
    "chem.thermo.entropy-gas": {
        name: "Variación de entropía en la expansión de un gas ideal",
        description: "Variación de entropía para una expansión isoterma.",
        conditions: "Gas ideal; isotermo",
        variables: {
            S: { meaning: "Entropía" },
            n: { meaning: "Cantidad de sustancia" },
            R: { meaning: "Constante de los gases" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.thermo.entropy-mixing": {
        name: "Entropía de mezcla",
        description: "Entropía ganada al mezclar componentes ideales.",
        conditions: "Mezcla ideal",
        variables: {
            S: { meaning: "Entropía" },
            n: { meaning: "Cantidad total de sustancia" },
            R: { meaning: "Constante de los gases" },
            x: { meaning: "Fracción molar" },
            i: { meaning: "Índice de componente" },
        },
    },
    "chem.thermo.chemical-potential": {
        name: "Potencial químico",
        description: "Energía de Gibbs molar parcial del componente i.",
        conditions: "T, P y cantidades de los demás componentes constantes",
        variables: {
            μ: { meaning: "Potencial químico" },
            G: { meaning: "Energía libre de Gibbs" },
            n: { meaning: "Cantidad de sustancia" },
            T: { meaning: "Temperatura" },
            P: { meaning: "Presión" },
        },
    },
    "chem.thermo.gibbs-helmholtz": {
        name: "Ecuación de Gibbs-Helmholtz",
        description: "Dependencia de la energía de Gibbs con la temperatura.",
        conditions: "Presión constante",
        variables: {
            G: { meaning: "Energía libre de Gibbs" },
            T: { meaning: "Temperatura" },
            H: { meaning: "Entalpía" },
            P: { meaning: "Presión" },
        },
    },
    "chem.thermo.maxwell-relation": {
        name: "Relación de Maxwell",
        description: "Identidad de derivadas cruzadas a partir de la energía de Helmholtz.",
        conditions: "Sistema cerrado, simple y compresible",
        variables: {
            S: { meaning: "Entropía" },
            V: { meaning: "Volumen" },
            T: { meaning: "Temperatura" },
            P: { meaning: "Presión" },
        },
    },
    "chem.thermo.clausius-clapeyron": {
        name: "Ecuación de Clausius-Clapeyron",
        description: "Presión de vapor frente a la temperatura.",
        conditions: "Entalpía de vaporización constante; vapor ideal",
        variables: {
            P: { meaning: "Presión de vapor" },
            H: { meaning: "Entalpía de vaporización" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.thermo.vant-hoff": {
        name: "Ecuación de van't Hoff",
        description: "Dependencia de la constante de equilibrio con la temperatura.",
        conditions: "Entalpía estándar supuesta constante",
        variables: {
            K: { meaning: "Constante de equilibrio" },
            T: { meaning: "Temperatura" },
            H: { meaning: "Entalpía estándar de reacción" },
            R: { meaning: "Constante de los gases" },
        },
    },
    "chem.thermo.gibbs-nonstandard": {
        name: "Energía de Gibbs a composición arbitraria",
        description: "Energía de Gibbs de reacción fuera de las condiciones estándar.",
        conditions: "Temperatura y presión constantes",
        variables: {
            G: { meaning: "Energía de Gibbs de reacción" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
            Q: { meaning: "Cociente de reacción" },
        },
    },
    "chem.thermo.entropy-reaction": {
        name: "Entropía estándar de reacción",
        description: "Variación de entropía a partir de las entropías molares estándar.",
        conditions: "Condiciones estándar; entropías tabuladas",
        variables: {
            S: { meaning: "Entropía molar estándar" },
        },
    },
    "chem.thermo.mayer": {
        name: "Relación de Mayer",
        description: "Diferencia de las capacidades caloríficas molares de un gas ideal.",
        conditions: "Gas ideal",
        variables: {
            C: { meaning: "Capacidad calorífica" },
            n: { meaning: "Cantidad de sustancia" },
            R: { meaning: "Constante de los gases" },
        },
    },
    "chem.thermo.internal-energy-ideal": {
        name: "Variación de la energía interna de un gas ideal",
        description: "Energía interna a partir de la variación de temperatura.",
        conditions: "Gas ideal; C_v constante",
        variables: {
            U: { meaning: "Energía interna" },
            n: { meaning: "Cantidad de sustancia" },
            C: { meaning: "Capacidad calorífica molar a volumen constante" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.thermo.enthalpy-ideal": {
        name: "Variación de entalpía de un gas ideal",
        description: "Entalpía a partir de la variación de temperatura.",
        conditions: "Gas ideal; C_p constante",
        variables: {
            H: { meaning: "Entalpía" },
            n: { meaning: "Cantidad de sustancia" },
            C: { meaning: "Capacidad calorífica molar a presión constante" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.thermo.adiabatic-tv": {
        name: "Relación adiabática temperatura-volumen",
        description: "Variación de temperatura en un proceso adiabático reversible.",
        conditions: "Gas ideal; adiabático reversible",
        variables: {
            T: { meaning: "Temperatura" },
            V: { meaning: "Volumen" },
            γ: { meaning: "Relación de capacidades caloríficas" },
        },
    },
    "chem.thermo.universe-entropy": {
        name: "Entropía del universo",
        description: "Segundo principio expresado como cambio total de entropía.",
        conditions: "Un proceso espontáneo tiene entropía total positiva",
        variables: {
            S: { meaning: "Entropía" },
        },
    },
    "chem.thermo.fuel-cell-efficiency": {
        name: "Rendimiento de una pila de combustible",
        description: "Trabajo eléctrico máximo por calor de combustión.",
        conditions: "Conversión electroquímica reversible",
        variables: {
            η: { meaning: "Rendimiento" },
            G: { meaning: "Energía de Gibbs de reacción" },
            H: { meaning: "Entalpía de reacción" },
        },
    },
    "chem.thermo.cop": {
        name: "Coeficiente de rendimiento",
        description: "Frío producido por unidad de trabajo de un refrigerador.",
        conditions: "Refrigerador o bomba de calor reversible",
        variables: {
            Q: { meaning: "Calor extraído del foco frío" },
            W: { meaning: "Trabajo aportado" },
        },
    },
    "chem.thermo.born-haber": {
        name: "Ciclo de Born-Haber",
        description: "Entalpía de formación descompuesta en etapas iónicas.",
        conditions:
            "Formación de un sólido iónico; todos los términos por mol de unidades formulares",
        variables: {
            H: { meaning: "Entalpía" },
            I: { meaning: "Energía de ionización" },
            D: { meaning: "Energía de disociación de enlace" },
            E: { meaning: "Afinidad electrónica" },
            U: { meaning: "Energía reticular" },
        },
    },
    "chem.thermo.lattice-born-lande": {
        name: "Ecuación de Born-Landé",
        description: "Energía reticular de un cristal iónico.",
        conditions: "Modelo electrostático; exponente de repulsión n",
        variables: {
            U: { meaning: "Energía reticular" },
            N: { meaning: "Constante de Avogadro" },
            M: { meaning: "Constante de Madelung" },
            z: { meaning: "Número de carga" },
            e: { meaning: "Carga elemental" },
            ε: { meaning: "Permitividad del vacío" },
            r: { meaning: "Distancia interiónica" },
            n: { meaning: "Exponente de Born" },
        },
    },
    "chem.thermo.dulong-petit": {
        name: "Ley de Dulong-Petit",
        description: "Capacidad calorífica molar de un sólido a alta temperatura.",
        conditions: "Límite clásico; temperatura alta",
        variables: {
            C: { meaning: "Capacidad calorífica molar a volumen constante" },
            R: { meaning: "Constante de los gases" },
        },
    },
    "chem.thermo.debye-heat-capacity": {
        name: "Capacidad calorífica de Debye",
        description: "Capacidad calorífica de un sólido a baja temperatura.",
        conditions: "T mucho menor que la temperatura de Debye",
        variables: {
            C: { meaning: "Capacidad calorífica" },
            n: { meaning: "Cantidad de sustancia" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
            Θ: { meaning: "Temperatura de Debye" },
        },
    },
    "chem.kin.integrated-zero": {
        name: "Ley integrada de orden cero",
        description: "Concentración frente al tiempo para orden cero.",
        conditions: "Cinética de orden cero",
        variables: {
            A: { meaning: "Concentración" },
            k: { meaning: "Constante de velocidad" },
            t: { meaning: "Tiempo" },
        },
    },
    "chem.kin.integrated-second": {
        name: "Ley integrada de segundo orden",
        description: "Concentración frente al tiempo para orden dos.",
        conditions: "Orden dos respecto a un único reactivo",
        variables: {
            A: { meaning: "Concentración" },
            k: { meaning: "Constante de velocidad" },
            t: { meaning: "Tiempo" },
        },
    },
    "chem.kin.arrhenius-two-point": {
        name: "Ecuación de Arrhenius (dos puntos)",
        description: "Constantes de velocidad a dos temperaturas.",
        conditions: "Energía de activación constante",
        variables: {
            k: { meaning: "Constante de velocidad" },
            E: { meaning: "Energía de activación" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
        },
    },
    "chem.kin.rate-stoichiometric": {
        name: "Velocidad de reacción a partir de la concentración",
        description: "Velocidad definida por el consumo de un reactivo.",
        conditions: "Volumen de reacción cerrado",
        variables: {
            r: { meaning: "Velocidad de reacción" },
            a: { meaning: "Coeficiente estequiométrico" },
            A: { meaning: "Concentración del reactivo" },
            t: { meaning: "Tiempo" },
        },
    },
    "chem.kin.steady-state": {
        name: "Intermedio en estado estacionario",
        description: "Concentración de un intermedio reactivo.",
        conditions: "Aproximación del estado estacionario para I",
        variables: {
            I: { meaning: "Concentración del intermedio" },
            k: { meaning: "Constante de velocidad" },
            S: { meaning: "Concentración del sustrato" },
        },
    },
    "chem.kin.michaelis-menten": {
        name: "Ecuación de Michaelis-Menten",
        description: "Velocidad de una reacción enzimática.",
        conditions: "Sustrato único; equilibrio rápido",
        variables: {
            v: { meaning: "Velocidad de reacción" },
            V: { meaning: "Velocidad máxima" },
            S: { meaning: "Concentración del sustrato" },
            K: { meaning: "Constante de Michaelis" },
        },
    },
    "chem.kin.lineweaver-burk": {
        name: "Representación de Lineweaver-Burk",
        description: "Forma recíproca de Michaelis-Menten.",
        conditions: "Cinética enzimática de sustrato único",
        variables: {
            v: { meaning: "Velocidad de reacción" },
            K: { meaning: "Constante de Michaelis" },
            V: { meaning: "Velocidad máxima" },
            S: { meaning: "Concentración del sustrato" },
        },
    },
    "chem.kin.relaxation-time": {
        name: "Tiempo de relajación",
        description: "Relajación de un equilibrio rápido.",
        conditions: "Pequeña perturbación del equilibrio",
        variables: {
            τ: { meaning: "Tiempo de relajación" },
            k: { meaning: "Constante de velocidad directa o inversa" },
        },
    },
    "chem.kin.eyring": {
        name: "Ecuación de Eyring",
        description: "Constante de velocidad según la teoría del estado de transición.",
        conditions: "Teoría del estado de transición; coeficiente de transmisión igual a 1",
        variables: {
            k: { meaning: "Constante de velocidad" },
            T: { meaning: "Temperatura" },
            h: { meaning: "Constante de Planck" },
            G: { meaning: "Energía de activación de Gibbs" },
            R: { meaning: "Constante de los gases" },
        },
    },
    "chem.kin.eyring-hs": {
        name: "Parámetros de activación de Eyring",
        description: "Constante de velocidad a partir de la entalpía y la entropía de activación.",
        conditions: "Teoría del estado de transición",
        variables: {
            k: { meaning: "Constante de velocidad" },
            T: { meaning: "Temperatura" },
            h: { meaning: "Constante de Planck" },
            S: { meaning: "Entropía de activación" },
            R: { meaning: "Constante de los gases" },
            H: { meaning: "Entalpía de activación" },
        },
    },
    "chem.kin.smoluchowski": {
        name: "Constante de velocidad controlada por difusión",
        description: "Límite superior impuesto por la difusión.",
        conditions: "Reacción rápida; reactivos esféricos",
        variables: {
            k: { meaning: "Constante de velocidad controlada por difusión" },
            R: { meaning: "Distancia de reacción" },
            D: { meaning: "Coeficiente de difusión" },
            N: { meaning: "Constante de Avogadro" },
        },
    },
    "chem.kin.stokes-einstein": {
        name: "Relación de Stokes-Einstein",
        description: "Coeficiente de difusión de una partícula esférica.",
        conditions: "Suspensión diluida; condición de no deslizamiento",
        variables: {
            D: { meaning: "Coeficiente de difusión" },
            T: { meaning: "Temperatura" },
            η: { meaning: "Viscosidad dinámica" },
            r: { meaning: "Radio de la partícula" },
        },
    },
    "chem.kin.conversion": {
        name: "Conversión fraccionaria",
        description: "Fracción de reactivo consumido.",
        conditions: "Reactivo único",
        variables: {
            X: { meaning: "Conversión" },
            A: { meaning: "Concentración" },
        },
    },
    "chem.kin.mean-lifetime": {
        name: "Vida media (primer orden)",
        description: "Vida media de una especie que se desintegra.",
        conditions: "Decaimiento de primer orden",
        variables: {
            τ: { meaning: "Vida media" },
            k: { meaning: "Constante de velocidad" },
        },
    },
    "chem.kin.equilibrium-rate": {
        name: "Equilibrio a partir de las constantes de velocidad",
        description: "Constante de equilibrio a partir de las velocidades directa e inversa.",
        conditions: "Reacciones elementales opuestas",
        variables: {
            K: { meaning: "Constante de equilibrio" },
            k: { meaning: "Constante de velocidad directa o inversa" },
        },
    },
    "chem.kin.appearance": {
        name: "Velocidad de formación de un producto",
        description:
            "Velocidad de formación de un producto a partir de su cambio de concentración.",
        conditions: "Volumen de reacción cerrado",
        variables: {
            r: { meaning: "Velocidad de formación" },
            b: { meaning: "Coeficiente estequiométrico" },
            B: { meaning: "Concentración del producto" },
            t: { meaning: "Tiempo" },
        },
    },
    "chem.eq.conjugate": {
        name: "Relación ácido-base conjugada",
        description: "Las constantes del ácido y de su base conjugada están relacionadas.",
        conditions: "Disolución acuosa; par conjugado",
        variables: {
            K: { meaning: "Constante de equilibrio" },
        },
    },
    "chem.eq.pka": {
        name: "pKa",
        description: "Logaritmo negativo de la constante de acidez.",
        conditions: "Disolución acuosa diluida",
        variables: {
            K: { meaning: "Constante de acidez" },
        },
    },
    "chem.eq.ph-poh": {
        name: "pH y pOH",
        description: "La suma de pH y pOH es pKw.",
        conditions: "Disolución acuosa a cualquier temperatura",
        variables: {
            pH: { meaning: "Valor de pH" },
            pOH: { meaning: "Valor de pOH" },
            K: { meaning: "Producto iónico del agua" },
        },
    },
    "chem.eq.weak-acid-ph": {
        name: "pH de un ácido débil",
        description: "pH aproximado de un ácido débil monoprótico.",
        conditions: "Ka mucho menor que c; autoionización del agua despreciada",
        variables: {
            pH: { meaning: "Valor de pH" },
            K: { meaning: "Constante de acidez" },
            c: { meaning: "Concentración analítica" },
        },
    },
    "chem.eq.weak-base-poh": {
        name: "pOH de una base débil",
        description: "pOH aproximado de una base débil.",
        conditions: "Kb mucho menor que c",
        variables: {
            pOH: { meaning: "Valor de pOH" },
            K: { meaning: "Constante de basicidad" },
            c: { meaning: "Concentración analítica" },
        },
    },
    "chem.eq.ostwald-dilution": {
        name: "Ley de dilución de Ostwald",
        description: "Constante de acidez a partir del grado de disociación.",
        conditions: "Electrolito débil",
        variables: {
            K: { meaning: "Constante de acidez" },
            α: { meaning: "Grado de disociación" },
            c: { meaning: "Concentración analítica" },
        },
    },
    "chem.eq.degree-dissociation": {
        name: "Grado de disociación",
        description: "Fracción disociada de un ácido débil.",
        conditions: "Ácido débil; α pequeño",
        variables: {
            α: { meaning: "Grado de disociación" },
            K: { meaning: "Constante de acidez" },
            c: { meaning: "Concentración analítica" },
        },
    },
    "chem.eq.percent-ionization": {
        name: "Porcentaje de ionización",
        description: "Fracción ionizada en porcentaje.",
        conditions: "Ácido monoprótico",
        variables: {
            α: { meaning: "Porcentaje de ionización" },
            H: { meaning: "Concentración de iones hidrógeno" },
            c: { meaning: "Concentración inicial" },
        },
    },
    "chem.eq.amphiprotic": {
        name: "pH de una especie anfiprótica",
        description: "pHi de una sal anfiprótica.",
        conditions: "Concentraciones grandes frente a Ka",
        variables: {
            pH: { meaning: "Valor de pH" },
            K: { meaning: "Constantes ácidas escalonadas" },
        },
    },
    "chem.eq.salt-weak-acid": {
        name: "pH de una sal de ácido débil",
        description: "Hidrólisis de la base conjugada.",
        conditions: "Disolución acuosa a 25 °C",
        variables: {
            pH: { meaning: "Valor de pH" },
            K: { meaning: "Constante de acidez del ácido conjugado" },
            c: { meaning: "Concentración de la sal" },
        },
    },
    "chem.eq.hydrolysis": {
        name: "Grado de hidrólisis",
        description: "Fracción hidrolizada de una sal.",
        conditions: "Sal de ácido débil y base fuerte",
        variables: {
            h: { meaning: "Grado de hidrólisis" },
            K: { meaning: "Constante de equilibrio" },
            c: { meaning: "Concentración de la sal" },
        },
    },
    "chem.eq.molar-solubility": {
        name: "Solubilidad molar de una sal AB2",
        description: "Solubilidad a partir del producto de solubilidad.",
        conditions: "Disolución saturada de AB₂",
        variables: {
            s: { meaning: "Solubilidad molar" },
            K: { meaning: "Producto de solubilidad" },
        },
    },
    "chem.eq.ionic-strength": {
        name: "Fuerza iónica",
        description: "Medida del campo eléctrico en disolución.",
        conditions: "Disolución de electrolito",
        variables: {
            I: { meaning: "Fuerza iónica" },
            c: { meaning: "Concentración" },
            z: { meaning: "Número de carga" },
            i: { meaning: "Índice del ion" },
        },
    },
    "chem.eq.debye-huckel": {
        name: "Ley límite de Debye-Hückel",
        description: "Coeficiente de actividad medio a baja concentración.",
        conditions: "Electrolito muy diluido; 25 °C",
        variables: {
            γ: { meaning: "Coeficiente de actividad medio" },
            A: { meaning: "Constante de Debye-Hückel" },
            z: { meaning: "Número de carga" },
            I: { meaning: "Fuerza iónica" },
        },
    },
    "chem.eq.activity": {
        name: "Actividad",
        description: "Concentración efectiva de una especie.",
        conditions: "Disolución real",
        variables: {
            a: { meaning: "Actividad" },
            γ: { meaning: "Coeficiente de actividad" },
            c: { meaning: "Concentración" },
        },
    },
    "chem.eq.mean-activity": {
        name: "Actividad iónica media",
        description: "Actividad media de un electrolito.",
        conditions: "Electrolito fuerte",
        variables: {
            a: { meaning: "Actividad media" },
            γ: { meaning: "Coeficiente de actividad medio" },
            m: { meaning: "Molalidad media" },
        },
    },
    "chem.eq.kp-expression": {
        name: "Kp a partir de las presiones parciales",
        description: "Constante de equilibrio en forma de presiones.",
        conditions: "Para aA + bB ⇌ cC + dD en equilibrio",
        variables: {
            K: { meaning: "Constante de equilibrio" },
            P: { meaning: "Presión parcial" },
            A: { meaning: "Reactivo A" },
            B: { meaning: "Reactivo B" },
            C: { meaning: "Producto C" },
            D: { meaning: "Producto D" },
            a: { meaning: "Coeficiente estequiométrico" },
            b: { meaning: "Coeficiente estequiométrico" },
            c: { meaning: "Coeficiente estequiométrico" },
            d: { meaning: "Coeficiente estequiométrico" },
        },
    },
    "chem.eq.buffer-capacity": {
        name: "Capacidad tamponadora",
        description: "Resistencia de un tampón al cambio de pH.",
        conditions: "Zona tampón",
        variables: {
            β: { meaning: "Capacidad tamponadora" },
            n: { meaning: "Cantidad de ácido fuerte o base fuerte añadida" },
            pH: { meaning: "Valor de pH" },
        },
    },
    "chem.electro.cell-potential": {
        name: "Potencial estándar de celda",
        description:
            "Fuerza electromotriz de la celda a partir de los potenciales de electrodo estándar.",
        conditions: "Condiciones estándar; celda galvánica",
        variables: {
            E: { meaning: "Potencial estándar de electrodo" },
        },
    },
    "chem.electro.emf-k": {
        name: "Fuerza electromotriz estándar y constante de equilibrio",
        description: "Relaciona el potencial de celda con la constante de equilibrio.",
        conditions: "Celda reversible en equilibrio",
        variables: {
            E: { meaning: "Potencial estándar de celda" },
            R: { meaning: "Constante de los gases" },
            T: { meaning: "Temperatura" },
            n: { meaning: "Electrones transferidos" },
            F: { meaning: "Constante de Faraday" },
            K: { meaning: "Constante de equilibrio" },
        },
    },
    "chem.electro.nernst-25": {
        name: "Ecuación de Nernst a 25 °C",
        description: "Forma práctica de la ecuación de Nernst.",
        conditions: "25 °C; celda reversible",
        variables: {
            E: { meaning: "Potencial de celda" },
            n: { meaning: "Electrones transferidos" },
            Q: { meaning: "Cociente de reacción" },
        },
    },
    "chem.electro.charge-current": {
        name: "Carga a partir de la corriente",
        description: "Carga eléctrica transferida a corriente constante.",
        conditions: "Corriente constante",
        variables: {
            Q: { meaning: "Carga" },
            I: { meaning: "Corriente eléctrica" },
            t: { meaning: "Tiempo" },
        },
    },
    "chem.electro.charge-moles": {
        name: "Carga y electrones",
        description: "Carga transportada por mol de electrones.",
        conditions: "Electrólisis cuantitativa",
        variables: {
            Q: { meaning: "Carga" },
            n: { meaning: "Cantidad de electrones" },
            F: { meaning: "Constante de Faraday" },
        },
    },
    "chem.electro.electrolysis-time": {
        name: "Tiempo de electrólisis",
        description: "Tiempo para transferir una carga dada a corriente constante.",
        conditions: "Corriente constante; rendimiento farádico del 100 %",
        variables: {
            t: { meaning: "Tiempo" },
            n: { meaning: "Cantidad de electrones" },
            F: { meaning: "Constante de Faraday" },
            I: { meaning: "Corriente eléctrica" },
        },
    },
    "chem.electro.electric-work": {
        name: "Trabajo eléctrico",
        description: "Trabajo realizado por una celda electroquímica.",
        conditions: "Celda reversible",
        variables: {
            W: { meaning: "Trabajo eléctrico" },
            n: { meaning: "Electrones transferidos" },
            F: { meaning: "Constante de Faraday" },
            E: { meaning: "Potencial de celda" },
        },
    },
    "chem.electro.ionic-conductivity": {
        name: "Conductividad a partir de las movilidades iónicas",
        description: "Contribución sumada de todos los iones.",
        conditions: "Electrolito diluido; disociación completa",
        variables: {
            κ: { meaning: "Conductividad" },
            z: { meaning: "Número de carga" },
            u: { meaning: "Movilidad iónica" },
            F: { meaning: "Constante de Faraday" },
            c: { meaning: "Concentración" },
            i: { meaning: "Índice del ion" },
        },
    },
    "chem.electro.conductivity": {
        name: "Conductividad",
        description: "Conductancia normalizada por la geometría de la celda.",
        conditions: "Campo uniforme; electrolito totalmente disociado",
        variables: {
            κ: { meaning: "Conductividad" },
            G: { meaning: "Conductancia" },
            l: { meaning: "Distancia entre electrodos" },
            A: { meaning: "Área del electrodo" },
        },
    },
    "chem.electro.molar-conductivity": {
        name: "Conductividad molar",
        description: "Conductividad por unidad de concentración.",
        conditions: "Disolución de electrolito",
        variables: {
            Λ: { meaning: "Conductividad molar" },
            κ: { meaning: "Conductividad" },
            c: { meaning: "Concentración" },
        },
    },
    "chem.electro.degree-dissociation-conductivity": {
        name: "Grado de disociación a partir de la conductividad",
        description: "Fracción disociada de un electrolito débil.",
        conditions: "Electrolito débil; conductividad límite conocida",
        variables: {
            α: { meaning: "Grado de disociación" },
            Λ: { meaning: "Conductividad molar" },
        },
    },
    "chem.electro.kohlrausch": {
        name: "Ley de Kohlrausch",
        description: "Conductividad molar límite a partir de los valores iónicos.",
        conditions: "Dilución infinita",
        variables: {
            Λ: { meaning: "Conductividad molar límite" },
            ν: { meaning: "Número de iones por unidad formula" },
            λ: { meaning: "Conductividad iónica límite" },
        },
    },
    "chem.electro.transport-number": {
        name: "Número de transporte",
        description: "Fracción de corriente transportada por el catión.",
        conditions: "Electrolito binario",
        variables: {
            t: { meaning: "Número de transporte" },
            λ: { meaning: "Conductividad iónica" },
        },
    },
    "chem.electro.ionic-mobility": {
        name: "Movilidad iónica",
        description: "Velocidad de deriva por unidad de campo eléctrico.",
        conditions: "Régimen lineal; disolución diluida",
        variables: {
            u: { meaning: "Movilidad iónica" },
            v: { meaning: "Velocidad de deriva" },
            E: { meaning: "Intensidad del campo eléctrico" },
        },
    },
    "chem.electro.power": {
        name: "Potencia eléctrica",
        description: "Potencia suministrada por una celda.",
        conditions: "Corriente y potencial constantes",
        variables: {
            P: { meaning: "Potencia" },
            I: { meaning: "Corriente eléctrica" },
            E: { meaning: "Potencial de celda" },
        },
    },
    "chem.electro.equivalent": {
        name: "Equivalente electroquímico",
        description: "Masa depositada por unidad de carga.",
        conditions: "Electrólisis cuantitativa",
        variables: {
            k: { meaning: "Equivalente electroquímico" },
            M: { meaning: "Masa molar" },
            n: { meaning: "Electrones por ion" },
            F: { meaning: "Constante de Faraday" },
        },
    },
    "chem.electro.faraday-efficiency": {
        name: "Rendimiento farádico",
        description: "Fracción de la carga que produce el producto deseado.",
        conditions: "Posibles reacciones de electrodo competitivas",
        variables: {
            η: { meaning: "Rendimiento farádico" },
            m: { meaning: "Masa" },
        },
    },
    "chem.quant.planck-einstein": {
        name: "Relación de Planck-Einstein",
        description: "Energía del fotón a partir de la frecuencia.",
        conditions: "Fotón único",
        variables: {
            E: { meaning: "Energía" },
            h: { meaning: "Constante de Planck" },
            ν: { meaning: "Frecuencia" },
        },
    },
    "chem.spec.molar-refraction": {
        name: "Refracción molar",
        description: "Refracción molar de Lorentz-Lorenz.",
        conditions: "Medio isótropo; línea D del sodio",
        variables: {
            R: { meaning: "Refracción molar" },
            n: { meaning: "Índice de refracción" },
            M: { meaning: "Masa molar" },
            ρ: { meaning: "Densidad" },
        },
    },
    "chem.quant.hellmann-feynman": {
        name: "Teorema de Hellmann-Feynman",
        description: "Derivada de la energía respecto a un parámetro.",
        conditions: "Autofunción normalizada exacta",
        variables: {
            E: { meaning: "Energía" },
            λ: { meaning: "Parámetro de perturbación" },
            ψ: { meaning: "Función de onda" },
            H: { meaning: "Hamiltoniano" },
        },
    },
    "chem.quant.heisenberg": {
        name: "Principio de incertidumbre de Heisenberg",
        description: "Cota inferior para la dispersión posición-momento.",
        conditions: "Estado cuántico cualquiera",
        variables: {
            x: { meaning: "Posición" },
            p: { meaning: "Momento lineal" },
        },
    },
    "chem.quant.hydrogen-degeneracy": {
        name: "Degeneración de los niveles del hidrógeno",
        description: "Número de orbitales en la capa n, incluido el espín.",
        conditions: "Átomo hidrogenoide; sin campo externo",
        variables: {
            g: { meaning: "Degeneración" },
            n: { meaning: "Número cuántico principal" },
        },
    },
    "chem.quant.harmonic-oscillator": {
        name: "Oscilador armónico",
        description: "Niveles de energía vibracional.",
        conditions: "Potencial parabólico",
        variables: {
            E: { meaning: "Energía" },
            n: { meaning: "Número cuántico vibracional" },
            ω: { meaning: "Frecuencia angular" },
        },
    },
    "chem.quant.rydberg": {
        name: "Fórmula de Rydberg",
        description: "Longitudes de onda de emisión del hidrógeno.",
        conditions: "Átomo hidrogenoide; n₂ > n₁",
        variables: {
            λ: { meaning: "Longitud de onda" },
            R: { meaning: "Constante de Rydberg" },
            n: { meaning: "Número cuántico principal" },
        },
    },
    "chem.quant.bohr-radius": {
        name: "Radio de Bohr",
        description: "Radio electrónico más probable en el hidrógeno.",
        conditions: "Átomo de hidrógeno; no relativista",
        variables: {
            a: { meaning: "Radio de Bohr" },
            ε: { meaning: "Permitividad del vacío" },
            m: { meaning: "Masa del electrón" },
            e: { meaning: "Carga elemental" },
        },
    },
    "chem.quant.rotational-levels": {
        name: "Niveles del rotor rígido",
        description: "Niveles de energía rotacional de una molécula diatómica.",
        conditions: "Rotor rígido",
        variables: {
            E: { meaning: "Energía" },
            I: { meaning: "Momento de inercia" },
            J: { meaning: "Número cuántico rotacional" },
        },
    },
    "chem.quant.angular-momentum": {
        name: "Momento angular orbital",
        description: "Cuadrado del módulo del momento angular orbital.",
        conditions: "Potencial central",
        variables: {
            L: { meaning: "Momento angular" },
            l: { meaning: "Número cuántico de momento angular" },
        },
    },
    "chem.quant.angular-z": {
        name: "Componente z del momento angular",
        description: "Proyección del momento angular sobre z.",
        conditions: "Potencial central; proyección cuantizada",
        variables: {
            L: { meaning: "Momento angular" },
            m: { meaning: "Número cuántico magnético" },
        },
    },
    "chem.quant.kinetic-operator": {
        name: "Operador de energía cinética",
        description: "Operador cuántico de la energía cinética.",
        conditions: "Representación de posición",
        variables: {
            T: { meaning: "Operador de energía cinética" },
            m: { meaning: "Masa de la partícula" },
        },
    },
    "chem.quant.ehrenfest": {
        name: "Teorema de Ehrenfest",
        description: "Evolución de un valor esperado.",
        conditions: "Observable sin dependencia explícita del tiempo",
        variables: {
            A: { meaning: "Observable" },
            t: { meaning: "Tiempo" },
            H: { meaning: "Hamiltoniano" },
        },
    },
    "chem.quant.expectation": {
        name: "Valor esperado",
        description: "Resultado medio de la medida del observable A.",
        conditions: "Estado normalizado",
        variables: {
            A: { meaning: "Observable" },
            ψ: { meaning: "Función de onda normalizada" },
        },
    },
    "chem.quant.normalization": {
        name: "Normalización de la función de onda",
        description: "La probabilidad total es uno.",
        conditions: "Estado ligado",
        variables: {
            ψ: { meaning: "Función de onda" },
            τ: { meaning: "Elemento de volumen" },
        },
    },
    "chem.quant.lcao": {
        name: "Orbital molecular LCAO",
        description: "Orbital molecular a partir de orbitales atómicos.",
        conditions: "Dos funciones de base",
        variables: {
            ψ: { meaning: "Orbital molecular" },
            c: { meaning: "Coeficiente" },
            φ: { meaning: "Orbital atómico" },
        },
    },
    "chem.quant.variational": {
        name: "Principio variacional",
        description: "La energía de prueba acota el estado fundamental por arriba.",
        conditions: "Función de prueba normalizada cualquiera",
        variables: {
            E: { meaning: "Energía" },
        },
    },
    "chem.quant.slater-determinant": {
        name: "Determinante de Slater",
        description: "Función de onda antisimétrica de muchos electrones.",
        conditions: "Fermiones; espín-orbitales ortonormales",
        variables: {
            Ψ: { meaning: "Función de onda de muchos electrones" },
            N: { meaning: "Número de electrones" },
            χ: { meaning: "Espín-orbital" },
            x: { meaning: "Coordenadas electrónicas" },
        },
    },
    "chem.quant.tunneling": {
        name: "Probabilidad de efecto túnel",
        description: "Transmisión a través de una barrera rectangular.",
        conditions: "Aproximación WKB; barrera gruesa",
        variables: {
            T: { meaning: "Probabilidad de transmisión" },
            κ: { meaning: "Constante de decaimiento en la barrera" },
            L: { meaning: "Anchura de la barrera" },
        },
    },
    "chem.quant.photoelectric": {
        name: "Efecto fotoeléctrico",
        description: "Energía cinética de un electrón expulsado.",
        conditions: "Fotón único; superficie metálica",
        variables: {
            E: { meaning: "Energía cinética máxima" },
            h: { meaning: "Constante de Planck" },
            ν: { meaning: "Frecuencia del fotón" },
            Φ: { meaning: "Trabajo de extracción" },
        },
    },
    "chem.quant.einstein-a-coefficient": {
        name: "Coeficiente A de Einstein",
        description: "Emisión espontánea a partir del coeficiente de emisión estimulada.",
        conditions: "Campo de radiación isótropo",
        variables: {
            A: { meaning: "Coeficiente de emisión espontánea" },
            h: { meaning: "Constante de Planck" },
            ν: { meaning: "Frecuencia de transición" },
            c: { meaning: "Velocidad de la luz" },
            B: { meaning: "Coeficiente de emisión estimulada" },
        },
    },
    "chem.spec.beer-lambert": {
        name: "Ley de Beer-Lambert",
        description: "Absorbancia proporcional a la concentración y al camino óptico.",
        conditions: "Disolución diluida; luz monocromática",
        variables: {
            A: { meaning: "Absorbancia" },
            ε: { meaning: "Absortividad molar" },
            c: { meaning: "Concentración" },
            l: { meaning: "Camino óptico" },
        },
    },
    "chem.spec.transmittance": {
        name: "Transmitancia",
        description: "Fracción de luz transmitida.",
        conditions: "Régimen de Beer-Lambert",
        variables: {
            T: { meaning: "Transmitancia" },
            A: { meaning: "Absorbancia" },
        },
    },
    "chem.spec.absorbance": {
        name: "Absorbancia a partir de la intensidad",
        description: "Absorbancia a partir de las intensidades incidente y transmitida.",
        conditions: "Dispersión despreciable",
        variables: {
            A: { meaning: "Absorbancia" },
            I: { meaning: "Intensidad transmitida" },
            I_0: { meaning: "Intensidad incidente" },
        },
    },
    "chem.spec.wavenumber": {
        name: "Número de onda",
        description: "Inverso de la longitud de onda.",
        conditions: "Radiación cualquiera",
        variables: {
            ν: { meaning: "Número de onda" },
            λ: { meaning: "Longitud de onda" },
        },
    },
    "chem.spec.frequency-wavelength": {
        name: "Frecuencia y longitud de onda",
        description: "Frecuencia de la radiación electromagnética.",
        conditions: "Vacío o aire",
        variables: {
            ν: { meaning: "Frecuencia" },
            c: { meaning: "Velocidad de la luz" },
            λ: { meaning: "Longitud de onda" },
        },
    },
    "chem.spec.energy-wavenumber": {
        name: "Energía a partir del número de onda",
        description: "Energía del fotón expresada mediante el número de onda.",
        conditions: "Fotón único",
        variables: {
            E: { meaning: "Energía" },
            h: { meaning: "Constante de Planck" },
            c: { meaning: "Velocidad de la luz" },
            ν: { meaning: "Número de onda" },
        },
    },
    "chem.spec.rotational-constant": {
        name: "Constante rotacional",
        description: "Constante rotacional de una molécula diatómica.",
        conditions: "Rotor rígido",
        variables: {
            B: { meaning: "Constante rotacional" },
            h: { meaning: "Constante de Planck" },
            I: { meaning: "Momento de inercia" },
            c: { meaning: "Velocidad de la luz" },
        },
    },
    "chem.spec.rotational-spacing": {
        name: "Espaciado de las líneas rotacionales",
        description: "Espaciado de las líneas rotacionales de microondas.",
        conditions: "Rotor rígido; región de microondas",
        variables: {
            ν: { meaning: "Número de onda" },
            B: { meaning: "Constante rotacional" },
        },
    },
    "chem.spec.vibrational-frequency": {
        name: "Frecuencia vibracional",
        description: "Vibración fundamental de una molécula diatómica.",
        conditions: "Oscilador armónico",
        variables: {
            ν: { meaning: "Número de onda vibracional" },
            c: { meaning: "Velocidad de la luz" },
            k: { meaning: "Constante de fuerza" },
            μ: { meaning: "Masa reducida" },
        },
    },
    "chem.quant.translational-partition": {
        name: "Función de partición de traslación",
        description: "Estados de traslación de una partícula en el volumen V.",
        conditions: "Gas ideal; límite de alta temperatura",
        variables: {
            q: { meaning: "Función de partición" },
            m: { meaning: "Masa de la partícula" },
            k: { meaning: "Constante de Boltzmann" },
            T: { meaning: "Temperatura" },
            h: { meaning: "Constante de Planck" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.spec.nmr-shift": {
        name: "Desplazamiento químico RMN",
        description: "Desplazamiento químico en partes por millón.",
        conditions: "Compuesto de referencia como el TMS",
        variables: {
            δ: { meaning: "Desplazamiento químico" },
            ν: { meaning: "Frecuencia de resonancia" },
        },
    },
    "chem.spec.larmor": {
        name: "Frecuencia de Larmor",
        description: "Frecuencia de precesión en un campo magnético.",
        conditions: "Núcleo aislado",
        variables: {
            ν: { meaning: "Frecuencia de Larmor" },
            γ: { meaning: "Relación giromagnética" },
            B: { meaning: "Densidad de flujo magnético" },
        },
    },
    "chem.spec.nmr-energy": {
        name: "Energía de transición RMN",
        description: "Desdoblamiento energético entre estados de espín nuclear.",
        conditions: "Núcleo de espín ½",
        variables: {
            E: { meaning: "Energía" },
            γ: { meaning: "Relación giromagnética" },
            B: { meaning: "Densidad de flujo magnético" },
        },
    },
    "chem.spec.raman-shift": {
        name: "Desplazamiento Raman",
        description: "Diferencia de número de onda en la dispersión Raman.",
        conditions: "Líneas Stokes o anti-Stokes",
        variables: {
            ν: { meaning: "Número de onda" },
        },
    },
    "chem.spec.resolving-power": {
        name: "Poder resolutivo",
        description: "Capacidad de separar masas adyacentes.",
        conditions: "Espectrometría de masas",
        variables: {
            R: { meaning: "Poder resolutivo" },
            m: { meaning: "Relación masa-carga" },
        },
    },
    "chem.spec.quantum-yield": {
        name: "Rendimiento cuántico de fluorescencia",
        description: "Fotones emitidos por fotón absorbido.",
        conditions: "Excitación en estado estacionario; sin apagamiento",
        variables: {
            Φ: { meaning: "Rendimiento cuántico" },
            k: { meaning: "Constante de velocidad" },
        },
    },
    "chem.spec.stern-volmer": {
        name: "Ecuación de Stern-Volmer",
        description: "Apagamiento de fluorescencia por un desactivador.",
        conditions: "Apagamiento dinámico; un solo fluoróforo",
        variables: {
            I: { meaning: "Intensidad de fluorescencia" },
            K: { meaning: "Constante de Stern-Volmer" },
            Q: { meaning: "Concentración del desactivador" },
        },
    },
    "chem.spec.anharmonic-oscillator": {
        name: "Oscilador anarmónico",
        description: "Niveles de energía vibracional de tipo Morse.",
        conditions: "Molécula diatómica; potencial de Morse",
        variables: {
            E: { meaning: "Energía" },
            ω: { meaning: "Frecuencia angular" },
            v: { meaning: "Número cuántico vibracional" },
            x: { meaning: "Constante de anarmonicidad" },
        },
    },
    "chem.org.alkane-combustion": {
        name: "Combustión completa de un alcano",
        description: "Combustión ajustada de un hidrocarburo saturado.",
        conditions: "Combustión completa; oxígeno en exceso",
        variables: {
            n: { meaning: "Número de átomos de carbono" },
        },
    },
    "chem.org.combustion-general": {
        name: "Combustión de un hidrocarburo",
        description: "Ecuación general ajustada de combustión.",
        conditions: "Combustión completa",
        variables: {
            x: { meaning: "Número de átomos de carbono" },
            y: { meaning: "Número de átomos de hidrógeno" },
        },
    },
    "chem.org.alcohol-combustion": {
        name: "Combustión de un alcohol primario",
        description: "Combustión ajustada de un alcohol saturado.",
        conditions: "Combustión completa",
        variables: {
            n: { meaning: "Número de átomos de carbono" },
        },
    },
    "chem.org.esterification": {
        name: "Esterificación de Fischer",
        description: "Formación de éster catalizada por ácido.",
        conditions: "Catalizador ácido; reacción de equilibrio",
        variables: {
            R: { meaning: "Grupo alquilo o acilo" },
        },
    },
    "chem.org.saponification": {
        name: "Saponificación",
        description: "Hidrólisis básica de un éster.",
        conditions: "Base acuosa; irreversible",
        variables: {
            R: { meaning: "Grupo alquilo o acilo" },
        },
    },
    "chem.org.hydrogenation": {
        name: "Hidrogenación de un alqueno",
        description: "Adición de hidrógeno sobre un doble enlace.",
        conditions: "Catalizador metálico; adición syn",
        variables: {
            n: { meaning: "Número de átomos de carbono" },
        },
    },
    "chem.org.halogenation": {
        name: "Halogenación radicalaria de un alcano",
        description: "Sustitución de hidrógeno por un halógeno.",
        conditions: "Luz ultravioleta; cadena radicalaria",
        variables: {
            R: { meaning: "Grupo alquilo" },
            X: { meaning: "Átomo de halógeno" },
        },
    },
    "chem.org.alcohol-oxidation": {
        name: "Oxidación de un alcohol primario",
        description: "Formación de un aldehído.",
        conditions: "Oxidante suave; aldehído aislado",
        variables: {
            R: { meaning: "Grupo alquilo" },
        },
    },
    "chem.org.aldehyde-oxidation": {
        name: "Oxidación de un aldehído",
        description: "Formación de un ácido carboxílico.",
        conditions: "Oxidante fuerte; ácido acuoso",
        variables: {
            R: { meaning: "Grupo alquilo" },
        },
    },
    "chem.org.nitration": {
        name: "Nitración de un areno",
        description: "Sustitución aromática electrófila.",
        conditions: "Ácido mixto; ion nitronio electrófilo",
        variables: {
            Ar: { meaning: "Grupo arilo" },
        },
    },
    "chem.org.friedel-crafts": {
        name: "Alquilación de Friedel-Crafts",
        description: "Alquilación de un anillo aromático.",
        conditions: "Catalizador ácido de Lewis; intermedio carbocatión",
        variables: {
            Ar: { meaning: "Grupo arilo" },
            R: { meaning: "Grupo alquilo" },
        },
    },
    "chem.org.grignard": {
        name: "Adición de Grignard a un aldehído",
        description: "Formación de un enlace carbono-carbono.",
        conditions: "Éter anhidro; tratamiento ácido posterior",
        variables: {
            R: { meaning: "Grupo alquilo" },
            X: { meaning: "Átomo de halógeno" },
        },
    },
    "chem.org.hydrohalogenation": {
        name: "Hidrohalogenación de un alqueno",
        description: "Adición de haluro de hidrógeno.",
        conditions: "Regioquímica de Markovnikov",
        variables: {
            n: { meaning: "Número de átomos de carbono" },
            X: { meaning: "Átomo de halógeno" },
        },
    },
    "chem.org.dehydration": {
        name: "Deshidratación de un alcohol",
        description: "Eliminación de agua para formar un alqueno.",
        conditions: "Ácido fuerte; calor",
        variables: {
            n: { meaning: "Número de átomos de carbono" },
        },
    },
    "chem.org.neutralization": {
        name: "Neutralización de un ácido poliprótico",
        description: "Reacción ácido-base completa.",
        conditions: "Base fuerte; neutralización completa",
        variables: {
            n: { meaning: "Número de protones ácidos" },
            A: { meaning: "Anión del ácido" },
        },
    },
    "chem.org.amine-formation": {
        name: "Formación de una amina a partir de un haluro",
        description: "Sustitución nucleófila por amoniaco.",
        conditions: "Amoniaco en exceso; S_N2",
        variables: {
            R: { meaning: "Grupo alquilo" },
            X: { meaning: "Átomo de halógeno" },
        },
    },
    "chem.org.nitrile-hydrolysis": {
        name: "Hidrólisis de un nitrilo",
        description: "Nitrilo a ácido carboxílico.",
        conditions: "Hidrólisis ácida o básica; calor",
        variables: {
            R: { meaning: "Grupo alquilo" },
        },
    },
    "chem.org.polymerization": {
        name: "Polimerización por adición del eteno",
        description: "Formación de polietileno.",
        conditions: "Iniciador radicalario o de coordinación",
        variables: {
            n: { meaning: "Grado de polimerización" },
        },
    },
    "chem.org.cracking": {
        name: "Craqueo térmico",
        description: "Craqueo de un alcano largo en otros más cortos.",
        conditions: "Temperatura alta; mecanismo radicalario",
        variables: {
            n: { meaning: "Átomos de carbono en el reactivo" },
            m: { meaning: "Átomos de carbono en el alcano producto" },
        },
    },
    "chem.nuc.alpha-decay": {
        name: "Desintegración alfa",
        description: "Emisión de una partícula alfa.",
        conditions: "Nuclido pesado; conservación de A y Z",
        variables: {
            A: { meaning: "Número másico" },
            Z: { meaning: "Número atómico" },
            α: { meaning: "Partícula alfa" },
        },
    },
    "chem.nuc.beta-minus": {
        name: "Desintegración beta menos",
        description: "Un neutrón se convierte en un protón.",
        conditions: "Nuclido rico en neutrones",
        variables: {
            A: { meaning: "Número másico" },
            Z: { meaning: "Número atómico" },
            ν: { meaning: "Antineutrino electrónico" },
        },
    },
    "chem.nuc.beta-plus": {
        name: "Desintegración beta más",
        description: "Un protón se convierte en un neutrón.",
        conditions: "Nuclido rico en protones; requiere Q > 1.022 MeV",
        variables: {
            A: { meaning: "Número másico" },
            Z: { meaning: "Número atómico" },
            ν: { meaning: "Neutrino electrónico" },
        },
    },
    "chem.nuc.gamma-decay": {
        name: "Desintegración gamma",
        description: "Desexcitación de un núcleo excitado.",
        conditions: "Estado excitado; A y Z sin cambios",
        variables: {
            A: { meaning: "Número másico" },
            Z: { meaning: "Número atómico" },
            γ: { meaning: "Fotón gamma" },
        },
    },
    "chem.nuc.electron-capture": {
        name: "Captura electrónica",
        description: "Electrón de capa interna capturado por el núcleo.",
        conditions: "Compite con la desintegración beta más",
        variables: {
            A: { meaning: "Número másico" },
            Z: { meaning: "Número atómico" },
            ν: { meaning: "Neutrino electrónico" },
        },
    },
    "chem.nuc.alpha-energy": {
        name: "Energía cinética de la partícula alfa",
        description: "Energía cinética de la partícula alfa emitida.",
        conditions: "Desintegración de dos cuerpos; núcleo padre en reposo",
        variables: {
            E: { meaning: "Energía cinética de la partícula alfa" },
            Q: { meaning: "Valor Q de la desintegración" },
            A: { meaning: "Número másico del núcleo padre" },
        },
    },
    "chem.nuc.radioactive-power": {
        name: "Potencia radiactiva",
        description: "Energía liberada por unidad de tiempo por una fuente.",
        conditions: "Actividad y energía de desintegración constantes",
        variables: {
            P: { meaning: "Potencia" },
            A: { meaning: "Actividad" },
            E: { meaning: "Energía por desintegración" },
        },
    },
    "chem.nuc.mass-defect": {
        name: "Defecto de masa",
        description: "Diferencia de masa entre nucleones y núcleo.",
        conditions: "Núcleo aislado; energía de enlace despreciada",
        variables: {
            m: { meaning: "Masa del nucleón" },
            Z: { meaning: "Número de protones" },
            N: { meaning: "Número de neutrones" },
            M: { meaning: "Masa del núcleo" },
        },
    },
    "chem.nuc.binding-energy": {
        name: "Energía de enlace nuclear",
        description: "Energía de enlace por nucleón a partir del defecto de masa.",
        conditions: "Núcleo en reposo",
        variables: {
            E: { meaning: "Energía de enlace" },
            A: { meaning: "Número másico" },
            m: { meaning: "Defecto de masa" },
            c: { meaning: "Velocidad de la luz" },
        },
    },
    "chem.nuc.q-value": {
        name: "Valor Q de una reacción nuclear",
        description: "Energía liberada en una reacción nuclear.",
        conditions: "Masas en reposo; Q > 0 para reacciones exotérmicas",
        variables: {
            Q: { meaning: "Valor Q" },
            m: { meaning: "Masa" },
            c: { meaning: "Velocidad de la luz" },
        },
    },
    "chem.nuc.pair-production-threshold": {
        name: "Umbral de producción de pares",
        description: "Energía mínima del fotón para crear un par electrón-positrón.",
        conditions: "Fotón en el campo de un núcleo pesado; 1.022 MeV",
        variables: {
            E: { meaning: "Energía umbral" },
            m: { meaning: "Masa del electrón" },
            c: { meaning: "Velocidad de la luz" },
        },
    },
    "chem.nuc.gamma-attenuation": {
        name: "Atenuación gamma",
        description: "Intensidad de la radiación gamma a través de la materia.",
        conditions: "Geometría de haz estrecho",
        variables: {
            I: { meaning: "Intensidad transmitida" },
            μ: { meaning: "Coeficiente de atenuación lineal" },
            x: { meaning: "Espesor del absorbedor" },
        },
    },
    "chem.nuc.half-value-layer": {
        name: "Capa de semiabsorción",
        description: "Espesor que reduce a la mitad la intensidad de la radiación.",
        conditions: "Geometría de haz estrecho",
        variables: {
            x: { meaning: "Espesor de semiabsorción" },
            μ: { meaning: "Coeficiente de atenuación lineal" },
        },
    },
    "chem.nuc.equivalent-dose": {
        name: "Dosis equivalente",
        description: "Ponderación biológica de la dosis según el tipo de radiación.",
        conditions: "Protección radiológica",
        variables: {
            H: { meaning: "Dosis equivalente" },
            D: { meaning: "Dosis absorbida" },
            w: { meaning: "Factor de ponderación de la radiación" },
            R: { meaning: "Tipo de radiación" },
        },
    },
    "chem.nuc.fusion-dt": {
        name: "Fusión deuterio-tritio",
        description: "Reacción de fusión principal en tokamaks.",
        conditions: "Q = 17.6 MeV; se requieren condiciones de plasma",
        variables: {
            E: { meaning: "Energía liberada" },
        },
    },
    "chem.nuc.effective-half-life": {
        name: "Semivida efectiva",
        description: "Combina la desintegración física y la eliminación biológica.",
        conditions: "Eliminación de primer orden",
        variables: {
            t: { meaning: "Semivida" },
        },
    },
    "chem.nuc.specific-activity": {
        name: "Actividad específica",
        description: "Actividad por unidad de masa de un radionúclido.",
        conditions: "Radionúclido sin portador",
        variables: {
            a: { meaning: "Actividad específica" },
            λ: { meaning: "Constante de desintegración" },
            N: { meaning: "Constante de Avogadro" },
            M: { meaning: "Masa molar" },
        },
    },
};

export default { locale, formulas };
