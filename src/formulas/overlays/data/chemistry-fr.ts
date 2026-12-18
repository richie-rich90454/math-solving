import type { FormulaOverlay, OverlayLocale } from "../types.js";

const locale: OverlayLocale = "fr";

const formulas: Record<string, FormulaOverlay> = {
    "chem.stoich.avogadro": {
        name: "Quantité de matière",
        description: "Quantité de matière à partir d'un nombre de particules.",
        conditions: "N_A est la constante d'Avogadro, 6.022×10²³ mol⁻¹",
        variables: {
            n: { meaning: "Quantité de matière" },
            N: { meaning: "Nombre de particules" },
        },
    },
    "chem.stoich.molar-mass": {
        name: "Quantité de matière à partir de la masse",
        description: "Quantité de matière à partir de la masse et de la masse molaire.",
        conditions: "Corps pur",
        variables: {
            n: { meaning: "Quantité de matière" },
            m: { meaning: "Masse" },
            M: { meaning: "Masse molaire" },
        },
    },
    "chem.stoich.molarity": {
        name: "Molarité",
        description: "Concentration en moles par volume.",
        conditions: "Volume de la solution",
        variables: {
            c: { meaning: "Concentration" },
            n: { meaning: "Quantité de matière" },
            V: { meaning: "Volume" },
        },
    },
    "chem.stoich.dilution": {
        name: "Dilution",
        description: "Conserve la quantité de soluté lors de la dilution.",
        conditions: "Même quantité de soluté avant et après",
        variables: {
            c: { meaning: "Concentration" },
            V: { meaning: "Volume" },
        },
    },
    "chem.stoich.mass-percent": {
        name: "Pourcentage massique",
        description: "Composition massique.",
        conditions: "Solution homogène",
        variables: {
            w: { meaning: "Fraction massique" },
            m: { meaning: "Masse" },
        },
    },
    "chem.stoich.percent-yield": {
        name: "Rendement en pourcentage",
        description: "Rendement d'une réaction.",
        conditions: "Masse théorique à partir du réactif limitant",
        variables: {
            Y: { meaning: "Rendement en pourcentage" },
            m: { meaning: "Masse" },
        },
    },
    "chem.stoich.mole-fraction": {
        name: "Fraction molaire",
        description: "Part d'un constituant dans un mélange.",
        conditions: "La somme des fractions molaires vaut 1",
        variables: {
            x: { meaning: "Fraction molaire" },
            n: { meaning: "Quantité de matière" },
            i: { meaning: "Indice de composante" },
        },
    },
    "chem.stoich.molarity-mass": {
        name: "Molarité à partir de la masse",
        description: "Concentration à partir de la masse dissoute.",
        conditions: "Volume de la solution",
        variables: {
            c: { meaning: "Concentration" },
            m: { meaning: "Masse" },
            M: { meaning: "Masse molaire" },
            V: { meaning: "Volume" },
        },
    },
    "chem.gas.boyle-temperature": {
        name: "Température de Boyle",
        description: "Température à laquelle un gaz réel se comporte idéalement.",
        conditions: "Gaz de van der Waals ; le facteur de compressibilité tend vers 1",
        variables: {
            T: { meaning: "Température de Boyle" },
            a: { meaning: "Paramètre d'attraction" },
            R: { meaning: "Constante des gaz parfaits" },
            b: { meaning: "Covolume molaire" },
        },
    },
    "chem.gas.joule-thomson": {
        name: "Coefficient de Joule-Thomson",
        description: "Variation de température lors d'une détente isenthalpique.",
        conditions: "Détente isenthalpique",
        variables: {
            μ: { meaning: "Coefficient de Joule-Thomson" },
            T: { meaning: "Température" },
            P: { meaning: "Pression" },
            H: { meaning: "Enthalpie" },
        },
    },
    "chem.gas.knudsen-number": {
        name: "Nombre de Knudsen",
        description: "Libre parcours moyen rapporté à une longueur caractéristique.",
        conditions: "Dynamique des gaz raréfiés",
        variables: {
            Kn: { meaning: "Nombre de Knudsen" },
            λ: { meaning: "Libre parcours moyen" },
            L: { meaning: "Longueur caractéristique" },
        },
    },
    "chem.gas.collision-frequency": {
        name: "Fréquence de collision",
        description: "Collisions par molécule et par unité de temps.",
        conditions: "Gaz à sphères dures",
        variables: {
            z: { meaning: "Fréquence de collision" },
            d: { meaning: "Diamètre de collision" },
            v: { meaning: "Vitesse moyenne" },
            N: { meaning: "Nombre de molécules" },
            V: { meaning: "Volume" },
        },
    },
    "chem.gas.mass-to-mole-fraction": {
        name: "Fraction molaire à partir de la fraction massique",
        description: "Convertit les fractions massiques en fractions molaires.",
        conditions: "Mélange de composition connue",
        variables: {
            x: { meaning: "Fraction molaire" },
            w: { meaning: "Fraction massique" },
            M: { meaning: "Masse molaire" },
            i: { meaning: "Indice de composante" },
        },
    },
    "chem.gas.dalton": {
        name: "Loi de Dalton des pressions partielles",
        description: "Pression totale d'un mélange sans réaction.",
        conditions: "Mélange de gaz parfaits",
        variables: {
            P: { meaning: "Pression partielle" },
            i: { meaning: "Indice de composante" },
        },
    },
    "chem.gas.graham": {
        name: "Loi de Graham sur la diffusion",
        description: "Rapport des vitesses d'effusion de deux gaz.",
        conditions: "Même température et même pression",
        variables: {
            r: { meaning: "Vitesse d'effusion" },
            M: { meaning: "Masse molaire" },
        },
    },
    "chem.gas.molar-volume": {
        name: "Volume molaire",
        description: "Volume occupé par mole.",
        conditions: "Gaz parfait dans des conditions données",
        variables: {
            V: { meaning: "Volume" },
            n: { meaning: "Quantité de matière" },
        },
    },
    "chem.thermo.trouton": {
        name: "Règle de Trouton",
        description: "L'entropie de vaporisation est à peu près constante.",
        conditions: "De nombreux liquides non associés",
        variables: {
            H: { meaning: "Enthalpie de vaporisation" },
            T: { meaning: "Point d'ébullition normal" },
        },
    },
    "chem.thermo.enthalpy": {
        name: "Enthalpie de réaction",
        description: "Variation d'enthalpie d'une réaction.",
        conditions: "Pression constante",
        variables: {
            H: { meaning: "Enthalpie" },
        },
    },
    "chem.thermo.hess": {
        name: "Loi de Hess",
        description: "L'enthalpie est indépendante du chemin.",
        conditions: "Enthalpies de formation standard",
        variables: {
            H: { meaning: "Enthalpie" },
        },
    },
    "chem.thermo.bond-energy": {
        name: "Enthalpie à partir des énergies de liaison",
        description: "Variation d'enthalpie estimée à partir des liaisons.",
        conditions: "Énergies de liaison moyennes ; phase gazeuse",
        variables: {
            H: { meaning: "Enthalpie" },
            D: { meaning: "Énergie de dissociation de liaison" },
        },
    },
    "chem.thermo.gibbs": {
        name: "Énergie libre de Gibbs",
        description: "Spontanéité à T et P constants.",
        conditions: "Température et pression constantes",
        variables: {
            G: { meaning: "Énergie libre de Gibbs" },
            H: { meaning: "Enthalpie" },
            T: { meaning: "Température" },
            S: { meaning: "Entropie" },
        },
    },
    "chem.thermo.gibbs-k": {
        name: "Énergie de Gibbs et équilibre",
        description: "Relie l'énergie libre à la constante d'équilibre.",
        conditions: "Énergie libre standard",
        variables: {
            G: { meaning: "Énergie libre de Gibbs" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
            K: { meaning: "Constante d'équilibre" },
        },
    },
    "chem.thermo.gibbs-emf": {
        name: "Énergie de Gibbs et force électromotrice",
        description: "Énergie libre fournie par une cellule électrochimique.",
        conditions: "Cellule réversible",
        variables: {
            G: { meaning: "Énergie libre de Gibbs" },
            n: { meaning: "Électrons échangés" },
            F: { meaning: "Constante de Faraday" },
            E: { meaning: "Potentiel de cellule" },
        },
    },
    "chem.thermo.calorimetry": {
        name: "Calorimétrie",
        description: "Chaleur à partir de la capacité thermique d'un calorimètre.",
        conditions: "Capacité thermique constante",
        variables: {
            q: { meaning: "Chaleur" },
            C: { meaning: "Capacité thermique" },
            T: { meaning: "Température" },
        },
    },
    "chem.thermo.entropy": {
        name: "Variation d'entropie",
        description: "Entropie pour un processus réversible.",
        conditions: "Réversible ; T en kelvin",
        variables: {
            S: { meaning: "Entropie" },
            q: { meaning: "Chaleur" },
            T: { meaning: "Température" },
        },
    },
    "chem.eq.constant": {
        name: "Constante d'équilibre",
        description: "Rapport des activités des produits aux réactifs.",
        conditions: "Pour aA + bB ⇌ cC + dD à l'équilibre",
        variables: {
            K: { meaning: "Constante d'équilibre" },
            A: { meaning: "Réactif A" },
            B: { meaning: "Réactif B" },
            C: { meaning: "Produit C" },
            D: { meaning: "Produit D" },
            a: { meaning: "Coefficient stœchiométrique" },
            b: { meaning: "Coefficient stœchiométrique" },
            c: { meaning: "Coefficient stœchiométrique" },
            d: { meaning: "Coefficient stœchiométrique" },
        },
    },
    "chem.eq.kp-kc": {
        name: "Kp et Kc",
        description: "Relie les constantes en pression et en concentration.",
        conditions: "Comportement de gaz parfait",
        variables: {
            K: { meaning: "Constante d'équilibre" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
            n: { meaning: "Variation du nombre de moles de gaz" },
        },
    },
    "chem.eq.ph": {
        name: "pH",
        description: "Logarithme négatif de l'activité des ions hydrogène.",
        conditions: "Solution aqueuse à 25 °C",
        variables: {
            H: { meaning: "Concentration des ions hydrogène" },
        },
    },
    "chem.eq.poh": {
        name: "pOH",
        description: "Logarithme négatif de l'activité des ions hydroxyde.",
        conditions: "Solution aqueuse à 25 °C",
        variables: {
            O: { meaning: "Concentration des ions hydroxyde" },
            H: { meaning: "Atome d'hydrogène dans OH" },
        },
    },
    "chem.eq.ka": {
        name: "Constante de dissociation acide",
        description: "Force d'un acide faible.",
        conditions: "Solution aqueuse diluée",
        variables: {
            K: { meaning: "Constante d'acidité" },
            H: { meaning: "Concentration des ions hydrogène" },
            A: { meaning: "Concentration de la base conjuguée" },
        },
    },
    "chem.eq.kb": {
        name: "Constante de dissociation basique",
        description: "Force d'une base faible.",
        conditions: "Solution aqueuse diluée",
        variables: {
            K: { meaning: "Constante de basicité" },
            B: { meaning: "Concentration de la base" },
            H: { meaning: "Hydrogène dans BH⁺" },
            O: { meaning: "Concentration des ions hydroxyde" },
        },
    },
    "chem.eq.henderson": {
        name: "Henderson-Hasselbalch",
        description: "pH d'une solution tampon.",
        conditions: "Acide faible et sa base conjuguée",
        variables: {
            H: { meaning: "Activité des ions hydrogène" },
            K: { meaning: "Constante d'acidité" },
            A: { meaning: "Concentration de la base conjuguée" },
        },
    },
    "chem.eq.kw": {
        name: "Autoionisation de l'eau",
        description: "Produit ionique de l'eau.",
        conditions: "Eau pure ; K_w = 10⁻¹⁴ à 25 °C",
        variables: {
            K: { meaning: "Constante du produit ionique" },
            H: { meaning: "Concentration des ions hydrogène" },
            O: { meaning: "Concentration des ions hydroxyde" },
        },
    },
    "chem.eq.ksp": {
        name: "Produit de solubilité",
        description: "Équilibre d'un sel peu soluble.",
        conditions: "Solution saturée de A_aB_b",
        variables: {
            K: { meaning: "Produit de solubilité" },
            A: { meaning: "Concentration des cations" },
            B: { meaning: "Concentration des anions" },
            a: { meaning: "Coefficient stœchiométrique" },
            b: { meaning: "Coefficient stœchiométrique" },
        },
    },
    "chem.sol.molality": {
        name: "Molalité",
        description: "Moles de soluté par kilogramme de solvant.",
        conditions: "Masse de solvant en kilogrammes",
        variables: {
            m: { meaning: "Molalité" },
            n: { meaning: "Quantité de matière" },
        },
    },
    "chem.sol.raoult": {
        name: "Loi de Raoult",
        description: "Pression de vapeur d'une solution.",
        conditions: "Solution idéale ; P° est la pression de vapeur du corps pur",
        variables: {
            P: { meaning: "Pression partielle" },
            x: { meaning: "Fraction molaire" },
        },
    },
    "chem.sol.osmotic": {
        name: "Pression osmotique",
        description: "Pression à travers une membrane semi-perméable.",
        conditions: "Solution diluée ; T en kelvin",
        variables: {
            π: { meaning: "Pression osmotique" },
            M: { meaning: "Molarité" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
        },
    },
    "chem.sol.freezing": {
        name: "Abaissement cryoscopique",
        description: "Abaissement du point de congélation.",
        conditions: "Solution idéale diluée",
        variables: {
            T: { meaning: "Variation de température" },
            K: { meaning: "Constante cryoscopique" },
            m: { meaning: "Molalité" },
        },
    },
    "chem.sol.boiling": {
        name: "Élévation du point d'ébullition",
        description: "Élévation du point d'ébullition.",
        conditions: "Solution idéale diluée",
        variables: {
            T: { meaning: "Variation de température" },
            K: { meaning: "Constante ébullioscopique" },
            m: { meaning: "Molalité" },
        },
    },
    "chem.sol.ppm": {
        name: "Parties par million",
        description: "Concentration à l'état de traces en masse.",
        conditions: "Rapport massique ; solution diluée",
        variables: {
            m: { meaning: "Masse" },
        },
    },
    "chem.kin.rate-law": {
        name: "Loi de vitesse",
        description: "Vitesse de réaction à partir des concentrations.",
        conditions: "Ordres élémentaires ou empiriques",
        variables: {
            r: { meaning: "Vitesse" },
            k: { meaning: "Constante de vitesse" },
            A: { meaning: "Concentration du réactif A" },
            B: { meaning: "Concentration du réactif B" },
            m: { meaning: "Ordre partiel par rapport à A" },
            n: { meaning: "Ordre partiel par rapport à B" },
        },
    },
    "chem.kin.half-first": {
        name: "Demi-vie (premier ordre)",
        description: "Demi-vie d'une réaction du premier ordre.",
        conditions: "Cinétique du premier ordre",
        variables: {
            t: { meaning: "Demi-vie" },
            k: { meaning: "Constante de vitesse" },
        },
    },
    "chem.kin.half-zero": {
        name: "Demi-vie (ordre zéro)",
        description: "Demi-vie d'une réaction d'ordre zéro.",
        conditions: "Cinétique d'ordre zéro",
        variables: {
            t: { meaning: "Demi-vie" },
            A: { meaning: "Concentration initiale" },
            k: { meaning: "Constante de vitesse" },
        },
    },
    "chem.kin.half-second": {
        name: "Demi-vie (deuxième ordre)",
        description: "Demi-vie d'une réaction du deuxième ordre.",
        conditions: "Cinétique du deuxième ordre",
        variables: {
            t: { meaning: "Demi-vie" },
            k: { meaning: "Constante de vitesse" },
            A: { meaning: "Concentration initiale" },
        },
    },
    "chem.kin.arrhenius": {
        name: "Équation d'Arrhenius",
        description: "Dépendance en température de la constante de vitesse.",
        conditions: "T en kelvin",
        variables: {
            k: { meaning: "Constante de vitesse" },
            A: { meaning: "Facteur préexponentiel" },
            E: { meaning: "Énergie d'activation" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
        },
    },
    "chem.kin.integrated-first": {
        name: "Loi intégrée du premier ordre",
        description: "Concentration au cours du temps pour l'ordre un.",
        conditions: "Cinétique du premier ordre",
        variables: {
            A: { meaning: "Concentration" },
            k: { meaning: "Constante de vitesse" },
            t: { meaning: "Temps" },
        },
    },
    "chem.electro.nernst": {
        name: "Équation de Nernst",
        description: "Potentiel de cellule hors conditions standard.",
        conditions: "Cellule électrochimique réversible",
        variables: {
            E: { meaning: "Potentiel de cellule" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
            n: { meaning: "Électrons échangés" },
            F: { meaning: "Constante de Faraday" },
            Q: { meaning: "Quotient de réaction" },
        },
    },
    "chem.electro.faraday-mass": {
        name: "Loi de Faraday sur l'électrolyse",
        description: "Masse déposée par une charge électrique.",
        conditions: "Électrolyse quantitative",
        variables: {
            m: { meaning: "Masse" },
            Q: { meaning: "Charge" },
            M: { meaning: "Masse molaire" },
            n: { meaning: "Électrons par ion" },
            F: { meaning: "Constante de Faraday" },
        },
    },
    "chem.stoich.ppb": {
        name: "Parties par milliard",
        description: "Fraction massique à l'état de traces exprimée en parties par milliard.",
        conditions: "Solution homogène diluée",
        variables: {
            m: { meaning: "Masse" },
        },
    },
    "chem.stoich.mass-concentration": {
        name: "Concentration massique",
        description: "Masse de soluté par unité de volume de solution.",
        conditions: "Solution homogène",
        variables: {
            c: { meaning: "Concentration massique" },
            m: { meaning: "Masse" },
            V: { meaning: "Volume" },
        },
    },
    "chem.stoich.volume-percent": {
        name: "Pourcentage volumique",
        description: "Composition volumique.",
        conditions: "Mélange liquide ou gazeux",
        variables: {
            φ: { meaning: "Fraction volumique" },
            V: { meaning: "Volume" },
        },
    },
    "chem.stoich.normality": {
        name: "Normalité",
        description: "Équivalents de soluté par unité de volume.",
        conditions: "Concentration équivalente",
        variables: {
            N: { meaning: "Normalité" },
            n: { meaning: "Nombre d'équivalents" },
            V: { meaning: "Volume" },
        },
    },
    "chem.stoich.equivalents": {
        name: "Nombre d'équivalents",
        description: "Équivalents à partir de la masse et de la masse équivalente.",
        conditions: "Analyse titrimétrique",
        variables: {
            n: { meaning: "Nombre d'équivalents" },
            m: { meaning: "Masse" },
            E: { meaning: "Masse équivalente" },
        },
    },
    "chem.stoich.solute-mass": {
        name: "Masse de soluté",
        description: "Masse de soluté à partir de la fraction massique.",
        conditions: "Solution homogène",
        variables: {
            m: { meaning: "Masse" },
            w: { meaning: "Fraction massique" },
        },
    },
    "chem.stoich.mixing": {
        name: "Mélange de deux solutions",
        description: "Concentration après mélange de deux solutions du même soluté.",
        conditions: "Pas de réaction entre les solutés ; volumes additifs",
        variables: {
            c: { meaning: "Concentration" },
            V: { meaning: "Volume" },
        },
    },
    "chem.stoich.titration": {
        name: "Relation de titrage",
        description: "Relie le volume de titrant versé à la quantité d'analyte.",
        conditions: "Réaction complète à l'équivalence",
        variables: {
            n: { meaning: "Moles d'analyte ou de titrant" },
            c: { meaning: "Concentration" },
            V: { meaning: "Volume" },
        },
    },
    "chem.stoich.molarity-from-percent": {
        name: "Molarité à partir du pourcentage massique",
        description: "Molarité à partir de la masse volumique et de la fraction massique.",
        conditions: "Masse volumique et composition de la solution connues",
        variables: {
            c: { meaning: "Molarité" },
            ρ: { meaning: "Masse volumique" },
            w: { meaning: "Fraction massique" },
            M: { meaning: "Masse molaire" },
        },
    },
    "chem.stoich.mole-fraction-molality": {
        name: "Fraction molaire à partir de la molalité",
        description: "Fraction molaire du soluté pour une molalité donnée.",
        conditions: "Solution binaire",
        variables: {
            x: { meaning: "Fraction molaire du soluté" },
            m: { meaning: "Molalité" },
            M: { meaning: "Masse molaire du solvant" },
        },
    },
    "chem.stoich.molality-from-fraction": {
        name: "Molalité à partir de la fraction molaire",
        description: "Molalité à partir de la fraction molaire du soluté.",
        conditions: "Solution binaire",
        variables: {
            m: { meaning: "Molalité" },
            x: { meaning: "Fraction molaire" },
            M: { meaning: "Masse molaire du solvant" },
        },
    },
    "chem.stoich.molarity-from-molality": {
        name: "Molarité à partir de la molalité",
        description:
            "Convertit la molalité en molarité à l'aide de la masse volumique de la solution.",
        conditions: "Masse volumique de la solution connue",
        variables: {
            c: { meaning: "Molarité" },
            ρ: { meaning: "Masse volumique de la solution" },
            m: { meaning: "Molalité" },
            M: { meaning: "Masse molaire du soluté" },
        },
    },
    "chem.stoich.henry": {
        name: "Loi de Henry",
        description: "Solubilité d'un gaz proportionnelle à sa fraction molaire.",
        conditions: "Solution diluée ; basse pression",
        variables: {
            p: { meaning: "Pression partielle du soluté" },
            K: { meaning: "Constante de Henry" },
            x: { meaning: "Fraction molaire dans le liquide" },
        },
    },
    "chem.stoich.partial-volume": {
        name: "Loi d'Amagat",
        description: "Volume partiel d'un constituant dans un mélange gazeux.",
        conditions: "Mélange de gaz parfaits",
        variables: {
            V: { meaning: "Volume partiel" },
            x: { meaning: "Fraction molaire" },
            i: { meaning: "Indice de composante" },
        },
    },
    "chem.stoich.gas-density-molar": {
        name: "Masse volumique d'un gaz à partir de la masse molaire",
        description: "Masse volumique à partir de la masse molaire et du volume molaire.",
        conditions: "Gaz quelconque à volume molaire connu",
        variables: {
            ρ: { meaning: "Masse volumique" },
            M: { meaning: "Masse molaire" },
            V: { meaning: "Volume molaire" },
        },
    },
    "chem.stoich.gas-density-ideal": {
        name: "Masse volumique d'un gaz parfait",
        description:
            "Masse volumique d'un gaz parfait à partir de la pression et de la température.",
        conditions: "Comportement de gaz parfait",
        variables: {
            ρ: { meaning: "Masse volumique" },
            P: { meaning: "Pression" },
            M: { meaning: "Masse molaire" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
        },
    },
    "chem.stoich.solvent-mass": {
        name: "Masse du solvant",
        description: "Masse de solvant par différence.",
        conditions: "Solution binaire",
        variables: {
            m: { meaning: "Masse" },
        },
    },
    "chem.stoich.solution-density": {
        name: "Masse volumique d'une solution",
        description: "Masse de solution par unité de volume.",
        conditions: "Solution homogène",
        variables: {
            ρ: { meaning: "Masse volumique" },
            m: { meaning: "Masse de la solution" },
            V: { meaning: "Volume de solution" },
        },
    },
    "chem.stoich.osmolarity": {
        name: "Osmolarité",
        description: "Concentration de particules osmotiquement actives.",
        conditions: "Solution diluée ; dissociation complète supposée",
        variables: {
            "c_{osm}": { meaning: "Osmolarité" },
            i: { meaning: "Facteur de van't Hoff" },
            c: { meaning: "Molarité" },
        },
    },
    "chem.gas.vdw-second-virial": {
        name: "Deuxième coefficient du viriel (van der Waals)",
        description: "Correction de basse pression à partir des paramètres de van der Waals.",
        conditions: "Gaz de van der Waals",
        variables: {
            B: { meaning: "Deuxième coefficient du viriel" },
            b: { meaning: "Covolume molaire" },
            a: { meaning: "Paramètre d'attraction" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
        },
    },
    "chem.gas.critical-constants": {
        name: "Relation entre les constantes critiques",
        description: "Relie les trois constantes critiques.",
        conditions: "Au point critique",
        variables: {
            P: { meaning: "Pression critique" },
            V: { meaning: "Volume molaire critique" },
            Z: { meaning: "Facteur de compressibilité critique" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température critique" },
        },
    },
    "chem.gas.critical-pressure": {
        name: "Pression critique (van der Waals)",
        description: "Pression critique à partir des paramètres de van der Waals.",
        conditions: "Gaz de van der Waals",
        variables: {
            P: { meaning: "Pression critique" },
            a: { meaning: "Paramètre d'attraction" },
            b: { meaning: "Covolume molaire" },
        },
    },
    "chem.gas.critical-volume": {
        name: "Volume molaire critique (van der Waals)",
        description: "Volume molaire critique à partir du covolume.",
        conditions: "Gaz de van der Waals",
        variables: {
            V: { meaning: "Volume molaire critique" },
            b: { meaning: "Covolume molaire" },
        },
    },
    "chem.gas.critical-temperature": {
        name: "Température critique (van der Waals)",
        description: "Température critique à partir des paramètres de van der Waals.",
        conditions: "Gaz de van der Waals",
        variables: {
            T: { meaning: "Température critique" },
            a: { meaning: "Paramètre d'attraction" },
            R: { meaning: "Constante des gaz parfaits" },
            b: { meaning: "Covolume molaire" },
        },
    },
    "chem.gas.critical-z": {
        name: "Facteur de compressibilité critique (van der Waals)",
        description: "Facteur de compressibilité critique universel du gaz de van der Waals.",
        conditions: "Gaz de van der Waals",
        variables: {
            Z: { meaning: "Facteur de compressibilité critique" },
        },
    },
    "chem.gas.reduced-equation": {
        name: "Équation d'état réduite",
        description: "Équation de van der Waals en variables réduites.",
        conditions: "États correspondants ; r désigne la division par la valeur critique",
        variables: {
            P: { meaning: "Pression réduite" },
            V: { meaning: "Volume réduit" },
            T: { meaning: "Température réduite" },
        },
    },
    "chem.gas.virial": {
        name: "Équation d'état du viriel",
        description: "Facteur de compressibilité développé en puissances du volume molaire.",
        conditions: "Pression modérée ; tronqué après le troisième coefficient du viriel",
        variables: {
            Z: { meaning: "Facteur de compressibilité" },
            B: { meaning: "Deuxième coefficient du viriel" },
            C: { meaning: "Troisième coefficient du viriel" },
            V: { meaning: "Volume molaire" },
        },
    },
    "chem.gas.thermal-wavelength": {
        name: "Longueur d'onde de De Broglie thermique",
        description: "Échelle de longueur quantique d'une molécule à la température T.",
        conditions: "Gaz parfait non relativiste",
        variables: {
            λ: { meaning: "Longueur d'onde thermique" },
            h: { meaning: "Constante de Planck" },
            m: { meaning: "Masse moléculaire" },
            k: { meaning: "Constante de Boltzmann" },
            T: { meaning: "Température" },
        },
    },
    "chem.gas.most-probable-speed": {
        name: "Vitesse la plus probable",
        description: "Maximum de la distribution des vitesses.",
        conditions: "Distribution de Maxwell-Boltzmann",
        variables: {
            v: { meaning: "Vitesse la plus probable" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
            M: { meaning: "Masse molaire" },
        },
    },
    "chem.gas.maxwell-boltzmann": {
        name: "Distribution de Maxwell-Boltzmann",
        description: "Densité de probabilité de la vitesse moléculaire.",
        conditions: "Gaz parfait en équilibre thermique",
        variables: {
            f: { meaning: "Densité de probabilité" },
            v: { meaning: "Vitesse" },
            M: { meaning: "Masse molaire" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
        },
    },
    "chem.gas.mean-free-path": {
        name: "Libre parcours moyen",
        description: "Distance moyenne entre les collisions moléculaires.",
        conditions: "Gaz à sphères dures",
        variables: {
            λ: { meaning: "Libre parcours moyen" },
            k: { meaning: "Constante de Boltzmann" },
            T: { meaning: "Température" },
            d: { meaning: "Diamètre de collision" },
            P: { meaning: "Pression" },
        },
    },
    "chem.gas.knudsen-effusion": {
        name: "Vitesse d'effusion de Knudsen",
        description: "Vitesse d'effusion des particules à travers un petit orifice.",
        conditions: "Orifice petit devant le libre parcours moyen",
        variables: {
            N: { meaning: "Nombre de particules effusées" },
            t: { meaning: "Temps" },
            P: { meaning: "Pression" },
            A: { meaning: "Surface de l'orifice" },
            m: { meaning: "Masse moléculaire" },
            k: { meaning: "Constante de Boltzmann" },
            T: { meaning: "Température" },
        },
    },
    "chem.gas.barometric": {
        name: "Formule barométrique",
        description: "Variation de la pression avec l'altitude.",
        conditions: "Atmosphère isotherme ; gaz parfait",
        variables: {
            P: { meaning: "Pression à l'altitude h" },
            P_0: { meaning: "Pression au niveau de la mer" },
            M: { meaning: "Masse molaire de l'air" },
            g: { meaning: "Accélération gravitationnelle" },
            h: { meaning: "Altitude" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
        },
    },
    "chem.gas.adiabatic-process": {
        name: "Processus adiabatique",
        description: "Détente adiabatique réversible d'un gaz parfait.",
        conditions: "Réversible ; pas d'échange de chaleur",
        variables: {
            P: { meaning: "Pression" },
            V: { meaning: "Volume" },
            γ: { meaning: "Rapport des capacités thermiques" },
        },
    },
    "chem.thermo.entropy-isobaric": {
        name: "Variation d'entropie à pression constante",
        description: "Variation d'entropie lors d'un chauffage à pression constante.",
        conditions: "C_p constant ; pas de changement de phase",
        variables: {
            S: { meaning: "Entropie" },
            n: { meaning: "Quantité de matière" },
            C: { meaning: "Capacité thermique molaire à pression constante" },
            T: { meaning: "Température" },
        },
    },
    "chem.gas.adiabatic-work": {
        name: "Travail adiabatique",
        description: "Travail effectué dans un processus adiabatique réversible.",
        conditions: "Gaz parfait ; chemin adiabatique réversible",
        variables: {
            W: { meaning: "Travail" },
            n: { meaning: "Quantité de matière" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
            γ: { meaning: "Rapport des capacités thermiques" },
        },
    },
    "chem.gas.mixture-molar-mass": {
        name: "Masse molaire d'un mélange",
        description:
            "Moyenne des masses molaires des constituants pondérée par les fractions molaires.",
        conditions: "Mélange gazeux",
        variables: {
            M: { meaning: "Masse molaire" },
            x: { meaning: "Fraction molaire" },
            i: { meaning: "Indice de composante" },
        },
    },
    "chem.gas.partial-pressure": {
        name: "Pression partielle",
        description: "Pression partielle d'un constituant à partir de sa fraction molaire.",
        conditions: "Mélange de gaz parfaits",
        variables: {
            P: { meaning: "Pression partielle" },
            x: { meaning: "Fraction molaire" },
            i: { meaning: "Indice de composante" },
        },
    },
    "chem.gas.mean-kinetic-energy": {
        name: "Énergie cinétique de translation moyenne",
        description: "Énergie cinétique moyenne par molécule.",
        conditions: "Gaz parfait ; trois degrés de liberté de translation",
        variables: {
            E: { meaning: "Énergie cinétique moyenne" },
            k: { meaning: "Constante de Boltzmann" },
            T: { meaning: "Température" },
        },
    },
    "chem.gas.wet-gas": {
        name: "Pression d'un gaz recueilli sur l'eau",
        description: "Corrige la pression mesurée pour la vapeur d'eau.",
        conditions: "Gaz saturé de vapeur d'eau",
        variables: {
            P: { meaning: "Pression" },
        },
    },
    "chem.thermo.first-law": {
        name: "Premier principe (forme chimique)",
        description: "Variation de l'énergie interne causée par la chaleur et le travail.",
        conditions: "Système fermé ; convention de signe avec le travail reçu par le système",
        variables: {
            U: { meaning: "Énergie interne" },
            q: { meaning: "Chaleur" },
            w: { meaning: "Travail" },
        },
    },
    "chem.thermo.enthalpy-change": {
        name: "Variation d'enthalpie avec les moles de gaz",
        description: "Relie l'enthalpie de réaction à l'énergie interne.",
        conditions: "Température et pression constantes",
        variables: {
            H: { meaning: "Enthalpie" },
            U: { meaning: "Énergie interne" },
            n: { meaning: "Variation du nombre de moles de gaz" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
        },
    },
    "chem.thermo.pv-work": {
        name: "Travail pression-volume",
        description: "Travail de détente contre une pression extérieure constante.",
        conditions: "Processus irréversible à pression extérieure constante",
        variables: {
            w: { meaning: "Travail" },
            P: { meaning: "Pression extérieure" },
            V: { meaning: "Volume" },
        },
    },
    "chem.thermo.reversible-work": {
        name: "Travail réversible",
        description: "Travail lors d'une variation réversible de volume.",
        conditions: "Chemin réversible",
        variables: {
            w: { meaning: "Travail" },
            P: { meaning: "Pression" },
            V: { meaning: "Volume" },
        },
    },
    "chem.thermo.kirchhoff": {
        name: "Loi de Kirchhoff",
        description: "Dépendance en température de l'enthalpie de réaction.",
        conditions: "Pas de changement de phase entre T₁ et T₂",
        variables: {
            H: { meaning: "Enthalpie" },
            T: { meaning: "Température" },
            C: { meaning: "Variation de capacité thermique" },
        },
    },
    "chem.thermo.phase-entropy": {
        name: "Entropie d'un changement de phase",
        description: "Variation d'entropie lors d'une transition réversible.",
        conditions: "Transition de phase à l'équilibre",
        variables: {
            S: { meaning: "Entropie" },
            H: { meaning: "Enthalpie" },
            T: { meaning: "Température de transition" },
        },
    },
    "chem.thermo.entropy-gas": {
        name: "Variation d'entropie lors de la détente d'un gaz parfait",
        description: "Variation d'entropie pour une détente isotherme.",
        conditions: "Gaz parfait ; isotherme",
        variables: {
            S: { meaning: "Entropie" },
            n: { meaning: "Quantité de matière" },
            R: { meaning: "Constante des gaz parfaits" },
            V: { meaning: "Volume" },
        },
    },
    "chem.thermo.entropy-mixing": {
        name: "Entropie de mélange",
        description: "Entropie gagnée lors du mélange de constituants idéaux.",
        conditions: "Mélange idéal",
        variables: {
            S: { meaning: "Entropie" },
            n: { meaning: "Quantité de matière totale" },
            R: { meaning: "Constante des gaz parfaits" },
            x: { meaning: "Fraction molaire" },
            i: { meaning: "Indice de composante" },
        },
    },
    "chem.thermo.chemical-potential": {
        name: "Potentiel chimique",
        description: "Énergie de Gibbs molaire partielle du constituant i.",
        conditions: "T, P et quantités des autres constituants constants",
        variables: {
            μ: { meaning: "Potentiel chimique" },
            G: { meaning: "Énergie libre de Gibbs" },
            n: { meaning: "Quantité de matière" },
            T: { meaning: "Température" },
            P: { meaning: "Pression" },
        },
    },
    "chem.thermo.gibbs-helmholtz": {
        name: "Équation de Gibbs-Helmholtz",
        description: "Dépendance en température de l'énergie de Gibbs.",
        conditions: "Pression constante",
        variables: {
            G: { meaning: "Énergie libre de Gibbs" },
            T: { meaning: "Température" },
            H: { meaning: "Enthalpie" },
            P: { meaning: "Pression" },
        },
    },
    "chem.thermo.maxwell-relation": {
        name: "Relation de Maxwell",
        description: "Identité des dérivées croisées issue de l'énergie de Helmholtz.",
        conditions: "Système fermé, simple et compressible",
        variables: {
            S: { meaning: "Entropie" },
            V: { meaning: "Volume" },
            T: { meaning: "Température" },
            P: { meaning: "Pression" },
        },
    },
    "chem.thermo.clausius-clapeyron": {
        name: "Équation de Clausius-Clapeyron",
        description: "Pression de vapeur en fonction de la température.",
        conditions: "Enthalpie de vaporisation constante ; vapeur idéale",
        variables: {
            P: { meaning: "Pression de vapeur" },
            H: { meaning: "Enthalpie de vaporisation" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
        },
    },
    "chem.thermo.vant-hoff": {
        name: "Équation de van't Hoff",
        description: "Dépendance en température de la constante d'équilibre.",
        conditions: "Enthalpie standard supposée constante",
        variables: {
            K: { meaning: "Constante d'équilibre" },
            T: { meaning: "Température" },
            H: { meaning: "Enthalpie de réaction standard" },
            R: { meaning: "Constante des gaz parfaits" },
        },
    },
    "chem.thermo.gibbs-nonstandard": {
        name: "Énergie de Gibbs à composition quelconque",
        description: "Énergie de Gibbs de réaction hors conditions standard.",
        conditions: "Température et pression constantes",
        variables: {
            G: { meaning: "Énergie de Gibbs de réaction" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
            Q: { meaning: "Quotient de réaction" },
        },
    },
    "chem.thermo.entropy-reaction": {
        name: "Entropie de réaction standard",
        description: "Variation d'entropie à partir des entropies molaires standard.",
        conditions: "Conditions standard ; entropies tabulées",
        variables: {
            S: { meaning: "Entropie molaire standard" },
        },
    },
    "chem.thermo.mayer": {
        name: "Relation de Mayer",
        description: "Différence des capacités thermiques molaires d'un gaz parfait.",
        conditions: "Gaz parfait",
        variables: {
            C: { meaning: "Capacité thermique" },
            n: { meaning: "Quantité de matière" },
            R: { meaning: "Constante des gaz parfaits" },
        },
    },
    "chem.thermo.internal-energy-ideal": {
        name: "Variation de l'énergie interne d'un gaz parfait",
        description: "Énergie interne à partir de la variation de température.",
        conditions: "Gaz parfait ; C_v constant",
        variables: {
            U: { meaning: "Énergie interne" },
            n: { meaning: "Quantité de matière" },
            C: { meaning: "Capacité thermique molaire à volume constant" },
            T: { meaning: "Température" },
        },
    },
    "chem.thermo.enthalpy-ideal": {
        name: "Variation d'enthalpie d'un gaz parfait",
        description: "Enthalpie à partir de la variation de température.",
        conditions: "Gaz parfait ; C_p constant",
        variables: {
            H: { meaning: "Enthalpie" },
            n: { meaning: "Quantité de matière" },
            C: { meaning: "Capacité thermique molaire à pression constante" },
            T: { meaning: "Température" },
        },
    },
    "chem.thermo.adiabatic-tv": {
        name: "Relation adiabatique température-volume",
        description: "Variation de température dans un processus adiabatique réversible.",
        conditions: "Gaz parfait ; adiabatique réversible",
        variables: {
            T: { meaning: "Température" },
            V: { meaning: "Volume" },
            γ: { meaning: "Rapport des capacités thermiques" },
        },
    },
    "chem.thermo.universe-entropy": {
        name: "Entropie de l'univers",
        description: "Deuxième principe exprimé comme variation d'entropie totale.",
        conditions: "Un processus spontané a une entropie totale positive",
        variables: {
            S: { meaning: "Entropie" },
        },
    },
    "chem.thermo.fuel-cell-efficiency": {
        name: "Rendement d'une pile à combustible",
        description: "Travail électrique maximal par chaleur de combustion.",
        conditions: "Conversion électrochimique réversible",
        variables: {
            η: { meaning: "Rendement" },
            G: { meaning: "Énergie de Gibbs de réaction" },
            H: { meaning: "Enthalpie de réaction" },
        },
    },
    "chem.thermo.cop": {
        name: "Coefficient de performance",
        description: "Froid produit par unité de travail d'un réfrigérateur.",
        conditions: "Réfrigérateur ou pompe à chaleur réversible",
        variables: {
            Q: { meaning: "Chaleur retirée au réservoir froid" },
            W: { meaning: "Travail fourni" },
        },
    },
    "chem.thermo.born-haber": {
        name: "Cycle de Born-Haber",
        description: "Enthalpie de formation décomposée en étapes ioniques.",
        conditions: "Formation d'un solide ionique ; tous les termes par mole de motifs formulaire",
        variables: {
            H: { meaning: "Enthalpie" },
            I: { meaning: "Énergie d'ionisation" },
            D: { meaning: "Énergie de dissociation de liaison" },
            E: { meaning: "Affinité électronique" },
            U: { meaning: "Énergie réticulaire" },
        },
    },
    "chem.thermo.lattice-born-lande": {
        name: "Équation de Born-Landé",
        description: "Énergie réticulaire d'un cristal ionique.",
        conditions: "Modèle électrostatique ; exposant de répulsion n",
        variables: {
            U: { meaning: "Énergie réticulaire" },
            N: { meaning: "Constante d'Avogadro" },
            M: { meaning: "Constante de Madelung" },
            z: { meaning: "Nombre de charge" },
            e: { meaning: "Charge élémentaire" },
            ε: { meaning: "Permittivité du vide" },
            r: { meaning: "Distance interionique" },
            n: { meaning: "Exposant de Born" },
        },
    },
    "chem.thermo.dulong-petit": {
        name: "Loi de Dulong-Petit",
        description: "Capacité thermique molaire d'un solide à haute température.",
        conditions: "Limite classique ; température élevée",
        variables: {
            C: { meaning: "Capacité thermique molaire à volume constant" },
            R: { meaning: "Constante des gaz parfaits" },
        },
    },
    "chem.thermo.debye-heat-capacity": {
        name: "Capacité thermique de Debye",
        description: "Capacité thermique d'un solide à basse température.",
        conditions: "T très inférieur à la température de Debye",
        variables: {
            C: { meaning: "Capacité thermique" },
            n: { meaning: "Quantité de matière" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
            Θ: { meaning: "Température de Debye" },
        },
    },
    "chem.kin.integrated-zero": {
        name: "Loi intégrée d'ordre zéro",
        description: "Concentration au cours du temps pour l'ordre zéro.",
        conditions: "Cinétique d'ordre zéro",
        variables: {
            A: { meaning: "Concentration" },
            k: { meaning: "Constante de vitesse" },
            t: { meaning: "Temps" },
        },
    },
    "chem.kin.integrated-second": {
        name: "Loi intégrée du deuxième ordre",
        description: "Concentration au cours du temps pour l'ordre deux.",
        conditions: "Ordre deux par rapport à un seul réactif",
        variables: {
            A: { meaning: "Concentration" },
            k: { meaning: "Constante de vitesse" },
            t: { meaning: "Temps" },
        },
    },
    "chem.kin.arrhenius-two-point": {
        name: "Équation d'Arrhenius (deux points)",
        description: "Constantes de vitesse à deux températures.",
        conditions: "Énergie d'activation constante",
        variables: {
            k: { meaning: "Constante de vitesse" },
            E: { meaning: "Énergie d'activation" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
        },
    },
    "chem.kin.rate-stoichiometric": {
        name: "Vitesse de réaction à partir de la concentration",
        description: "Vitesse définie par la consommation d'un réactif.",
        conditions: "Volume réactionnel fermé",
        variables: {
            r: { meaning: "Vitesse de réaction" },
            a: { meaning: "Coefficient stœchiométrique" },
            A: { meaning: "Concentration du réactif" },
            t: { meaning: "Temps" },
        },
    },
    "chem.kin.steady-state": {
        name: "Intermédiaire en état stationnaire",
        description: "Concentration d'un intermédiaire réactif.",
        conditions: "Approximation de l'état stationnaire pour I",
        variables: {
            I: { meaning: "Concentration de l'intermédiaire" },
            k: { meaning: "Constante de vitesse" },
            S: { meaning: "Concentration du substrat" },
        },
    },
    "chem.kin.michaelis-menten": {
        name: "Équation de Michaelis-Menten",
        description: "Vitesse d'une réaction enzymatique.",
        conditions: "Substrat unique ; équilibre rapide",
        variables: {
            v: { meaning: "Vitesse de réaction" },
            V: { meaning: "Vitesse maximale" },
            S: { meaning: "Concentration du substrat" },
            K: { meaning: "Constante de Michaelis" },
        },
    },
    "chem.kin.lineweaver-burk": {
        name: "Représentation de Lineweaver-Burk",
        description: "Forme réciproque de Michaelis-Menten.",
        conditions: "Cinétique enzymatique à substrat unique",
        variables: {
            v: { meaning: "Vitesse de réaction" },
            K: { meaning: "Constante de Michaelis" },
            V: { meaning: "Vitesse maximale" },
            S: { meaning: "Concentration du substrat" },
        },
    },
    "chem.kin.relaxation-time": {
        name: "Temps de relaxation",
        description: "Relaxation d'un équilibre rapide.",
        conditions: "Petite perturbation de l'équilibre",
        variables: {
            τ: { meaning: "Temps de relaxation" },
            k: { meaning: "Constante de vitesse directe ou inverse" },
        },
    },
    "chem.kin.eyring": {
        name: "Équation d'Eyring",
        description: "Constante de vitesse selon la théorie de l'état de transition.",
        conditions: "Théorie de l'état de transition ; coefficient de transmission égal à 1",
        variables: {
            k: { meaning: "Constante de vitesse" },
            T: { meaning: "Température" },
            h: { meaning: "Constante de Planck" },
            G: { meaning: "Énergie d'activation de Gibbs" },
            R: { meaning: "Constante des gaz parfaits" },
        },
    },
    "chem.kin.eyring-hs": {
        name: "Paramètres d'activation d'Eyring",
        description: "Constante de vitesse à partir de l'enthalpie et de l'entropie d'activation.",
        conditions: "Théorie de l'état de transition",
        variables: {
            k: { meaning: "Constante de vitesse" },
            T: { meaning: "Température" },
            h: { meaning: "Constante de Planck" },
            S: { meaning: "Entropie d'activation" },
            R: { meaning: "Constante des gaz parfaits" },
            H: { meaning: "Enthalpie d'activation" },
        },
    },
    "chem.kin.smoluchowski": {
        name: "Constante de vitesse contrôlée par la diffusion",
        description: "Limite supérieure imposée par la diffusion.",
        conditions: "Réaction rapide ; réactifs sphériques",
        variables: {
            k: { meaning: "Constante de vitesse contrôlée par la diffusion" },
            R: { meaning: "Distance de réaction" },
            D: { meaning: "Coefficient de diffusion" },
            N: { meaning: "Constante d'Avogadro" },
        },
    },
    "chem.kin.stokes-einstein": {
        name: "Relation de Stokes-Einstein",
        description: "Coefficient de diffusion d'une particule sphérique.",
        conditions: "Suspension diluée ; condition de non-glissement",
        variables: {
            D: { meaning: "Coefficient de diffusion" },
            T: { meaning: "Température" },
            η: { meaning: "Viscosité dynamique" },
            r: { meaning: "Rayon de la particule" },
        },
    },
    "chem.kin.conversion": {
        name: "Taux de conversion",
        description: "Fraction de réactif consommée.",
        conditions: "Réactif unique",
        variables: {
            X: { meaning: "Taux de conversion" },
            A: { meaning: "Concentration" },
        },
    },
    "chem.kin.mean-lifetime": {
        name: "Durée de vie moyenne (premier ordre)",
        description: "Durée de vie moyenne d'une espèce qui se désintègre.",
        conditions: "Décroissance du premier ordre",
        variables: {
            τ: { meaning: "Durée de vie moyenne" },
            k: { meaning: "Constante de vitesse" },
        },
    },
    "chem.kin.equilibrium-rate": {
        name: "Équilibre à partir des constantes de vitesse",
        description: "Constante d'équilibre à partir des vitesses directe et inverse.",
        conditions: "Réactions élémentaires opposées",
        variables: {
            K: { meaning: "Constante d'équilibre" },
            k: { meaning: "Constante de vitesse directe ou inverse" },
        },
    },
    "chem.kin.appearance": {
        name: "Vitesse de formation d'un produit",
        description:
            "Vitesse de formation d'un produit à partir de la variation de sa concentration.",
        conditions: "Volume réactionnel fermé",
        variables: {
            r: { meaning: "Vitesse de formation" },
            b: { meaning: "Coefficient stœchiométrique" },
            B: { meaning: "Concentration du produit" },
            t: { meaning: "Temps" },
        },
    },
    "chem.eq.conjugate": {
        name: "Relation acide-base conjuguée",
        description: "Les constantes de l'acide et de sa base conjuguée sont liées.",
        conditions: "Solution aqueuse ; couple conjugué",
        variables: {
            K: { meaning: "Constante d'équilibre" },
        },
    },
    "chem.eq.pka": {
        name: "pKa",
        description: "Logarithme négatif de la constante d'acidité.",
        conditions: "Solution aqueuse diluée",
        variables: {
            K: { meaning: "Constante d'acidité" },
        },
    },
    "chem.eq.ph-poh": {
        name: "pH et pOH",
        description: "La somme de pH et pOH vaut pKw.",
        conditions: "Solution aqueuse à toute température",
        variables: {
            pH: { meaning: "Valeur de pH" },
            pOH: { meaning: "Valeur de pOH" },
            K: { meaning: "Produit ionique de l'eau" },
        },
    },
    "chem.eq.weak-acid-ph": {
        name: "pH d'un acide faible",
        description: "pH approximatif d'un acide faible monoprotique.",
        conditions: "Ka très inférieur à c ; autoionisation de l'eau négligée",
        variables: {
            pH: { meaning: "Valeur de pH" },
            K: { meaning: "Constante d'acidité" },
            c: { meaning: "Concentration analytique" },
        },
    },
    "chem.eq.weak-base-poh": {
        name: "pOH d'une base faible",
        description: "pOH approximatif d'une base faible.",
        conditions: "Kb très inférieur à c",
        variables: {
            pOH: { meaning: "Valeur de pOH" },
            K: { meaning: "Constante de basicité" },
            c: { meaning: "Concentration analytique" },
        },
    },
    "chem.eq.ostwald-dilution": {
        name: "Loi de dilution d'Ostwald",
        description: "Constante d'acidité à partir du degré de dissociation.",
        conditions: "Électrolyte faible",
        variables: {
            K: { meaning: "Constante d'acidité" },
            α: { meaning: "Degré de dissociation" },
            c: { meaning: "Concentration analytique" },
        },
    },
    "chem.eq.degree-dissociation": {
        name: "Degré de dissociation",
        description: "Fraction dissociée d'un acide faible.",
        conditions: "Acide faible ; petit α",
        variables: {
            α: { meaning: "Degré de dissociation" },
            K: { meaning: "Constante d'acidité" },
            c: { meaning: "Concentration analytique" },
        },
    },
    "chem.eq.percent-ionization": {
        name: "Pourcentage d'ionisation",
        description: "Fraction ionisée en pourcentage.",
        conditions: "Acide monoprotique",
        variables: {
            α: { meaning: "Pourcentage d'ionisation" },
            H: { meaning: "Concentration des ions hydrogène" },
            c: { meaning: "Concentration initiale" },
        },
    },
    "chem.eq.amphiprotic": {
        name: "pH d'une espèce amphiprotique",
        description: "pHi d'un sel amphiprotique.",
        conditions: "Concentrations grandes devant Ka",
        variables: {
            pH: { meaning: "Valeur de pH" },
            K: { meaning: "Constantes d'acidité successives" },
        },
    },
    "chem.eq.salt-weak-acid": {
        name: "pH d'un sel d'acide faible",
        description: "Hydrolyse de la base conjuguée.",
        conditions: "Solution aqueuse à 25 °C",
        variables: {
            pH: { meaning: "Valeur de pH" },
            K: { meaning: "Constante d'acidité de l'acide conjugué" },
            c: { meaning: "Concentration du sel" },
        },
    },
    "chem.eq.hydrolysis": {
        name: "Degré d'hydrolyse",
        description: "Fraction hydrolysée d'un sel.",
        conditions: "Sel d'un acide faible et d'une base forte",
        variables: {
            h: { meaning: "Degré d'hydrolyse" },
            K: { meaning: "Constante d'équilibre" },
            c: { meaning: "Concentration du sel" },
        },
    },
    "chem.eq.molar-solubility": {
        name: "Solubilité molaire d'un sel AB2",
        description: "Solubilité à partir du produit de solubilité.",
        conditions: "Solution saturée de AB₂",
        variables: {
            s: { meaning: "Solubilité molaire" },
            K: { meaning: "Produit de solubilité" },
        },
    },
    "chem.eq.ionic-strength": {
        name: "Force ionique",
        description: "Mesure du champ électrique en solution.",
        conditions: "Solution d'électrolyte",
        variables: {
            I: { meaning: "Force ionique" },
            c: { meaning: "Concentration" },
            z: { meaning: "Nombre de charge" },
            i: { meaning: "Indice de l'ion" },
        },
    },
    "chem.eq.debye-huckel": {
        name: "Loi limite de Debye-Hückel",
        description: "Coefficient d'activité moyen à faible concentration.",
        conditions: "Électrolyte très dilué ; 25 °C",
        variables: {
            γ: { meaning: "Coefficient d'activité moyen" },
            A: { meaning: "Constante de Debye-Hückel" },
            z: { meaning: "Nombre de charge" },
            I: { meaning: "Force ionique" },
        },
    },
    "chem.eq.activity": {
        name: "Activité",
        description: "Concentration effective d'une espèce.",
        conditions: "Solution réelle",
        variables: {
            a: { meaning: "Activité" },
            γ: { meaning: "Coefficient d'activité" },
            c: { meaning: "Concentration" },
        },
    },
    "chem.eq.mean-activity": {
        name: "Activité ionique moyenne",
        description: "Activité moyenne d'un électrolyte.",
        conditions: "Électrolyte fort",
        variables: {
            a: { meaning: "Activité moyenne" },
            γ: { meaning: "Coefficient d'activité moyen" },
            m: { meaning: "Molalité moyenne" },
        },
    },
    "chem.eq.kp-expression": {
        name: "Kp à partir des pressions partielles",
        description: "Constante d'équilibre sous forme de pressions.",
        conditions: "Pour aA + bB ⇌ cC + dD à l'équilibre",
        variables: {
            K: { meaning: "Constante d'équilibre" },
            P: { meaning: "Pression partielle" },
            A: { meaning: "Réactif A" },
            B: { meaning: "Réactif B" },
            C: { meaning: "Produit C" },
            D: { meaning: "Produit D" },
            a: { meaning: "Coefficient stœchiométrique" },
            b: { meaning: "Coefficient stœchiométrique" },
            c: { meaning: "Coefficient stœchiométrique" },
            d: { meaning: "Coefficient stœchiométrique" },
        },
    },
    "chem.eq.buffer-capacity": {
        name: "Pouvoir tampon",
        description: "Résistance d'un tampon aux variations de pH.",
        conditions: "Zone tampon",
        variables: {
            β: { meaning: "Pouvoir tampon" },
            n: { meaning: "Quantité d'acide fort ou de base forte ajoutée" },
            pH: { meaning: "Valeur de pH" },
        },
    },
    "chem.electro.cell-potential": {
        name: "Potentiel de cellule standard",
        description:
            "Force électromotrice de la cellule à partir des potentiels d'électrode standard.",
        conditions: "Conditions standard ; pile galvanique",
        variables: {
            E: { meaning: "Potentiel d'électrode standard" },
        },
    },
    "chem.electro.emf-k": {
        name: "Force électromotrice standard et constante d'équilibre",
        description: "Relie le potentiel de cellule à la constante d'équilibre.",
        conditions: "Cellule réversible à l'équilibre",
        variables: {
            E: { meaning: "Potentiel de cellule standard" },
            R: { meaning: "Constante des gaz parfaits" },
            T: { meaning: "Température" },
            n: { meaning: "Électrons échangés" },
            F: { meaning: "Constante de Faraday" },
            K: { meaning: "Constante d'équilibre" },
        },
    },
    "chem.electro.nernst-25": {
        name: "Équation de Nernst à 25 °C",
        description: "Forme pratique de l'équation de Nernst.",
        conditions: "25 °C ; cellule réversible",
        variables: {
            E: { meaning: "Potentiel de cellule" },
            n: { meaning: "Électrons échangés" },
            Q: { meaning: "Quotient de réaction" },
        },
    },
    "chem.electro.charge-current": {
        name: "Charge à partir du courant",
        description: "Charge électrique débitée à courant constant.",
        conditions: "Courant constant",
        variables: {
            Q: { meaning: "Charge" },
            I: { meaning: "Intensité du courant" },
            t: { meaning: "Temps" },
        },
    },
    "chem.electro.charge-moles": {
        name: "Charge et électrons",
        description: "Charge transportée par mole d'électrons.",
        conditions: "Électrolyse quantitative",
        variables: {
            Q: { meaning: "Charge" },
            n: { meaning: "Quantité d'électrons" },
            F: { meaning: "Constante de Faraday" },
        },
    },
    "chem.electro.electrolysis-time": {
        name: "Durée de l'électrolyse",
        description: "Temps nécessaire pour faire passer une charge donnée à courant constant.",
        conditions: "Courant constant ; rendement faradique de 100 %",
        variables: {
            t: { meaning: "Temps" },
            n: { meaning: "Quantité d'électrons" },
            F: { meaning: "Constante de Faraday" },
            I: { meaning: "Intensité du courant" },
        },
    },
    "chem.electro.electric-work": {
        name: "Travail électrique",
        description: "Travail fourni par une cellule électrochimique.",
        conditions: "Cellule réversible",
        variables: {
            W: { meaning: "Travail électrique" },
            n: { meaning: "Électrons échangés" },
            F: { meaning: "Constante de Faraday" },
            E: { meaning: "Potentiel de cellule" },
        },
    },
    "chem.electro.ionic-conductivity": {
        name: "Conductivité à partir des mobilités ioniques",
        description: "Contribution cumulée de tous les ions.",
        conditions: "Électrolyte dilué ; dissociation complète",
        variables: {
            κ: { meaning: "Conductivité" },
            z: { meaning: "Nombre de charge" },
            u: { meaning: "Mobilité ionique" },
            F: { meaning: "Constante de Faraday" },
            c: { meaning: "Concentration" },
            i: { meaning: "Indice de l'ion" },
        },
    },
    "chem.electro.conductivity": {
        name: "Conductivité",
        description: "Conductance normalisée par la géométrie de la cellule.",
        conditions: "Champ uniforme ; électrolyte totalement dissocié",
        variables: {
            κ: { meaning: "Conductivité" },
            G: { meaning: "Conductance" },
            l: { meaning: "Distance entre les électrodes" },
            A: { meaning: "Surface de l'électrode" },
        },
    },
    "chem.electro.molar-conductivity": {
        name: "Conductivité molaire",
        description: "Conductivité par unité de concentration.",
        conditions: "Solution d'électrolyte",
        variables: {
            Λ: { meaning: "Conductivité molaire" },
            κ: { meaning: "Conductivité" },
            c: { meaning: "Concentration" },
        },
    },
    "chem.electro.degree-dissociation-conductivity": {
        name: "Degré de dissociation à partir de la conductivité",
        description: "Fraction dissociée d'un électrolyte faible.",
        conditions: "Électrolyte faible ; conductivité limite connue",
        variables: {
            α: { meaning: "Degré de dissociation" },
            Λ: { meaning: "Conductivité molaire" },
        },
    },
    "chem.electro.kohlrausch": {
        name: "Loi de Kohlrausch",
        description: "Conductivité molaire limite à partir des valeurs ioniques.",
        conditions: "Dilution infinie",
        variables: {
            Λ: { meaning: "Conductivité molaire limite" },
            ν: { meaning: "Nombre d'ions par motif formulaire" },
            λ: { meaning: "Conductivité ionique limite" },
        },
    },
    "chem.electro.transport-number": {
        name: "Nombre de transport",
        description: "Fraction du courant transportée par le cation.",
        conditions: "Électrolyte binaire",
        variables: {
            t: { meaning: "Nombre de transport" },
            λ: { meaning: "Conductivité ionique" },
        },
    },
    "chem.electro.ionic-mobility": {
        name: "Mobilité ionique",
        description: "Vitesse de dérive par unité de champ électrique.",
        conditions: "Régime linéaire ; solution diluée",
        variables: {
            u: { meaning: "Mobilité ionique" },
            v: { meaning: "Vitesse de dérive" },
            E: { meaning: "Champ électrique" },
        },
    },
    "chem.electro.power": {
        name: "Puissance électrique",
        description: "Puissance fournie par une cellule.",
        conditions: "Courant et potentiel constants",
        variables: {
            P: { meaning: "Puissance" },
            I: { meaning: "Intensité du courant" },
            E: { meaning: "Potentiel de cellule" },
        },
    },
    "chem.electro.equivalent": {
        name: "Équivalent électrochimique",
        description: "Masse déposée par unité de charge.",
        conditions: "Électrolyse quantitative",
        variables: {
            k: { meaning: "Équivalent électrochimique" },
            M: { meaning: "Masse molaire" },
            n: { meaning: "Électrons par ion" },
            F: { meaning: "Constante de Faraday" },
        },
    },
    "chem.electro.faraday-efficiency": {
        name: "Rendement faradique",
        description: "Fraction de la charge qui produit le produit souhaité.",
        conditions: "Réactions d'électrode concurrentes possibles",
        variables: {
            η: { meaning: "Rendement faradique" },
            m: { meaning: "Masse" },
        },
    },
    "chem.quant.planck-einstein": {
        name: "Relation de Planck-Einstein",
        description: "Énergie du photon à partir de la fréquence.",
        conditions: "Photon unique",
        variables: {
            E: { meaning: "Énergie" },
            h: { meaning: "Constante de Planck" },
            ν: { meaning: "Fréquence" },
        },
    },
    "chem.spec.molar-refraction": {
        name: "Réfraction molaire",
        description: "Réfraction molaire de Lorentz-Lorenz.",
        conditions: "Milieu isotrope ; raie D du sodium",
        variables: {
            R: { meaning: "Réfraction molaire" },
            n: { meaning: "Indice de réfraction" },
            M: { meaning: "Masse molaire" },
            ρ: { meaning: "Masse volumique" },
        },
    },
    "chem.quant.hellmann-feynman": {
        name: "Théorème de Hellmann-Feynman",
        description: "Dérivée de l'énergie par rapport à un paramètre.",
        conditions: "Fonction propre normalisée exacte",
        variables: {
            E: { meaning: "Énergie" },
            λ: { meaning: "Paramètre de perturbation" },
            ψ: { meaning: "Fonction d'onde" },
            H: { meaning: "Hamiltonien" },
        },
    },
    "chem.quant.heisenberg": {
        name: "Principe d'incertitude de Heisenberg",
        description: "Borne inférieure pour la dispersion position-quantité de mouvement.",
        conditions: "État quantique quelconque",
        variables: {
            x: { meaning: "Position" },
            p: { meaning: "Quantité de mouvement" },
        },
    },
    "chem.quant.hydrogen-degeneracy": {
        name: "Dégénérescence des niveaux de l'hydrogène",
        description: "Nombre d'orbitales dans la couche n, spin compris.",
        conditions: "Atome hydrogénoïde ; pas de champ extérieur",
        variables: {
            g: { meaning: "Dégénérescence" },
            n: { meaning: "Nombre quantique principal" },
        },
    },
    "chem.quant.harmonic-oscillator": {
        name: "Oscillateur harmonique",
        description: "Niveaux d'énergie de vibration.",
        conditions: "Potentiel parabolique",
        variables: {
            E: { meaning: "Énergie" },
            n: { meaning: "Nombre quantique de vibration" },
            ω: { meaning: "Pulsation" },
        },
    },
    "chem.quant.rydberg": {
        name: "Formule de Rydberg",
        description: "Longueurs d'onde d'émission de l'hydrogène.",
        conditions: "Atome hydrogénoïde ; n₂ > n₁",
        variables: {
            λ: { meaning: "Longueur d'onde" },
            R: { meaning: "Constante de Rydberg" },
            n: { meaning: "Nombre quantique principal" },
        },
    },
    "chem.quant.bohr-radius": {
        name: "Rayon de Bohr",
        description: "Rayon électronique le plus probable dans l'hydrogène.",
        conditions: "Atome d'hydrogène ; non relativiste",
        variables: {
            a: { meaning: "Rayon de Bohr" },
            ε: { meaning: "Permittivité du vide" },
            m: { meaning: "Masse de l'électron" },
            e: { meaning: "Charge élémentaire" },
        },
    },
    "chem.quant.rotational-levels": {
        name: "Niveaux du rotateur rigide",
        description: "Niveaux d'énergie de rotation d'une molécule diatomique.",
        conditions: "Rotateur rigide",
        variables: {
            E: { meaning: "Énergie" },
            I: { meaning: "Moment d'inertie" },
            J: { meaning: "Nombre quantique de rotation" },
        },
    },
    "chem.quant.angular-momentum": {
        name: "Moment angulaire orbital",
        description: "Carré du module du moment angulaire orbital.",
        conditions: "Potentiel central",
        variables: {
            L: { meaning: "Moment angulaire" },
            l: { meaning: "Nombre quantique de moment angulaire" },
        },
    },
    "chem.quant.angular-z": {
        name: "Composante z du moment angulaire",
        description: "Projection du moment angulaire sur z.",
        conditions: "Potentiel central ; projection quantifiée",
        variables: {
            L: { meaning: "Moment angulaire" },
            m: { meaning: "Nombre quantique magnétique" },
        },
    },
    "chem.quant.kinetic-operator": {
        name: "Opérateur d'énergie cinétique",
        description: "Opérateur quantique de l'énergie cinétique.",
        conditions: "Représentation en position",
        variables: {
            T: { meaning: "Opérateur d'énergie cinétique" },
            m: { meaning: "Masse de la particule" },
        },
    },
    "chem.quant.ehrenfest": {
        name: "Théorème d'Ehrenfest",
        description: "Évolution d'une valeur moyenne.",
        conditions: "Observable sans dépendance explicite au temps",
        variables: {
            A: { meaning: "Observable" },
            t: { meaning: "Temps" },
            H: { meaning: "Hamiltonien" },
        },
    },
    "chem.quant.expectation": {
        name: "Valeur moyenne",
        description: "Résultat moyen de la mesure de l'observable A.",
        conditions: "État normalisé",
        variables: {
            A: { meaning: "Observable" },
            ψ: { meaning: "Fonction d'onde normalisée" },
        },
    },
    "chem.quant.normalization": {
        name: "Normalisation de la fonction d'onde",
        description: "La probabilité totale vaut un.",
        conditions: "État lié",
        variables: {
            ψ: { meaning: "Fonction d'onde" },
            τ: { meaning: "Élément de volume" },
        },
    },
    "chem.quant.lcao": {
        name: "Orbitale moléculaire LCAO",
        description: "Orbitale moléculaire à partir d'orbitales atomiques.",
        conditions: "Deux fonctions de base",
        variables: {
            ψ: { meaning: "Orbitale moléculaire" },
            c: { meaning: "Coefficient" },
            φ: { meaning: "Orbitale atomique" },
        },
    },
    "chem.quant.variational": {
        name: "Principe variationnel",
        description: "L'énergie d'essai fournit une borne supérieure de l'état fondamental.",
        conditions: "Fonction d'essai normalisée quelconque",
        variables: {
            E: { meaning: "Énergie" },
        },
    },
    "chem.quant.slater-determinant": {
        name: "Déterminant de Slater",
        description: "Fonction d'onde antisymétrique à plusieurs électrons.",
        conditions: "Fermions ; spin-orbitales orthonormées",
        variables: {
            Ψ: { meaning: "Fonction d'onde à plusieurs électrons" },
            N: { meaning: "Nombre d'électrons" },
            χ: { meaning: "Spin-orbitale" },
            x: { meaning: "Coordonnées électroniques" },
        },
    },
    "chem.quant.tunneling": {
        name: "Probabilité d'effet tunnel",
        description: "Transmission à travers une barrière rectangulaire.",
        conditions: "Approximation WKB ; barrière épaisse",
        variables: {
            T: { meaning: "Probabilité de transmission" },
            κ: { meaning: "Constante de décroissance dans la barrière" },
            L: { meaning: "Largeur de la barrière" },
        },
    },
    "chem.quant.photoelectric": {
        name: "Effet photoélectrique",
        description: "Énergie cinétique d'un électron éjecté.",
        conditions: "Photon unique ; surface métallique",
        variables: {
            E: { meaning: "Énergie cinétique maximale" },
            h: { meaning: "Constante de Planck" },
            ν: { meaning: "Fréquence du photon" },
            Φ: { meaning: "Travail d'extraction" },
        },
    },
    "chem.quant.einstein-a-coefficient": {
        name: "Coefficient A d'Einstein",
        description: "Émission spontanée à partir du coefficient d'émission stimulée.",
        conditions: "Champ de rayonnement isotrope",
        variables: {
            A: { meaning: "Coefficient d'émission spontanée" },
            h: { meaning: "Constante de Planck" },
            ν: { meaning: "Fréquence de transition" },
            c: { meaning: "Vitesse de la lumière" },
            B: { meaning: "Coefficient d'émission stimulée" },
        },
    },
    "chem.spec.beer-lambert": {
        name: "Loi de Beer-Lambert",
        description: "Absorbance proportionnelle à la concentration et au trajet optique.",
        conditions: "Solution diluée ; lumière monochromatique",
        variables: {
            A: { meaning: "Absorbance" },
            ε: { meaning: "Coefficient d'absorption molaire" },
            c: { meaning: "Concentration" },
            l: { meaning: "Trajet optique" },
        },
    },
    "chem.spec.transmittance": {
        name: "Transmittance",
        description: "Fraction de lumière transmise.",
        conditions: "Domaine de Beer-Lambert",
        variables: {
            T: { meaning: "Transmittance" },
            A: { meaning: "Absorbance" },
        },
    },
    "chem.spec.absorbance": {
        name: "Absorbance à partir de l'intensité",
        description: "Absorbance à partir des intensités incidente et transmise.",
        conditions: "Diffusion négligeable",
        variables: {
            A: { meaning: "Absorbance" },
            I: { meaning: "Intensité transmise" },
            I_0: { meaning: "Intensité incidente" },
        },
    },
    "chem.spec.wavenumber": {
        name: "Nombre d'onde",
        description: "Inverse de la longueur d'onde.",
        conditions: "Rayonnement quelconque",
        variables: {
            ν: { meaning: "Nombre d'onde" },
            λ: { meaning: "Longueur d'onde" },
        },
    },
    "chem.spec.frequency-wavelength": {
        name: "Fréquence et longueur d'onde",
        description: "Fréquence d'un rayonnement électromagnétique.",
        conditions: "Vide ou air",
        variables: {
            ν: { meaning: "Fréquence" },
            c: { meaning: "Vitesse de la lumière" },
            λ: { meaning: "Longueur d'onde" },
        },
    },
    "chem.spec.energy-wavenumber": {
        name: "Énergie à partir du nombre d'onde",
        description: "Énergie du photon exprimée par le nombre d'onde.",
        conditions: "Photon unique",
        variables: {
            E: { meaning: "Énergie" },
            h: { meaning: "Constante de Planck" },
            c: { meaning: "Vitesse de la lumière" },
            ν: { meaning: "Nombre d'onde" },
        },
    },
    "chem.spec.rotational-constant": {
        name: "Constante rotationnelle",
        description: "Constante rotationnelle d'une molécule diatomique.",
        conditions: "Rotateur rigide",
        variables: {
            B: { meaning: "Constante rotationnelle" },
            h: { meaning: "Constante de Planck" },
            I: { meaning: "Moment d'inertie" },
            c: { meaning: "Vitesse de la lumière" },
        },
    },
    "chem.spec.rotational-spacing": {
        name: "Écart entre raies de rotation",
        description: "Écart entre raies de rotation micro-ondes.",
        conditions: "Rotateur rigide ; domaine micro-ondes",
        variables: {
            ν: { meaning: "Nombre d'onde" },
            B: { meaning: "Constante rotationnelle" },
        },
    },
    "chem.spec.vibrational-frequency": {
        name: "Fréquence de vibration",
        description: "Vibration fondamentale d'une molécule diatomique.",
        conditions: "Oscillateur harmonique",
        variables: {
            ν: { meaning: "Nombre d'onde de vibration" },
            c: { meaning: "Vitesse de la lumière" },
            k: { meaning: "Constante de force" },
            μ: { meaning: "Masse réduite" },
        },
    },
    "chem.quant.translational-partition": {
        name: "Fonction de partition de translation",
        description: "États de translation d'une particule dans le volume V.",
        conditions: "Gaz parfait ; limite des hautes températures",
        variables: {
            q: { meaning: "Fonction de partition" },
            m: { meaning: "Masse de la particule" },
            k: { meaning: "Constante de Boltzmann" },
            T: { meaning: "Température" },
            h: { meaning: "Constante de Planck" },
            V: { meaning: "Volume" },
        },
    },
    "chem.spec.nmr-shift": {
        name: "Déplacement chimique RMN",
        description: "Déplacement chimique en parties par million.",
        conditions: "Composé de référence tel que le TMS",
        variables: {
            δ: { meaning: "Déplacement chimique" },
            ν: { meaning: "Fréquence de résonance" },
        },
    },
    "chem.spec.larmor": {
        name: "Fréquence de Larmor",
        description: "Fréquence de précession dans un champ magnétique.",
        conditions: "Noyau isolé",
        variables: {
            ν: { meaning: "Fréquence de Larmor" },
            γ: { meaning: "Rapport gyromagnétique" },
            B: { meaning: "Densité de flux magnétique" },
        },
    },
    "chem.spec.nmr-energy": {
        name: "Énergie de transition RMN",
        description: "Dédoublement énergétique entre états de spin nucléaire.",
        conditions: "Noyau de spin ½",
        variables: {
            E: { meaning: "Énergie" },
            γ: { meaning: "Rapport gyromagnétique" },
            B: { meaning: "Densité de flux magnétique" },
        },
    },
    "chem.spec.raman-shift": {
        name: "Déplacement Raman",
        description: "Différence de nombre d'onde dans la diffusion Raman.",
        conditions: "Raies Stokes ou anti-Stokes",
        variables: {
            ν: { meaning: "Nombre d'onde" },
        },
    },
    "chem.spec.resolving-power": {
        name: "Pouvoir de résolution",
        description: "Aptitude à séparer des masses voisines.",
        conditions: "Spectrométrie de masse",
        variables: {
            R: { meaning: "Pouvoir de résolution" },
            m: { meaning: "Rapport masse sur charge" },
        },
    },
    "chem.spec.quantum-yield": {
        name: "Rendement quantique de fluorescence",
        description: "Photons émis par photon absorbé.",
        conditions: "Excitation en régime stationnaire ; pas d'extinction",
        variables: {
            Φ: { meaning: "Rendement quantique" },
            k: { meaning: "Constante de vitesse" },
        },
    },
    "chem.spec.stern-volmer": {
        name: "Équation de Stern-Volmer",
        description: "Extinction de fluorescence par un désactivateur.",
        conditions: "Extinction dynamique ; un seul fluorophore",
        variables: {
            I: { meaning: "Intensité de fluorescence" },
            K: { meaning: "Constante de Stern-Volmer" },
            Q: { meaning: "Concentration du désactivateur" },
        },
    },
    "chem.spec.anharmonic-oscillator": {
        name: "Oscillateur anharmonique",
        description: "Niveaux d'énergie de vibration de type Morse.",
        conditions: "Molécule diatomique ; potentiel de Morse",
        variables: {
            E: { meaning: "Énergie" },
            ω: { meaning: "Pulsation" },
            v: { meaning: "Nombre quantique de vibration" },
            x: { meaning: "Constante d'anharmonicité" },
        },
    },
    "chem.org.alkane-combustion": {
        name: "Combustion complète d'un alcane",
        description: "Combustion équilibrée d'un hydrocarbure saturé.",
        conditions: "Combustion complète ; oxygène en excès",
        variables: {
            n: { meaning: "Nombre d'atomes de carbone" },
        },
    },
    "chem.org.combustion-general": {
        name: "Combustion d'un hydrocarbure",
        description: "Équation de combustion équilibrée générale.",
        conditions: "Combustion complète",
        variables: {
            x: { meaning: "Nombre d'atomes de carbone" },
            y: { meaning: "Nombre d'atomes d'hydrogène" },
        },
    },
    "chem.org.alcohol-combustion": {
        name: "Combustion d'un alcool primaire",
        description: "Combustion équilibrée d'un alcool saturé.",
        conditions: "Combustion complète",
        variables: {
            n: { meaning: "Nombre d'atomes de carbone" },
        },
    },
    "chem.org.esterification": {
        name: "Estérification de Fischer",
        description: "Formation d'ester catalysée par un acide.",
        conditions: "Catalyseur acide ; réaction d'équilibre",
        variables: {
            R: { meaning: "Groupe alkyle ou acyle" },
        },
    },
    "chem.org.saponification": {
        name: "Saponification",
        description: "Hydrolyse basique d'un ester.",
        conditions: "Base aqueuse ; irréversible",
        variables: {
            R: { meaning: "Groupe alkyle ou acyle" },
        },
    },
    "chem.org.hydrogenation": {
        name: "Hydrogénation d'un alcène",
        description: "Addition d'hydrogène sur une double liaison.",
        conditions: "Catalyseur métallique ; addition syn",
        variables: {
            n: { meaning: "Nombre d'atomes de carbone" },
        },
    },
    "chem.org.halogenation": {
        name: "Halogénation radicalaire d'un alcane",
        description: "Substitution de l'hydrogène par un halogène.",
        conditions: "Lumière ultraviolette ; chaîne radicalaire",
        variables: {
            R: { meaning: "Groupe alkyle" },
            X: { meaning: "Atome d'halogène" },
        },
    },
    "chem.org.alcohol-oxidation": {
        name: "Oxydation d'un alcool primaire",
        description: "Formation d'un aldéhyde.",
        conditions: "Oxydant doux ; aldéhyde isolé",
        variables: {
            R: { meaning: "Groupe alkyle" },
        },
    },
    "chem.org.aldehyde-oxidation": {
        name: "Oxydation d'un aldéhyde",
        description: "Formation d'un acide carboxylique.",
        conditions: "Oxydant fort ; acide aqueux",
        variables: {
            R: { meaning: "Groupe alkyle" },
        },
    },
    "chem.org.nitration": {
        name: "Nitration d'un arène",
        description: "Substitution aromatique électrophile.",
        conditions: "Mélange sulfonitrique ; ion nitronium électrophile",
        variables: {
            Ar: { meaning: "Groupe aryle" },
        },
    },
    "chem.org.friedel-crafts": {
        name: "Alkylation de Friedel-Crafts",
        description: "Alkylation d'un noyau aromatique.",
        conditions: "Catalyseur acide de Lewis ; intermédiaire carbocation",
        variables: {
            Ar: { meaning: "Groupe aryle" },
            R: { meaning: "Groupe alkyle" },
        },
    },
    "chem.org.grignard": {
        name: "Addition de Grignard sur un aldéhyde",
        description: "Formation d'une liaison carbone-carbone.",
        conditions: "Éther anhydre ; traitement acide ensuite",
        variables: {
            R: { meaning: "Groupe alkyle" },
            X: { meaning: "Atome d'halogène" },
        },
    },
    "chem.org.hydrohalogenation": {
        name: "Hydrohalogénation d'un alcène",
        description: "Addition d'halogénure d'hydrogène.",
        conditions: "Régiochimie de Markovnikov",
        variables: {
            n: { meaning: "Nombre d'atomes de carbone" },
            X: { meaning: "Atome d'halogène" },
        },
    },
    "chem.org.dehydration": {
        name: "Déshydratation d'un alcool",
        description: "Élimination d'eau conduisant à un alcène.",
        conditions: "Acide fort ; chauffage",
        variables: {
            n: { meaning: "Nombre d'atomes de carbone" },
        },
    },
    "chem.org.neutralization": {
        name: "Neutralisation d'un acide polyprotique",
        description: "Réaction acido-basique complète.",
        conditions: "Base forte ; neutralisation complète",
        variables: {
            n: { meaning: "Nombre de protons acides" },
            A: { meaning: "Anion de l'acide" },
        },
    },
    "chem.org.amine-formation": {
        name: "Formation d'une amine à partir d'un halogénure",
        description: "Substitution nucléophile par l'ammoniac.",
        conditions: "Ammoniac en excès ; S_N2",
        variables: {
            R: { meaning: "Groupe alkyle" },
            X: { meaning: "Atome d'halogène" },
        },
    },
    "chem.org.nitrile-hydrolysis": {
        name: "Hydrolyse d'un nitrile",
        description: "Nitrile en acide carboxylique.",
        conditions: "Hydrolyse acide ou basique ; chauffage",
        variables: {
            R: { meaning: "Groupe alkyle" },
        },
    },
    "chem.org.polymerization": {
        name: "Polymérisation par addition de l'éthène",
        description: "Formation du polyéthylène.",
        conditions: "Initiateur radicalaire ou de coordination",
        variables: {
            n: { meaning: "Degré de polymérisation" },
        },
    },
    "chem.org.cracking": {
        name: "Craquage thermique",
        description: "Craquage d'un alcane long en alcanes plus courts.",
        conditions: "Température élevée ; mécanisme radicalaire",
        variables: {
            n: { meaning: "Atomes de carbone dans le réactif" },
            m: { meaning: "Atomes de carbone dans l'alcane produit" },
        },
    },
    "chem.nuc.alpha-decay": {
        name: "Désintégration alpha",
        description: "Émission d'une particule alpha.",
        conditions: "Nucléide lourd ; conservation de A et Z",
        variables: {
            A: { meaning: "Nombre de masse" },
            Z: { meaning: "Numéro atomique" },
            α: { meaning: "Particule alpha" },
        },
    },
    "chem.nuc.beta-minus": {
        name: "Désintégration bêta moins",
        description: "Un neutron se transforme en proton.",
        conditions: "Nucléide riche en neutrons",
        variables: {
            A: { meaning: "Nombre de masse" },
            Z: { meaning: "Numéro atomique" },
            ν: { meaning: "Antineutrino électronique" },
        },
    },
    "chem.nuc.beta-plus": {
        name: "Désintégration bêta plus",
        description: "Un proton se transforme en neutron.",
        conditions: "Nucléide riche en protons ; nécessite Q > 1.022 MeV",
        variables: {
            A: { meaning: "Nombre de masse" },
            Z: { meaning: "Numéro atomique" },
            ν: { meaning: "Neutrino électronique" },
        },
    },
    "chem.nuc.gamma-decay": {
        name: "Désintégration gamma",
        description: "Désexcitation d'un noyau excité.",
        conditions: "État excité ; A et Z inchangés",
        variables: {
            A: { meaning: "Nombre de masse" },
            Z: { meaning: "Numéro atomique" },
            γ: { meaning: "Photon gamma" },
        },
    },
    "chem.nuc.electron-capture": {
        name: "Capture électronique",
        description: "Électron de cœur capturé par le noyau.",
        conditions: "En compétition avec la désintégration bêta plus",
        variables: {
            A: { meaning: "Nombre de masse" },
            Z: { meaning: "Numéro atomique" },
            ν: { meaning: "Neutrino électronique" },
        },
    },
    "chem.nuc.alpha-energy": {
        name: "Énergie cinétique de la particule alpha",
        description: "Énergie cinétique de la particule alpha émise.",
        conditions: "Désintégration à deux corps ; noyau père au repos",
        variables: {
            E: { meaning: "Énergie cinétique de la particule alpha" },
            Q: { meaning: "Valeur Q de la désintégration" },
            A: { meaning: "Nombre de masse du noyau père" },
        },
    },
    "chem.nuc.radioactive-power": {
        name: "Puissance radioactive",
        description: "Énergie libérée par unité de temps par une source.",
        conditions: "Activité et énergie de désintégration constantes",
        variables: {
            P: { meaning: "Puissance" },
            A: { meaning: "Activité" },
            E: { meaning: "Énergie par désintégration" },
        },
    },
    "chem.nuc.mass-defect": {
        name: "Défaut de masse",
        description: "Différence de masse entre les nucléons et le noyau.",
        conditions: "Noyau isolé ; énergie de liaison négligée",
        variables: {
            m: { meaning: "Masse du nucléon" },
            Z: { meaning: "Nombre de protons" },
            N: { meaning: "Nombre de neutrons" },
            M: { meaning: "Masse du noyau" },
        },
    },
    "chem.nuc.binding-energy": {
        name: "Énergie de liaison nucléaire",
        description: "Énergie de liaison par nucléon à partir du défaut de masse.",
        conditions: "Noyau au repos",
        variables: {
            E: { meaning: "Énergie de liaison" },
            A: { meaning: "Nombre de masse" },
            m: { meaning: "Défaut de masse" },
            c: { meaning: "Vitesse de la lumière" },
        },
    },
    "chem.nuc.q-value": {
        name: "Valeur Q d'une réaction nucléaire",
        description: "Énergie libérée lors d'une réaction nucléaire.",
        conditions: "Masses au repos ; Q > 0 pour les réactions exothermiques",
        variables: {
            Q: { meaning: "Valeur Q" },
            m: { meaning: "Masse" },
            c: { meaning: "Vitesse de la lumière" },
        },
    },
    "chem.nuc.pair-production-threshold": {
        name: "Seuil de création de paires",
        description: "Énergie minimale d'un photon pour créer une paire électron-positon.",
        conditions: "Photon dans le champ d'un noyau lourd ; 1.022 MeV",
        variables: {
            E: { meaning: "Énergie de seuil" },
            m: { meaning: "Masse de l'électron" },
            c: { meaning: "Vitesse de la lumière" },
        },
    },
    "chem.nuc.gamma-attenuation": {
        name: "Atténuation gamma",
        description: "Intensité du rayonnement gamma à travers la matière.",
        conditions: "Géométrie de faisceau étroit",
        variables: {
            I: { meaning: "Intensité transmise" },
            μ: { meaning: "Coefficient d'atténuation linéique" },
            x: { meaning: "Épaisseur de l'absorbeur" },
        },
    },
    "chem.nuc.half-value-layer": {
        name: "Couche de demi-atténuation",
        description: "Épaisseur qui divise par deux l'intensité du rayonnement.",
        conditions: "Géométrie de faisceau étroit",
        variables: {
            x: { meaning: "Épaisseur de demi-atténuation" },
            μ: { meaning: "Coefficient d'atténuation linéique" },
        },
    },
    "chem.nuc.equivalent-dose": {
        name: "Dose équivalente",
        description: "Pondération biologique de la dose selon le type de rayonnement.",
        conditions: "Radioprotection",
        variables: {
            H: { meaning: "Dose équivalente" },
            D: { meaning: "Dose absorbée" },
            w: { meaning: "Facteur de pondération du rayonnement" },
            R: { meaning: "Type de rayonnement" },
        },
    },
    "chem.nuc.fusion-dt": {
        name: "Fusion deutérium-tritium",
        description: "Réaction de fusion principale dans les tokamaks.",
        conditions: "Q = 17.6 MeV ; conditions de plasma requises",
        variables: {
            E: { meaning: "Énergie libérée" },
        },
    },
    "chem.nuc.effective-half-life": {
        name: "Demi-vie effective",
        description: "Combine la décroissance physique et l'élimination biologique.",
        conditions: "Élimination du premier ordre",
        variables: {
            t: { meaning: "Demi-vie" },
        },
    },
    "chem.nuc.specific-activity": {
        name: "Activité spécifique",
        description: "Activité par unité de masse d'un radionucléide.",
        conditions: "Radionucléide sans entraîneur",
        variables: {
            a: { meaning: "Activité spécifique" },
            λ: { meaning: "Constante de désintégration" },
            N: { meaning: "Constante d'Avogadro" },
            M: { meaning: "Masse molaire" },
        },
    },
};

export default { locale, formulas };
