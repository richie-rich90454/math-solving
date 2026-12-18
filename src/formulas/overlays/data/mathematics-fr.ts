import type { FormulaOverlay, OverlayLocale } from "../types.js";

const locale: OverlayLocale = "fr";

const formulas: Record<string, FormulaOverlay> = {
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
    "math.algebra.binomial-square": {
        name: "Carré d'un binôme",
        description: "Développement d'une somme au carré.",
        conditions: "Vrai dans tout anneau commutatif",
        variables: {
            a: { meaning: "Premier terme" },
            b: { meaning: "Deuxième terme" },
        },
    },
    "math.algebra.difference-squares": {
        name: "Différence de carrés",
        description: "Factorisation d'une différence de deux carrés.",
        conditions: "Vrai dans tout anneau commutatif",
        variables: {
            a: { meaning: "Premier terme" },
            b: { meaning: "Deuxième terme" },
        },
    },
    "math.algebra.cube-sum": {
        name: "Cube d'une somme",
        description: "Développement d'une somme au cube.",
        conditions: "Vrai dans tout anneau commutatif",
        variables: {
            a: { meaning: "Premier terme" },
            b: { meaning: "Deuxième terme" },
        },
    },
    "math.algebra.log-product": {
        name: "Logarithme d'un produit",
        description: "Un produit devient une somme de logarithmes.",
        conditions: "b > 0, b \\neq 1, x > 0, y > 0",
        variables: {
            b: { meaning: "Base" },
            x: { meaning: "Premier facteur" },
            y: { meaning: "Deuxième facteur" },
        },
    },
    "math.algebra.log-quotient": {
        name: "Logarithme d'un quotient",
        description: "Un quotient devient une différence de logarithmes.",
        conditions: "b > 0, b \\neq 1, x > 0, y > 0",
        variables: {
            b: { meaning: "Base" },
            x: { meaning: "Numérateur" },
            y: { meaning: "Dénominateur" },
        },
    },
    "math.algebra.log-power": {
        name: "Logarithme d'une puissance",
        description: "Un exposant passe devant le logarithme.",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "Base" },
            x: { meaning: "Argument" },
            n: { meaning: "Exposant" },
        },
    },
    "math.algebra.change-of-base": {
        name: "Changement de base du logarithme",
        description: "Convertit un logarithme dans une autre base.",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "Base d'origine" },
            x: { meaning: "Argument" },
        },
    },
    "math.algebra.arithmetic-sequence": {
        name: "Suite arithmétique",
        description: "n-ième terme d'une suite arithmétique.",
        conditions: "n \\geq 1 entier",
        variables: {
            a: { meaning: "Premier terme" },
            d: { meaning: "Différence commune" },
            n: { meaning: "Indice du terme" },
        },
    },
    "math.algebra.geometric-sequence": {
        name: "Suite géométrique",
        description: "n-ième terme d'une suite géométrique.",
        conditions: "n \\geq 1 entier",
        variables: {
            a: { meaning: "Premier terme" },
            r: { meaning: "Raison" },
            n: { meaning: "Indice du terme" },
        },
    },
    "math.algebra.arithmetic-series": {
        name: "Somme d'une suite arithmétique",
        description: "Somme des n premiers termes d'une suite arithmétique.",
        conditions: "n \\geq 1 entier",
        variables: {
            S: { meaning: "Somme" },
            n: { meaning: "Nombre de termes" },
            a: { meaning: "Premier terme" },
            d: { meaning: "Différence commune" },
        },
    },
    "math.algebra.geometric-series": {
        name: "Série géométrique finie",
        description: "Somme des n premiers termes d'une suite géométrique.",
        conditions: "r \\neq 1",
        variables: {
            S: { meaning: "Somme" },
            a: { meaning: "Premier terme" },
            r: { meaning: "Raison" },
            n: { meaning: "Nombre de termes" },
        },
    },
    "math.algebra.exponent-rules": {
        name: "Produit de puissances",
        description: "Multiplier des puissances de même base additionne les exposants.",
        conditions: "a \\neq 0 lorsque les exposants sont négatifs",
        variables: {
            a: { meaning: "Base" },
            m: { meaning: "Premier exposant" },
            n: { meaning: "Deuxième exposant" },
        },
    },
    "math.algebra.linear-equation": {
        name: "Équation linéaire",
        description: "Solution d'une équation linéaire à une inconnue.",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "Coefficient" },
            b: { meaning: "Constante" },
            x: { meaning: "Inconnue" },
        },
    },
    "math.algebra.absolute-inequality": {
        name: "Inéquation avec valeur absolue",
        description: "Décompose une inéquation avec valeur absolue en une double inéquation.",
        conditions: "a \\geq 0",
        variables: {
            x: { meaning: "Inconnue" },
            a: { meaning: "Borne" },
        },
    },
    "math.geometry.circle-area": {
        name: "Aire d'un disque",
        description: "Aire délimitée par un cercle.",
        conditions: "Plan euclidien",
        variables: {
            A: { meaning: "Aire" },
            r: { meaning: "Rayon" },
        },
    },
    "math.geometry.circumference": {
        name: "Circonférence",
        description: "Périmètre d'un cercle.",
        conditions: "Plan euclidien",
        variables: {
            C: { meaning: "Circonférence" },
            r: { meaning: "Rayon" },
        },
    },
    "math.geometry.triangle-area": {
        name: "Aire d'un triangle (base et hauteur)",
        description: "Aire d'un triangle à partir d'une base et de la hauteur correspondante.",
        conditions: "b et h mesurés perpendiculairement",
        variables: {
            A: { meaning: "Aire" },
            b: { meaning: "Base" },
            h: { meaning: "Hauteur" },
        },
    },
    "math.geometry.heron": {
        name: "Formule de Héron",
        description: "Aire d'un triangle à partir de ses trois côtés.",
        conditions: "a, b, c satisfont l'inégalité triangulaire ; s = (a+b+c)/2",
        variables: {
            A: { meaning: "Aire" },
            s: { meaning: "Demi-périmètre" },
            a: { meaning: "Côté a" },
            b: { meaning: "Côté b" },
            c: { meaning: "Côté c" },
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
    "math.geometry.rectangle-area": {
        name: "Aire d'un rectangle",
        description: "Aire d'un rectangle à partir de ses côtés.",
        conditions: "Plan euclidien",
        variables: {
            A: { meaning: "Aire" },
            l: { meaning: "Longueur" },
            w: { meaning: "Largeur" },
        },
    },
    "math.geometry.trapezoid-area": {
        name: "Aire d'un trapèze",
        description: "Aire d'un trapèze de côtés parallèles a et b.",
        conditions: "a et b parallèles",
        variables: {
            A: { meaning: "Aire" },
            a: { meaning: "Premier côté parallèle" },
            b: { meaning: "Deuxième côté parallèle" },
            h: { meaning: "Hauteur" },
        },
    },
    "math.geometry.sphere-volume": {
        name: "Volume d'une sphère",
        description: "Volume délimité par une sphère.",
        conditions: "Espace euclidien",
        variables: {
            V: { meaning: "Volume" },
            r: { meaning: "Rayon" },
        },
    },
    "math.geometry.sphere-surface": {
        name: "Aire d'une sphère",
        description: "Aire de la surface d'une sphère.",
        conditions: "Espace euclidien",
        variables: {
            S: { meaning: "Aire de la surface" },
            r: { meaning: "Rayon" },
        },
    },
    "math.geometry.cylinder-volume": {
        name: "Volume d'un cylindre",
        description: "Volume d'un cylindre circulaire droit.",
        conditions: "Cylindre circulaire droit",
        variables: {
            V: { meaning: "Volume" },
            r: { meaning: "Rayon" },
            h: { meaning: "Hauteur" },
        },
    },
    "math.geometry.cone-volume": {
        name: "Volume d'un cône",
        description: "Volume d'un cône circulaire droit.",
        conditions: "Cône circulaire droit",
        variables: {
            V: { meaning: "Volume" },
            r: { meaning: "Rayon de la base" },
            h: { meaning: "Hauteur" },
        },
    },
    "math.geometry.sector-area": {
        name: "Aire d'un secteur circulaire",
        description: "Aire d'un secteur dont l'angle au centre est en radians.",
        conditions: "θ mesuré en radians",
        variables: {
            A: { meaning: "Aire" },
            r: { meaning: "Rayon" },
            θ: { meaning: "Angle au centre" },
        },
    },
    "math.geometry.ellipse-area": {
        name: "Aire d'une ellipse",
        description: "Aire délimitée par une ellipse.",
        conditions: "a \\geq b > 0",
        variables: {
            A: { meaning: "Aire" },
            a: { meaning: "Demi-grand axe" },
            b: { meaning: "Demi-petit axe" },
        },
    },
    "math.geometry.regular-polygon": {
        name: "Aire d'un polygone régulier",
        description: "Aire d'un n-gone régulier de côté s.",
        conditions: "n \\geq 3 entier",
        variables: {
            A: { meaning: "Aire" },
            n: { meaning: "Nombre de côtés" },
            s: { meaning: "Longueur du côté" },
        },
    },
    "math.geometry.distance": {
        name: "Distance entre deux points",
        description: "Distance euclidienne dans le plan.",
        conditions: "Plan euclidien",
        variables: {
            d: { meaning: "Distance" },
            x: { meaning: "Abscisse" },
            y: { meaning: "Ordonnée" },
        },
    },
    "math.trig.pythagorean-identity": {
        name: "Identité de Pythagore",
        description: "Relation fondamentale entre sinus et cosinus.",
        conditions: "Tous les angles réels",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.law-of-sines": {
        name: "Loi des sinus",
        description: "Les côtés d'un triangle sont proportionnels aux sinus des angles opposés.",
        conditions: "Tout triangle",
        variables: {
            a: { meaning: "Côté opposé à A" },
            A: { meaning: "Angle A" },
            b: { meaning: "Côté opposé à B" },
            B: { meaning: "Angle B" },
            c: { meaning: "Côté opposé à C" },
            C: { meaning: "Angle C" },
        },
    },
    "math.trig.law-of-cosines": {
        name: "Loi des cosinus",
        description: "Généralise le théorème de Pythagore à tout triangle.",
        conditions: "Tout triangle",
        variables: {
            c: { meaning: "Côté opposé à C" },
            a: { meaning: "Côté a" },
            b: { meaning: "Côté b" },
            C: { meaning: "Angle compris" },
        },
    },
    "math.trig.tangent-identity": {
        name: "Identité de la tangente",
        description: "Tangente comme rapport du sinus et du cosinus.",
        conditions: "\\cos\\theta \\neq 0",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.double-angle-sine": {
        name: "Angle double (sinus)",
        description: "Sinus du double d'un angle.",
        conditions: "Tous les angles réels",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.double-angle-cosine": {
        name: "Angle double (cosinus)",
        description: "Cosinus du double d'un angle.",
        conditions: "Tous les angles réels",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.half-angle": {
        name: "Angle moitié (sinus)",
        description: "Sinus de la moitié d'un angle.",
        conditions: "Branche principale, \\theta \\in [0, 2\\pi]",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.sum-sine": {
        name: "Addition d'angles (sinus)",
        description: "Sinus d'une somme d'angles.",
        conditions: "Tous les angles réels",
        variables: {
            α: { meaning: "Premier angle" },
            β: { meaning: "Deuxième angle" },
        },
    },
    "math.trig.triangle-area-sine": {
        name: "Aire d'un triangle avec sinus",
        description: "Aire d'un triangle à partir de deux côtés et de l'angle compris.",
        conditions: "C est l'angle entre a et b",
        variables: {
            A: { meaning: "Aire" },
            a: { meaning: "Côté a" },
            b: { meaning: "Côté b" },
            C: { meaning: "Angle compris" },
        },
    },
    "math.trig.euler": {
        name: "Formule d'Euler",
        description: "Relie les exponentielles complexes à la trigonométrie.",
        conditions: "Tous les angles réels",
        variables: {
            θ: { meaning: "Angle" },
            i: { meaning: "Unité imaginaire" },
        },
    },
    "math.calculus.power-rule": {
        name: "Règle de puissance",
        description: "Dérivée d'une puissance.",
        conditions: "x dans le domaine de x^n",
        variables: {
            x: { meaning: "Variable" },
            n: { meaning: "Exposant" },
        },
    },
    "math.calculus.product-rule": {
        name: "Règle du produit",
        description: "Dérivée d'un produit.",
        conditions: "u et v dérivables",
        variables: {
            u: { meaning: "Premier facteur" },
            v: { meaning: "Deuxième facteur" },
        },
    },
    "math.calculus.quotient-rule": {
        name: "Règle du quotient",
        description: "Dérivée d'un quotient.",
        conditions: "v \\neq 0 ; u et v dérivables",
        variables: {
            u: { meaning: "Numérateur" },
            v: { meaning: "Dénominateur" },
        },
    },
    "math.calculus.chain-rule": {
        name: "Règle de la chaîne",
        description: "Dérivée d'une fonction composée.",
        conditions: "y dérivable en u et u dérivable en x",
        variables: {
            y: { meaning: "Valeur de la fonction extérieure" },
            x: { meaning: "Entrée" },
            u: { meaning: "Valeur de la fonction intérieure" },
        },
    },
    "math.calculus.sin-derivative": {
        name: "Dérivée du sinus",
        description: "Dérivée de la fonction sinus.",
        conditions: "x en radians",
        variables: {
            x: { meaning: "Angle" },
        },
    },
    "math.calculus.exp-derivative": {
        name: "Dérivée de l'exponentielle",
        description: "L'exponentielle est sa propre dérivée.",
        conditions: "Tout x réel",
        variables: {
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.ln-derivative": {
        name: "Dérivée du logarithme",
        description: "Dérivée du logarithme népérien.",
        conditions: "x > 0",
        variables: {
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.integral-power": {
        name: "Règle de puissance pour les intégrales",
        description: "Primitive d'une puissance.",
        conditions: "n \\neq -1",
        variables: {
            x: { meaning: "Variable" },
            n: { meaning: "Exposant" },
            C: { meaning: "Constante d'intégration" },
        },
    },
    "math.calculus.integration-by-parts": {
        name: "Intégration par parties",
        description: "Inverse la règle du produit.",
        conditions: "u et v continûment dérivables",
        variables: {
            u: { meaning: "Première fonction" },
            v: { meaning: "Deuxième fonction" },
        },
    },
    "math.calculus.fundamental-theorem": {
        name: "Théorème fondamental du calcul",
        description: "Intégrale définie à partir d'une primitive.",
        conditions: "f continue sur [a, b] ; F' = f",
        variables: {
            a: { meaning: "Limite inférieure" },
            b: { meaning: "Limite supérieure" },
            f: { meaning: "Intégrande" },
            F: { meaning: "Primitive" },
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.taylor": {
        name: "Série de Taylor",
        description: "Développement d'une fonction lisse autour d'un point.",
        conditions: "f infiniment dérivable au voisinage de a",
        variables: {
            f: { meaning: "Fonction" },
            x: { meaning: "Point d'évaluation" },
            n: { meaning: "Indice de sommation" },
            a: { meaning: "Point de développement" },
        },
    },
    "math.calculus.limit-derivative": {
        name: "Définition de la dérivée par la limite",
        description: "Dérivée comme limite de quotients différentiels.",
        conditions: "La limite existe",
        variables: {
            f: { meaning: "Fonction" },
            x: { meaning: "Point" },
            h: { meaning: "Accroissement" },
        },
    },
    "math.calculus.lhopital": {
        name: "Règle de l'Hôpital",
        description: "Évalue des quotients indéterminés.",
        conditions: "Forme 0/0 ou \\infty/\\infty ; g'(x) \\neq 0 près de c",
        variables: {
            x: { meaning: "Variable" },
            c: { meaning: "Point limite" },
            f: { meaning: "Numérateur" },
            g: { meaning: "Dénominateur" },
        },
    },
    "math.calculus.volume-revolution": {
        name: "Volume d'un solide de révolution",
        description: "Méthode des disques autour de l'axe des x.",
        conditions: "f continue et positive sur [a, b]",
        variables: {
            V: { meaning: "Volume" },
            a: { meaning: "Limite inférieure" },
            b: { meaning: "Limite supérieure" },
            f: { meaning: "Rayon du profil" },
            x: { meaning: "Position" },
        },
    },
    "math.calculus.partial-derivative": {
        name: "Dérivée partielle",
        description: "Dérivée par rapport à une variable.",
        conditions: "La limite existe",
        variables: {
            f: { meaning: "Fonction de deux variables" },
            x: { meaning: "Première variable" },
            y: { meaning: "Deuxième variable" },
            h: { meaning: "Accroissement" },
        },
    },
    "math.series.geometric-infinite": {
        name: "Série géométrique infinie",
        description: "Somme d'une série géométrique infinie.",
        conditions: "|r| < 1",
        variables: {
            a: { meaning: "Premier terme" },
            r: { meaning: "Raison" },
            n: { meaning: "Indice" },
        },
    },
    "math.series.sum-integers": {
        name: "Somme des n premiers entiers",
        description: "Formule des nombres triangulaires.",
        conditions: "n \\geq 1 entier",
        variables: {
            k: { meaning: "Indice" },
            n: { meaning: "Limite supérieure" },
        },
    },
    "math.series.sum-squares": {
        name: "Somme des n premiers carrés",
        description: "Forme fermée d'une somme de carrés.",
        conditions: "n \\geq 1 entier",
        variables: {
            k: { meaning: "Indice" },
            n: { meaning: "Limite supérieure" },
        },
    },
    "math.series.sum-cubes": {
        name: "Somme des n premiers cubes",
        description: "Une somme de cubes est le carré d'un nombre triangulaire.",
        conditions: "n \\geq 1 entier",
        variables: {
            k: { meaning: "Indice" },
            n: { meaning: "Limite supérieure" },
        },
    },
    "math.series.binomial-theorem": {
        name: "Théorème du binôme",
        description: "Développement d'une puissance de binôme.",
        conditions: "n entier positif ou nul",
        variables: {
            x: { meaning: "Premier terme" },
            y: { meaning: "Deuxième terme" },
            n: { meaning: "Puissance entière positive ou nulle" },
            k: { meaning: "Indice de sommation" },
        },
    },
    "math.series.exp": {
        name: "Série exponentielle",
        description: "Série de Maclaurin de l'exponentielle.",
        conditions: "Tout x réel",
        variables: {
            x: { meaning: "Exposant" },
            n: { meaning: "Indice" },
        },
    },
    "math.series.sin": {
        name: "Série du sinus",
        description: "Série de Maclaurin du sinus.",
        conditions: "Tout x réel",
        variables: {
            x: { meaning: "Angle" },
            n: { meaning: "Indice" },
        },
    },
    "math.series.cos": {
        name: "Série du cosinus",
        description: "Série de Maclaurin du cosinus.",
        conditions: "Tout x réel",
        variables: {
            x: { meaning: "Angle" },
            n: { meaning: "Indice" },
        },
    },
    "math.series.basel": {
        name: "Problème de Bâle",
        description: "Valeur de la série p pour p = 2.",
        conditions: "Converge absolument",
        variables: {
            n: { meaning: "Indice" },
        },
    },
    "math.series.harmonic": {
        name: "Série harmonique",
        description: "Sommes partielles de la série harmonique.",
        conditions: "La série harmonique infinie diverge",
        variables: {
            H: { meaning: "Nombre harmonique" },
            n: { meaning: "Nombre de termes" },
            k: { meaning: "Indice" },
        },
    },
    "math.probability.complement": {
        name: "Règle du complément",
        description: "Probabilité qu'un événement ne se produise pas.",
        conditions: "A événement mesurable",
        variables: {
            P: { meaning: "Probabilité" },
            A: { meaning: "Événement" },
        },
    },
    "math.probability.addition": {
        name: "Règle d'addition",
        description: "Probabilité d'une réunion d'événements.",
        conditions: "Événements quelconques",
        variables: {
            A: { meaning: "Premier événement" },
            B: { meaning: "Deuxième événement" },
        },
    },
    "math.probability.conditional": {
        name: "Probabilité conditionnelle",
        description: "Probabilité de A sachant B.",
        conditions: "P(B) > 0",
        variables: {
            A: { meaning: "Événement A" },
            B: { meaning: "Événement conditionnant" },
        },
    },
    "math.probability.multiplication": {
        name: "Règle de multiplication",
        description: "Probabilité d'un événement conjoint.",
        conditions: "P(B) > 0",
        variables: {
            A: { meaning: "Premier événement" },
            B: { meaning: "Deuxième événement" },
        },
    },
    "math.probability.bayes": {
        name: "Théorème de Bayes",
        description: "Met à jour une probabilité a priori avec une donnée observée.",
        conditions: "P(B) > 0",
        variables: {
            A: { meaning: "Hypothèse" },
            B: { meaning: "Donnée observée" },
        },
    },
    "math.probability.total": {
        name: "Loi des probabilités totales",
        description: "Probabilité marginale à partir d'une partition.",
        conditions: "Les événements A_i sont disjoints et exhaustifs",
        variables: {
            B: { meaning: "Événement" },
            A: { meaning: "Événement de la partition" },
            i: { meaning: "Indice de la partition" },
        },
    },
    "math.probability.binomial": {
        name: "Loi binomiale",
        description: "Probabilité de k succès en n essais indépendants.",
        conditions: "0 \\leq p \\leq 1 ; k = 0, 1, \\ldots, n",
        variables: {
            X: { meaning: "Variable aléatoire" },
            k: { meaning: "Nombre de succès" },
            n: { meaning: "Nombre d'essais" },
            p: { meaning: "Probabilité de succès" },
        },
    },
    "math.probability.poisson": {
        name: "Loi de Poisson",
        description: "Probabilité de k événements dans un intervalle fixe.",
        conditions: "\\lambda > 0 ; k \\geq 0 entier",
        variables: {
            X: { meaning: "Variable aléatoire" },
            k: { meaning: "Nombre d'événements" },
            λ: { meaning: "Taux moyen" },
        },
    },
    "math.probability.expected-value": {
        name: "Espérance (discrète)",
        description: "Moyenne pondérée par les probabilités d'une variable discrète.",
        conditions: "\\sum_i p_i = 1",
        variables: {
            E: { meaning: "Espérance" },
            X: { meaning: "Variable aléatoire" },
            x: { meaning: "Valeur du résultat" },
            p: { meaning: "Probabilité du résultat" },
            i: { meaning: "Indice du résultat" },
        },
    },
    "math.probability.variance": {
        name: "Variance",
        description: "Écart quadratique moyen à la moyenne attendu.",
        conditions: "Second moment fini",
        variables: {
            X: { meaning: "Variable aléatoire" },
            E: { meaning: "Espérance" },
            μ: { meaning: "Moyenne" },
        },
    },
    "math.probability.uniform": {
        name: "Densité uniforme continue",
        description: "Densité d'une variable uniforme sur un intervalle.",
        conditions: "a < b et a \\leq x \\leq b",
        variables: {
            f: { meaning: "Densité" },
            x: { meaning: "Valeur" },
            a: { meaning: "Borne inférieure" },
            b: { meaning: "Borne supérieure" },
        },
    },
    "math.probability.exponential": {
        name: "Densité exponentielle",
        description: "Densité du temps d'attente d'un processus de Poisson.",
        conditions: "\\lambda > 0, x \\geq 0",
        variables: {
            f: { meaning: "Densité" },
            x: { meaning: "Temps" },
            λ: { meaning: "Taux" },
        },
    },
    "math.probability.normal": {
        name: "Densité normale",
        description: "Densité de probabilité de la loi gaussienne.",
        conditions: "\\sigma > 0",
        variables: {
            f: { meaning: "Densité" },
            x: { meaning: "Valeur" },
            σ: { meaning: "Écart-type" },
            μ: { meaning: "Moyenne" },
        },
    },
    "math.probability.combinations": {
        name: "Combinaisons",
        description: "Nombre de k-sous-ensembles d'un n-ensemble.",
        conditions: "0 \\leq k \\leq n entiers",
        variables: {
            n: { meaning: "Nombre total d'éléments" },
            k: { meaning: "Éléments choisis" },
        },
    },
    "math.probability.permutations": {
        name: "Permutations",
        description: "Nombre de k-sélections ordonnées parmi n éléments.",
        conditions: "0 \\leq k \\leq n entiers",
        variables: {
            P: { meaning: "Nombre de permutations" },
            n: { meaning: "Nombre total d'éléments" },
            k: { meaning: "Éléments choisis" },
        },
    },
    "math.algebra.square-difference": {
        name: "Carré d'une différence",
        description: "Développement d'une différence au carré.",
        conditions: "Vrai dans tout anneau commutatif",
        variables: {
            a: { meaning: "Premier terme" },
            b: { meaning: "Deuxième terme" },
        },
    },
    "math.algebra.sum-cubes": {
        name: "Somme de cubes",
        description: "Factorisation d'une somme de deux cubes.",
        conditions: "Vrai dans tout anneau commutatif",
        variables: {
            a: { meaning: "Premier terme" },
            b: { meaning: "Deuxième terme" },
        },
    },
    "math.algebra.difference-cubes": {
        name: "Différence de cubes",
        description: "Factorisation d'une différence de deux cubes.",
        conditions: "Vrai dans tout anneau commutatif",
        variables: {
            a: { meaning: "Premier terme" },
            b: { meaning: "Deuxième terme" },
        },
    },
    "math.algebra.power-difference": {
        name: "Différence de puissances",
        description: "Factorisation d'une différence de puissances égales.",
        conditions: "n entier positif",
        variables: {
            a: { meaning: "Première base" },
            b: { meaning: "Deuxième base" },
            n: { meaning: "Exposant" },
        },
    },
    "math.algebra.cubic-identity": {
        name: "Identité cubique",
        description: "Identité cubique symétrisée utilisée en factorisation.",
        conditions: "Vrai dans tout anneau commutatif",
        variables: {
            a: { meaning: "Premier terme" },
            b: { meaning: "Deuxième terme" },
            c: { meaning: "Troisième terme" },
        },
    },
    "math.algebra.vieta-quadratic": {
        name: "Formules de Viète (quadratique)",
        description: "Somme et produit des racines d'une équation du second degré.",
        conditions: "a \\neq 0 ; x_1 et x_2 sont les racines de ax^2 + bx + c = 0",
        variables: {
            x_1: { meaning: "Première racine" },
            x_2: { meaning: "Deuxième racine" },
            a: { meaning: "Coefficient dominant" },
            b: { meaning: "Coefficient linéaire" },
            c: { meaning: "Terme constant" },
        },
    },
    "math.algebra.quotient-powers": {
        name: "Quotient de puissances",
        description: "Diviser des puissances de même base soustrait les exposants.",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "Base" },
            m: { meaning: "Exposant du numérateur" },
            n: { meaning: "Exposant du dénominateur" },
        },
    },
    "math.algebra.power-of-power": {
        name: "Puissance d'une puissance",
        description: "Une puissance élevée à une puissance multiplie les exposants.",
        conditions: "a \\neq 0 lorsque les exposants sont négatifs",
        variables: {
            a: { meaning: "Base" },
            m: { meaning: "Exposant intérieur" },
            n: { meaning: "Exposant extérieur" },
        },
    },
    "math.algebra.power-of-product": {
        name: "Puissance d'un produit",
        description: "Un produit élevé à une puissance se distribue sur les facteurs.",
        conditions: "Vrai pour des exposants entiers ; les exposants réels exigent a, b > 0",
        variables: {
            a: { meaning: "Premier facteur" },
            b: { meaning: "Deuxième facteur" },
            n: { meaning: "Exposant" },
        },
    },
    "math.algebra.negative-exponent": {
        name: "Exposant négatif",
        description: "Un exposant négatif désigne une puissance inverse.",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "Base" },
            n: { meaning: "Exposant" },
        },
    },
    "math.algebra.rational-exponent": {
        name: "Exposant rationnel",
        description: "Un exposant rationnel est un radical.",
        conditions: "n \\neq 0 ; a \\geq 0 lorsque n est pair",
        variables: {
            a: { meaning: "Base" },
            m: { meaning: "Numérateur" },
            n: { meaning: "Dénominateur" },
        },
    },
    "math.algebra.complex-fraction": {
        name: "Division de fractions complexes",
        description: "Diviser par une fraction revient à multiplier par son inverse.",
        conditions: "b, c, d \\neq 0",
        variables: {
            a: { meaning: "Numérateur de la fraction supérieure" },
            b: { meaning: "Dénominateur de la fraction supérieure" },
            c: { meaning: "Numérateur de la fraction inférieure" },
            d: { meaning: "Dénominateur de la fraction inférieure" },
        },
    },
    "math.algebra.binomial-product": {
        name: "Produit de binômes",
        description: "Développe un produit de deux facteurs linéaires.",
        conditions: "Vrai dans tout anneau commutatif",
        variables: {
            x: { meaning: "Terme commun" },
            a: { meaning: "Première constante" },
            b: { meaning: "Deuxième constante" },
        },
    },
    "math.algebra.cube-difference": {
        name: "Cube d'une différence",
        description: "Développement d'une différence au cube.",
        conditions: "Vrai dans tout anneau commutatif",
        variables: {
            a: { meaning: "Premier terme" },
            b: { meaning: "Deuxième terme" },
        },
    },
    "math.algebra.reciprocal-sum": {
        name: "Somme des inverses",
        description: "Additionne deux termes inverses.",
        conditions: "a, b \\neq 0",
        variables: {
            a: { meaning: "Premier dénominateur" },
            b: { meaning: "Deuxième dénominateur" },
        },
    },
    "math.algebra.sqrt-product": {
        name: "Racine carrée d'un produit",
        description: "Pour des facteurs positifs ou nuls, la racine carrée est multiplicative.",
        conditions: "a \\geq 0, b \\geq 0",
        variables: {
            a: { meaning: "Premier facteur" },
            b: { meaning: "Deuxième facteur" },
        },
    },
    "math.algebra.sqrt-quotient": {
        name: "Racine carrée d'un quotient",
        description: "La racine carrée se distribue sur un quotient.",
        conditions: "a \\geq 0, b > 0",
        variables: {
            a: { meaning: "Numérateur" },
            b: { meaning: "Dénominateur" },
        },
    },
    "math.algebra.rationalize": {
        name: "Rationalisation d'un dénominateur",
        description: "Élimine une racine carrée du dénominateur.",
        conditions: "a > 0",
        variables: {
            a: { meaning: "Radicande" },
        },
    },
    "math.algebra.abs-product": {
        name: "Valeur absolue d'un produit",
        description: "La valeur absolue est multiplicative.",
        conditions: "Tout a et b réels",
        variables: {
            a: { meaning: "Premier facteur" },
            b: { meaning: "Deuxième facteur" },
        },
    },
    "math.algebra.completing-square": {
        name: "Complétion du carré",
        description: "Réécrit un binôme quadratique comme un carré décalé.",
        conditions: "Tout b réel",
        variables: {
            x: { meaning: "Variable" },
            b: { meaning: "Coefficient linéaire" },
        },
    },
    "math.algebra.vertex-form": {
        name: "Forme canonique d'une parabole",
        description: "Parabole de sommet (h, k).",
        conditions: "a \\neq 0",
        variables: {
            y: { meaning: "Sortie" },
            a: { meaning: "Facteur d'échelle vertical" },
            x: { meaning: "Entrée" },
            h: { meaning: "Abscisse du sommet" },
            k: { meaning: "Ordonnée du sommet" },
        },
    },
    "math.algebra.axis-symmetry": {
        name: "Axe de symétrie",
        description: "Axe de symétrie vertical d'une parabole.",
        conditions: "a \\neq 0",
        variables: {
            x: { meaning: "Position de l'axe" },
            b: { meaning: "Coefficient linéaire" },
            a: { meaning: "Coefficient dominant" },
        },
    },
    "math.algebra.remainder-theorem": {
        name: "Théorème du reste",
        description: "Division d'un polynôme par un facteur linéaire.",
        conditions: "p polynôme à coefficients réels",
        variables: {
            p: { meaning: "Polynôme" },
            x: { meaning: "Variable" },
            a: { meaning: "Racine du diviseur" },
            q: { meaning: "Polynôme quotient" },
        },
    },
    "math.algebra.factor-theorem": {
        name: "Théorème des facteurs",
        description: "Une racine correspond à un facteur linéaire.",
        conditions: "p polynôme en x",
        variables: {
            p: { meaning: "Polynôme" },
            a: { meaning: "Racine candidate" },
            x: { meaning: "Variable" },
        },
    },
    "math.algebra.rational-root": {
        name: "Théorème des racines rationnelles",
        description: "Racines rationnelles possibles d'un polynôme à coefficients entiers.",
        conditions: "p et q entiers premiers entre eux ; polynôme à coefficients entiers",
        variables: {
            x: { meaning: "Racine candidate" },
            p: { meaning: "Numérateur" },
            q: { meaning: "Dénominateur" },
            a_0: { meaning: "Terme constant" },
            a_n: { meaning: "Coefficient dominant" },
        },
    },
    "math.algebra.fta": {
        name: "Théorème fondamental de l'algèbre",
        description:
            "Tout polynôme non constant se factorise en facteurs linéaires sur les nombres complexes.",
        conditions: "n \\geq 1 ; racines comptées avec multiplicité",
        variables: {
            p: { meaning: "Polynôme" },
            x: { meaning: "Variable" },
            a_n: { meaning: "Coefficient dominant" },
            n: { meaning: "Degré" },
            i: { meaning: "Indice de la racine" },
            r_i: { meaning: "Racine" },
        },
    },
    "math.algebra.vieta-sum": {
        name: "Formule de Viète (somme des racines)",
        description: "Somme des racines d'un polynôme de degré n.",
        conditions: "a_n \\neq 0",
        variables: {
            i: { meaning: "Indice de la racine" },
            n: { meaning: "Degré" },
            x_i: { meaning: "Racine" },
            "a_{n-1}": { meaning: "Deuxième coefficient dominant" },
            a_n: { meaning: "Coefficient dominant" },
        },
    },
    "math.algebra.vieta-product": {
        name: "Formule de Viète (produit des racines)",
        description: "Produit des racines d'un polynôme de degré n.",
        conditions: "a_n \\neq 0",
        variables: {
            i: { meaning: "Indice de la racine" },
            n: { meaning: "Degré" },
            x_i: { meaning: "Racine" },
            a_0: { meaning: "Terme constant" },
            a_n: { meaning: "Coefficient dominant" },
        },
    },
    "math.algebra.zero-exponent": {
        name: "Exposant nul",
        description: "Toute base non nulle élevée à zéro vaut un.",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "Base" },
        },
    },
    "math.algebra.sqrt-square": {
        name: "Racine carrée d'un carré",
        description: "La racine carrée principale renvoie une valeur absolue.",
        conditions: "Tout a réel",
        variables: {
            a: { meaning: "Nombre réel" },
        },
    },
    "math.log.identity-zero": {
        name: "Logarithme de un",
        description: "Le logarithme de un est nul dans toute base.",
        conditions: "b > 0, b \\neq 1",
        variables: {
            b: { meaning: "Base" },
        },
    },
    "math.log.base": {
        name: "Logarithme de la base",
        description: "Le logarithme d'un nombre dans sa propre base vaut un.",
        conditions: "b > 0, b \\neq 1",
        variables: {
            b: { meaning: "Base" },
        },
    },
    "math.log.inverse-power": {
        name: "Logarithme d'une puissance de la base",
        description: "Le logarithme inverse l'exponentiation de même base.",
        conditions: "b > 0, b \\neq 1",
        variables: {
            b: { meaning: "Base" },
            x: { meaning: "Exposant" },
        },
    },
    "math.log.exponential-inverse": {
        name: "Exponentielle d'un logarithme",
        description: "L'exponentiation inverse le logarithme de même base.",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "Base" },
            x: { meaning: "Argument" },
        },
    },
    "math.log.reciprocal-base": {
        name: "Logarithme réciproque",
        description: "Échanger base et argument inverse le logarithme.",
        conditions: "x > 0, x \\neq 1, y > 0, y \\neq 1",
        variables: {
            x: { meaning: "Première base" },
            y: { meaning: "Deuxième base" },
        },
    },
    "math.log.reciprocal-argument": {
        name: "Logarithme d'un inverse",
        description: "Un argument inverse change le signe.",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "Base" },
            x: { meaning: "Argument" },
        },
    },
    "math.log.root": {
        name: "Logarithme d'une racine",
        description: "Une racine devient une division du logarithme.",
        conditions: "b > 0, b \\neq 1, x > 0, n \\neq 0",
        variables: {
            b: { meaning: "Base" },
            n: { meaning: "Indice de la racine" },
            x: { meaning: "Argument" },
        },
    },
    "math.log.e-ln": {
        name: "Exponentielle du logarithme népérien",
        description: "L'exponentielle inverse le logarithme népérien.",
        conditions: "x > 0",
        variables: {
            x: { meaning: "Argument" },
        },
    },
    "math.log.ln-exp": {
        name: "Logarithme népérien d'une exponentielle",
        description: "Le logarithme népérien inverse l'exponentielle.",
        conditions: "Tout x réel",
        variables: {
            x: { meaning: "Exposant" },
        },
    },
    "math.log.power-base": {
        name: "Logarithme de base puissance",
        description: "Une puissance dans la base divise le logarithme.",
        conditions: "b > 0, b \\neq 1, x > 0, n \\neq 0",
        variables: {
            b: { meaning: "Base" },
            n: { meaning: "Exposant de la base" },
            x: { meaning: "Argument" },
        },
    },
    "math.log.product-one": {
        name: "Identité du produit de logarithmes",
        description: "Des logarithmes de bases inverses ont pour produit un.",
        conditions: "a > 0, a \\neq 1, b > 0, b \\neq 1",
        variables: {
            b: { meaning: "Première base" },
            a: { meaning: "Deuxième base" },
        },
    },
    "math.log.reciprocal-base-base": {
        name: "Logarithme de base inverse",
        description: "Inverser la base change le signe.",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "Base" },
            x: { meaning: "Argument" },
        },
    },
    "math.log.integral": {
        name: "Définition intégrale du logarithme",
        description: "Le logarithme népérien comme aire sous une hyperbole.",
        conditions: "x > 0",
        variables: {
            x: { meaning: "Limite supérieure" },
            t: { meaning: "Variable d'intégration" },
        },
    },
    "math.log.e-limit": {
        name: "Nombre d'Euler comme limite",
        description: "La base du logarithme népérien comme limite.",
        conditions: "n \\to \\infty",
        variables: {
            n: { meaning: "Indice" },
        },
    },
    "math.ineq.triangle-abs": {
        name: "Inégalité triangulaire (valeurs absolues)",
        description: "La valeur absolue d'une somme est majorée par la somme des valeurs absolues.",
        conditions: "Tout a et b réels",
        variables: {
            a: { meaning: "Premier nombre réel" },
            b: { meaning: "Deuxième nombre réel" },
        },
    },
    "math.ineq.reverse-triangle": {
        name: "Inégalité triangulaire inversée",
        description: "Borne inférieure pour la différence absolue.",
        conditions: "Tout a et b réels",
        variables: {
            a: { meaning: "Premier nombre réel" },
            b: { meaning: "Deuxième nombre réel" },
        },
    },
    "math.ineq.am-gm": {
        name: "Inégalité AM-GM (deux termes)",
        description: "La moyenne arithmétique domine la moyenne géométrique.",
        conditions: "a, b \\geq 0 ; égalité si et seulement si a = b",
        variables: {
            a: { meaning: "Premier nombre positif ou nul" },
            b: { meaning: "Deuxième nombre positif ou nul" },
        },
    },
    "math.ineq.am-gm-n": {
        name: "Inégalité AM-GM (n termes)",
        description:
            "Borne de la moyenne arithmétique pour un nombre fini de réels positifs ou nuls.",
        conditions: "a_i \\geq 0, n \\geq 1 entier",
        variables: {
            n: { meaning: "Nombre de termes" },
            i: { meaning: "Indice" },
            a_i: { meaning: "Terme" },
        },
    },
    "math.ineq.cauchy-schwarz": {
        name: "Inégalité de Cauchy-Schwarz",
        description: "Borne le carré d'un produit scalaire.",
        conditions: "Suites réelles ; égalité si et seulement si proportionnelles",
        variables: {
            i: { meaning: "Indice" },
            n: { meaning: "Nombre de termes" },
            a_i: { meaning: "Premier terme de la suite" },
            b_i: { meaning: "Deuxième terme de la suite" },
        },
    },
    "math.ineq.abs-less": {
        name: "Valeur absolue inférieure à",
        description: "Transforme une borne en valeur absolue en une double inéquation.",
        conditions: "a > 0",
        variables: {
            x: { meaning: "Nombre réel" },
            a: { meaning: "Borne" },
        },
    },
    "math.ineq.abs-greater": {
        name: "Valeur absolue supérieure à",
        description: "Sépare une borne inférieure en valeur absolue en deux demi-droites.",
        conditions: "a \\geq 0",
        variables: {
            x: { meaning: "Nombre réel" },
            a: { meaning: "Borne" },
        },
    },
    "math.ineq.markov": {
        name: "Inégalité de Markov",
        description: "Borne la queue d'une variable aléatoire positive.",
        conditions: "X positif ou nul ; a > 0",
        variables: {
            P: { meaning: "Probabilité" },
            X: { meaning: "Variable aléatoire" },
            a: { meaning: "Seuil" },
            E: { meaning: "Espérance" },
        },
    },
    "math.ineq.chebyshev": {
        name: "Inégalité de Tchebychev",
        description: "Borne les écarts à la moyenne en écarts types.",
        conditions: "k > 0 ; variance finie",
        variables: {
            P: { meaning: "Probabilité" },
            X: { meaning: "Variable aléatoire" },
            μ: { meaning: "Moyenne" },
            σ: { meaning: "Écart-type" },
            k: { meaning: "Facteur d'écart" },
        },
    },
    "math.ineq.bernoulli": {
        name: "Inégalité de Bernoulli",
        description: "Borne inférieure linéaire pour les puissances de un plus x.",
        conditions: "x \\geq -1, n \\geq 1 entier",
        variables: {
            x: { meaning: "Nombre réel" },
            n: { meaning: "Exposant entier" },
        },
    },
    "math.ineq.jensen-convex": {
        name: "Inégalité de Jensen",
        description: "Une fonction convexe est sous la corde au point milieu.",
        conditions: "f convexe sur un intervalle contenant x et y",
        variables: {
            f: { meaning: "Fonction convexe" },
            x: { meaning: "Premier point" },
            y: { meaning: "Deuxième point" },
        },
    },
    "math.ineq.reciprocal-sum": {
        name: "Inégalité de la somme des inverses",
        description: "Un rapport positif plus son inverse vaut au moins deux.",
        conditions: "x, y > 0",
        variables: {
            x: { meaning: "Premier nombre positif" },
            y: { meaning: "Deuxième nombre positif" },
        },
    },
    "math.ineq.vector-triangle": {
        name: "Inégalité triangulaire (vecteurs)",
        description: "La norme d'une somme est majorée par la somme des normes.",
        conditions: "Espace vectoriel normé",
        variables: {
            u: { meaning: "Premier vecteur" },
            v: { meaning: "Deuxième vecteur" },
        },
    },
    "math.ineq.exponential": {
        name: "Inégalité exponentielle",
        description: "L'exponentielle domine sa tangente à l'origine.",
        conditions: "Tout x réel",
        variables: {
            x: { meaning: "Exposant réel" },
        },
    },
    "math.geometry.square-area": {
        name: "Aire d'un carré",
        description: "Aire d'un carré à partir de son côté.",
        conditions: "Plan euclidien",
        variables: {
            A: { meaning: "Aire" },
            s: { meaning: "Longueur du côté" },
        },
    },
    "math.geometry.square-perimeter": {
        name: "Périmètre d'un carré",
        description: "Périmètre d'un carré à partir de son côté.",
        conditions: "Plan euclidien",
        variables: {
            P: { meaning: "Périmètre" },
            s: { meaning: "Longueur du côté" },
        },
    },
    "math.geometry.rectangle-perimeter": {
        name: "Périmètre d'un rectangle",
        description: "Périmètre d'un rectangle.",
        conditions: "Plan euclidien",
        variables: {
            P: { meaning: "Périmètre" },
            l: { meaning: "Longueur" },
            w: { meaning: "Largeur" },
        },
    },
    "math.geometry.triangle-perimeter": {
        name: "Périmètre d'un triangle",
        description: "Périmètre d'un triangle à partir de ses côtés.",
        conditions: "a, b, c satisfont l'inégalité triangulaire",
        variables: {
            P: { meaning: "Périmètre" },
            a: { meaning: "Côté a" },
            b: { meaning: "Côté b" },
            c: { meaning: "Côté c" },
        },
    },
    "math.geometry.parallelogram-area": {
        name: "Aire d'un parallélogramme",
        description: "Aire à partir d'une base et de la hauteur correspondante.",
        conditions: "b et h mesurés perpendiculairement",
        variables: {
            A: { meaning: "Aire" },
            b: { meaning: "Base" },
            h: { meaning: "Hauteur" },
        },
    },
    "math.geometry.rhombus-area": {
        name: "Aire d'un losange",
        description: "Aire à partir des deux diagonales.",
        conditions: "Diagonales perpendiculaires",
        variables: {
            A: { meaning: "Aire" },
            d_1: { meaning: "Première diagonale" },
            d_2: { meaning: "Deuxième diagonale" },
        },
    },
    "math.geometry.kite-area": {
        name: "Aire d'un cerf-volant",
        description: "Aire à partir des deux diagonales perpendiculaires.",
        conditions: "Diagonales perpendiculaires",
        variables: {
            A: { meaning: "Aire" },
            p: { meaning: "Première diagonale" },
            q: { meaning: "Deuxième diagonale" },
        },
    },
    "math.geometry.equilateral-triangle-area": {
        name: "Aire d'un triangle équilatéral",
        description: "Aire d'un triangle équilatéral à partir de son côté.",
        conditions: "Plan euclidien",
        variables: {
            A: { meaning: "Aire" },
            a: { meaning: "Longueur du côté" },
        },
    },
    "math.geometry.triangle-inradius": {
        name: "Rayon du cercle inscrit d'un triangle",
        description: "Aire en fonction du rayon inscrit et du demi-périmètre.",
        conditions: "r est le rayon du cercle inscrit ; s = (a+b+c)/2",
        variables: {
            A: { meaning: "Aire" },
            r: { meaning: "Rayon du cercle inscrit" },
            s: { meaning: "Demi-périmètre" },
        },
    },
    "math.geometry.triangle-circumradius": {
        name: "Rayon du cercle circonscrit d'un triangle",
        description: "Rayon circonscrit à partir des côtés et de l'aire.",
        conditions: "Triangle non dégénéré",
        variables: {
            R: { meaning: "Rayon du cercle circonscrit" },
            a: { meaning: "Côté a" },
            b: { meaning: "Côté b" },
            c: { meaning: "Côté c" },
            A: { meaning: "Aire" },
        },
    },
    "math.geometry.triangle-median": {
        name: "Longueur d'une médiane",
        description: "Médiane relative à a à partir des deux autres côtés.",
        conditions: "Triangle de côtés a, b, c",
        variables: {
            m_a: { meaning: "Médiane relative au côté a" },
            a: { meaning: "Côté a" },
            b: { meaning: "Côté b" },
            c: { meaning: "Côté c" },
        },
    },
    "math.geometry.angle-bisector": {
        name: "Longueur d'une bissectrice",
        description: "Bissectrice intérieure de l'angle opposé à a.",
        conditions: "Triangle de côtés a, b, c",
        variables: {
            l_a: { meaning: "Longueur de la bissectrice" },
            a: { meaning: "Côté a" },
            b: { meaning: "Côté b" },
            c: { meaning: "Côté c" },
        },
    },
    "math.geometry.cube-volume": {
        name: "Volume d'un cube",
        description: "Volume d'un cube à partir de son arête.",
        conditions: "Espace euclidien",
        variables: {
            V: { meaning: "Volume" },
            a: { meaning: "Longueur d'arête" },
        },
    },
    "math.geometry.cube-surface": {
        name: "Aire d'un cube",
        description: "Aire d'un cube à partir de son arête.",
        conditions: "Espace euclidien",
        variables: {
            S: { meaning: "Aire de la surface" },
            a: { meaning: "Longueur d'arête" },
        },
    },
    "math.geometry.box-volume": {
        name: "Volume d'un pavé droit",
        description: "Volume d'un parallélépipède rectangle.",
        conditions: "Espace euclidien",
        variables: {
            V: { meaning: "Volume" },
            l: { meaning: "Longueur" },
            w: { meaning: "Largeur" },
            h: { meaning: "Hauteur" },
        },
    },
    "math.geometry.pyramid-volume": {
        name: "Volume d'une pyramide",
        description: "Un tiers de l'aire de la base fois la hauteur.",
        conditions: "Toute pyramide ou cône",
        variables: {
            V: { meaning: "Volume" },
            B: { meaning: "Aire de la base" },
            h: { meaning: "Hauteur" },
        },
    },
    "math.geometry.tetrahedron-volume": {
        name: "Volume d'un tétraèdre régulier",
        description: "Volume d'un tétraèdre régulier à partir de son arête.",
        conditions: "Espace euclidien",
        variables: {
            V: { meaning: "Volume" },
            a: { meaning: "Longueur d'arête" },
        },
    },
    "math.geometry.torus-volume": {
        name: "Volume d'un tore",
        description: "Volume d'un tore de grand et petit rayons.",
        conditions: "r < R",
        variables: {
            V: { meaning: "Volume" },
            R: { meaning: "Grand rayon" },
            r: { meaning: "Petit rayon" },
        },
    },
    "math.geometry.torus-surface": {
        name: "Aire d'un tore",
        description: "Aire d'un tore.",
        conditions: "r < R",
        variables: {
            S: { meaning: "Aire de la surface" },
            R: { meaning: "Grand rayon" },
            r: { meaning: "Petit rayon" },
        },
    },
    "math.geometry.chord": {
        name: "Longueur d'une corde d'un cercle",
        description: "Corde à partir du rayon et de la distance au centre.",
        conditions: "0 \\leq d < r",
        variables: {
            c: { meaning: "Longueur de la corde" },
            r: { meaning: "Rayon" },
            d: { meaning: "Distance au centre" },
        },
    },
    "math.geometry.arc-length": {
        name: "Longueur d'arc",
        description: "Longueur d'un arc de cercle d'angle au centre en radians.",
        conditions: "θ mesuré en radians",
        variables: {
            s: { meaning: "Longueur d'arc" },
            r: { meaning: "Rayon" },
            θ: { meaning: "Angle au centre" },
        },
    },
    "math.geometry.segment-area": {
        name: "Aire d'un segment circulaire",
        description: "Aire entre une corde et son arc.",
        conditions: "0 \\leq \\theta \\leq 2\\pi",
        variables: {
            A: { meaning: "Aire" },
            r: { meaning: "Rayon" },
            θ: { meaning: "Angle au centre" },
        },
    },
    "math.geometry.cone-lateral": {
        name: "Surface latérale d'un cône",
        description: "Aire latérale à partir du rayon et de la génératrice.",
        conditions: "Cône circulaire droit",
        variables: {
            S: { meaning: "Aire latérale" },
            r: { meaning: "Rayon de la base" },
            l: { meaning: "Génératrice" },
        },
    },
    "math.geometry.cylinder-lateral": {
        name: "Surface latérale d'un cylindre",
        description: "Aire latérale d'un cylindre circulaire droit.",
        conditions: "Cylindre circulaire droit",
        variables: {
            S: { meaning: "Aire latérale" },
            r: { meaning: "Rayon" },
            h: { meaning: "Hauteur" },
        },
    },
    "math.geometry.cylinder-total": {
        name: "Surface totale d'un cylindre",
        description: "Aire latérale plus les deux bases circulaires.",
        conditions: "Cylindre circulaire droit",
        variables: {
            S: { meaning: "Aire de la surface" },
            r: { meaning: "Rayon" },
            h: { meaning: "Hauteur" },
        },
    },
    "math.geometry.frustum-volume": {
        name: "Volume d'un tronc de cône",
        description: "Volume d'un tronc de cône.",
        conditions: "Tronc de cône circulaire droit",
        variables: {
            V: { meaning: "Volume" },
            h: { meaning: "Hauteur" },
            R: { meaning: "Rayon inférieur" },
            r: { meaning: "Rayon supérieur" },
        },
    },
    "math.geometry.annulus-area": {
        name: "Aire d'un anneau",
        description: "Aire entre deux cercles concentriques.",
        conditions: "R > r",
        variables: {
            A: { meaning: "Aire" },
            R: { meaning: "Rayon extérieur" },
            r: { meaning: "Rayon intérieur" },
        },
    },
    "math.geometry.polygon-perimeter": {
        name: "Périmètre d'un polygone régulier",
        description: "Périmètre à partir du nombre de côtés et de la longueur du côté.",
        conditions: "n \\geq 3 entier",
        variables: {
            P: { meaning: "Périmètre" },
            n: { meaning: "Nombre de côtés" },
            s: { meaning: "Longueur du côté" },
        },
    },
    "math.geometry.polygon-apothem": {
        name: "Apothème d'un polygone régulier",
        description: "Distance du centre à un côté.",
        conditions: "n \\geq 3 entier",
        variables: {
            a: { meaning: "Apothème" },
            s: { meaning: "Longueur du côté" },
            n: { meaning: "Nombre de côtés" },
        },
    },
    "math.geometry.polygon-angle-sum": {
        name: "Somme des angles intérieurs d'un polygone",
        description: "Somme des angles intérieurs en radians.",
        conditions: "n \\geq 3 entier",
        variables: {
            S: { meaning: "Somme des angles" },
            n: { meaning: "Nombre de côtés" },
        },
    },
    "math.geometry.polygon-exterior": {
        name: "Angle extérieur d'un polygone régulier",
        description: "Angle extérieur d'un n-gone régulier.",
        conditions: "n \\geq 3 entier",
        variables: {
            θ: { meaning: "Angle extérieur" },
            n: { meaning: "Nombre de côtés" },
        },
    },
    "math.geometry.euler-polyhedron": {
        name: "Formule d'Euler pour les polyèdres",
        description: "Nombres de sommets, d'arêtes et de faces d'un polyèdre convexe.",
        conditions: "Polyèdre convexe",
        variables: {
            V: { meaning: "Nombre de sommets" },
            E: { meaning: "Nombre d'arêtes" },
            F: { meaning: "Nombre de faces" },
        },
    },
    "math.geometry.right-triangle-inradius": {
        name: "Rayon du cercle inscrit d'un triangle rectangle",
        description: "Rayon inscrit à partir des cathètes et de l'hypoténuse.",
        conditions: "Triangle rectangle de cathètes a, b et d'hypoténuse c",
        variables: {
            r: { meaning: "Rayon du cercle inscrit" },
            a: { meaning: "Côté de l'angle droit a" },
            b: { meaning: "Côté de l'angle droit b" },
            c: { meaning: "Hypoténuse" },
        },
    },
    "math.geometry.ellipse-perimeter": {
        name: "Périmètre d'une ellipse (Ramanujan)",
        description: "Approximation de Ramanujan au second ordre.",
        conditions: "a \\geq b > 0 ; approximation",
        variables: {
            P: { meaning: "Périmètre" },
            a: { meaning: "Demi-grand axe" },
            b: { meaning: "Demi-petit axe" },
        },
    },
    "math.geometry.hemisphere-volume": {
        name: "Volume d'une demi-sphère",
        description: "La moitié du volume d'une sphère.",
        conditions: "Espace euclidien",
        variables: {
            V: { meaning: "Volume" },
            r: { meaning: "Rayon" },
        },
    },
    "math.geometry.hemisphere-surface": {
        name: "Aire d'une demi-sphère",
        description: "Surface courbe plus la base plane.",
        conditions: "Demi-sphère pleine",
        variables: {
            S: { meaning: "Aire de la surface" },
            r: { meaning: "Rayon" },
        },
    },
    "math.trig.sum-cosine": {
        name: "Addition d'angles (cosinus)",
        description: "Cosinus d'une somme d'angles.",
        conditions: "Tous les angles réels",
        variables: {
            α: { meaning: "Premier angle" },
            β: { meaning: "Deuxième angle" },
        },
    },
    "math.trig.sum-tangent": {
        name: "Addition d'angles (tangente)",
        description: "Tangente d'une somme d'angles.",
        conditions: "1 - \\tan\\alpha\\tan\\beta \\neq 0",
        variables: {
            α: { meaning: "Premier angle" },
            β: { meaning: "Deuxième angle" },
        },
    },
    "math.trig.difference-sine": {
        name: "Différence d'angles (sinus)",
        description: "Sinus d'une différence d'angles.",
        conditions: "Tous les angles réels",
        variables: {
            α: { meaning: "Premier angle" },
            β: { meaning: "Deuxième angle" },
        },
    },
    "math.trig.difference-cosine": {
        name: "Différence d'angles (cosinus)",
        description: "Cosinus d'une différence d'angles.",
        conditions: "Tous les angles réels",
        variables: {
            α: { meaning: "Premier angle" },
            β: { meaning: "Deuxième angle" },
        },
    },
    "math.trig.sum-to-product-sin": {
        name: "Somme en produit (sinus)",
        description: "Transforme une somme de sinus en produit.",
        conditions: "Tous les angles réels",
        variables: {
            α: { meaning: "Premier angle" },
            β: { meaning: "Deuxième angle" },
        },
    },
    "math.trig.sum-to-product-cos": {
        name: "Somme en produit (cosinus)",
        description: "Transforme une somme de cosinus en produit.",
        conditions: "Tous les angles réels",
        variables: {
            α: { meaning: "Premier angle" },
            β: { meaning: "Deuxième angle" },
        },
    },
    "math.trig.diff-to-product-cos": {
        name: "Différence en produit (cosinus)",
        description: "Transforme une différence de cosinus en produit.",
        conditions: "Tous les angles réels",
        variables: {
            α: { meaning: "Premier angle" },
            β: { meaning: "Deuxième angle" },
        },
    },
    "math.trig.product-sin-sin": {
        name: "Produit en somme (sinus, sinus)",
        description: "Exprime un produit de sinus comme différence de cosinus.",
        conditions: "Tous les angles réels",
        variables: {
            α: { meaning: "Premier angle" },
            β: { meaning: "Deuxième angle" },
        },
    },
    "math.trig.product-cos-cos": {
        name: "Produit en somme (cosinus, cosinus)",
        description: "Exprime un produit de cosinus comme somme de cosinus.",
        conditions: "Tous les angles réels",
        variables: {
            α: { meaning: "Premier angle" },
            β: { meaning: "Deuxième angle" },
        },
    },
    "math.trig.sec-square": {
        name: "Identité de la sécante au carré",
        description: "Relie tangente et sécante.",
        conditions: "\\cos\\theta \\neq 0",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.csc-square": {
        name: "Identité de la cosécante au carré",
        description: "Relie cotangente et cosécante.",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.double-angle-tangent": {
        name: "Angle double (tangente)",
        description: "Tangente du double d'un angle.",
        conditions: "\\tan^2\\theta \\neq 1",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.half-angle-cosine": {
        name: "Angle moitié (cosinus)",
        description: "Cosinus de la moitié d'un angle.",
        conditions: "Branche principale, \\theta \\in [0, 2\\pi]",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.half-angle-tangent": {
        name: "Angle moitié (tangente)",
        description: "Tangente de la moitié d'un angle.",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.triple-angle-sine": {
        name: "Angle triple (sinus)",
        description: "Sinus du triple d'un angle.",
        conditions: "Tous les angles réels",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.triple-angle-cosine": {
        name: "Angle triple (cosinus)",
        description: "Cosinus du triple d'un angle.",
        conditions: "Tous les angles réels",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.sine-squared": {
        name: "Linéarisation (sinus au carré)",
        description: "Linéarise un sinus au carré.",
        conditions: "Tous les angles réels",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.cosine-squared": {
        name: "Linéarisation (cosinus au carré)",
        description: "Linéarise un cosinus au carré.",
        conditions: "Tous les angles réels",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.arcsin-arccos": {
        name: "Arc sinus plus arc cosinus",
        description: "Fonctions trigonométriques réciproques complémentaires.",
        conditions: "-1 \\leq x \\leq 1",
        variables: {
            x: { meaning: "Argument" },
        },
    },
    "math.trig.sin-arccos": {
        name: "Sinus d'un arc cosinus",
        description: "Composition du sinus et de l'arc cosinus.",
        conditions: "-1 \\leq x \\leq 1",
        variables: {
            x: { meaning: "Argument" },
        },
    },
    "math.trig.hyperbolic-identity": {
        name: "Identité hyperbolique de Pythagore",
        description: "Analogue de l'identité de Pythagore pour les fonctions hyperboliques.",
        conditions: "Tout x réel",
        variables: {
            x: { meaning: "Argument réel" },
        },
    },
    "math.trig.hyperbolic-sum": {
        name: "Addition d'angles hyperboliques (sinus)",
        description: "Sinus d'une somme hyperbolique.",
        conditions: "Tout x et y réels",
        variables: {
            x: { meaning: "Premier argument" },
            y: { meaning: "Deuxième argument" },
        },
    },
    "math.trig.hyperbolic-tangent": {
        name: "Tangente hyperbolique",
        description: "Tangente en fonction du sinus et du cosinus hyperboliques.",
        conditions: "Tout x réel",
        variables: {
            x: { meaning: "Argument réel" },
        },
    },
    "math.trig.cotangent-def": {
        name: "Définition de la cotangente",
        description: "Cotangente comme rapport du cosinus et du sinus.",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.secant-def": {
        name: "Définition de la sécante",
        description: "Sécante comme inverse du cosinus.",
        conditions: "\\cos\\theta \\neq 0",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.cosecant-def": {
        name: "Définition de la cosécante",
        description: "Cosécante comme inverse du sinus.",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.negative-sine": {
        name: "Symétrie impaire du sinus",
        description: "Le sinus est une fonction impaire.",
        conditions: "Tous les angles réels",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.negative-cosine": {
        name: "Symétrie paire du cosinus",
        description: "Le cosinus est une fonction paire.",
        conditions: "Tous les angles réels",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.cofunction-tangent": {
        name: "Identité de cofonction (tangente)",
        description: "Tangente d'un angle complémentaire.",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "Angle" },
        },
    },
    "math.trig.law-of-tangents": {
        name: "Loi des tangentes",
        description: "Relie les côtés d'un triangle aux tangentes des demi-angles.",
        conditions: "Tout triangle",
        variables: {
            a: { meaning: "Côté a" },
            b: { meaning: "Côté b" },
            A: { meaning: "Angle opposé à a" },
            B: { meaning: "Angle opposé à b" },
        },
    },
    "math.calculus.cos-derivative": {
        name: "Dérivée du cosinus",
        description: "Dérivée de la fonction cosinus.",
        conditions: "x en radians",
        variables: {
            x: { meaning: "Angle" },
        },
    },
    "math.calculus.tan-derivative": {
        name: "Dérivée de la tangente",
        description: "Dérivée de la fonction tangente.",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "Angle" },
        },
    },
    "math.calculus.cot-derivative": {
        name: "Dérivée de la cotangente",
        description: "Dérivée de la fonction cotangente.",
        conditions: "\\sin x \\neq 0",
        variables: {
            x: { meaning: "Angle" },
        },
    },
    "math.calculus.sec-derivative": {
        name: "Dérivée de la sécante",
        description: "Dérivée de la fonction sécante.",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "Angle" },
        },
    },
    "math.calculus.csc-derivative": {
        name: "Dérivée de la cosécante",
        description: "Dérivée de la fonction cosécante.",
        conditions: "\\sin x \\neq 0",
        variables: {
            x: { meaning: "Angle" },
        },
    },
    "math.calculus.arcsin-derivative": {
        name: "Dérivée de l'arc sinus",
        description: "Dérivée de l'arc sinus.",
        conditions: "|x| < 1",
        variables: {
            x: { meaning: "Argument" },
        },
    },
    "math.calculus.arctan-derivative": {
        name: "Dérivée de l'arc tangente",
        description: "Dérivée de l'arc tangente.",
        conditions: "Tout x réel",
        variables: {
            x: { meaning: "Argument" },
        },
    },
    "math.calculus.log-base-derivative": {
        name: "Dérivée d'un logarithme général",
        description: "Dérivée d'un logarithme de base quelconque.",
        conditions: "x > 0, a > 0, a \\neq 1",
        variables: {
            x: { meaning: "Argument" },
            a: { meaning: "Base" },
        },
    },
    "math.calculus.exp-base-derivative": {
        name: "Dérivée d'une exponentielle générale",
        description: "Dérivée d'une exponentielle de base quelconque.",
        conditions: "a > 0",
        variables: {
            a: { meaning: "Base" },
            x: { meaning: "Exposant" },
        },
    },
    "math.calculus.sqrt-derivative": {
        name: "Dérivée de la racine carrée",
        description: "Dérivée de la racine carrée principale.",
        conditions: "x > 0",
        variables: {
            x: { meaning: "Radicande" },
        },
    },
    "math.calculus.sinh-derivative": {
        name: "Dérivée du sinus hyperbolique",
        description: "Dérivée du sinus hyperbolique.",
        conditions: "Tout x réel",
        variables: {
            x: { meaning: "Argument réel" },
        },
    },
    "math.calculus.cosh-derivative": {
        name: "Dérivée du cosinus hyperbolique",
        description: "Dérivée du cosinus hyperbolique.",
        conditions: "Tout x réel",
        variables: {
            x: { meaning: "Argument réel" },
        },
    },
    "math.calculus.integral-sin": {
        name: "Intégrale du sinus",
        description: "Primitive de la fonction sinus.",
        conditions: "x en radians",
        variables: {
            x: { meaning: "Angle" },
            C: { meaning: "Constante d'intégration" },
        },
    },
    "math.calculus.integral-cos": {
        name: "Intégrale du cosinus",
        description: "Primitive de la fonction cosinus.",
        conditions: "x en radians",
        variables: {
            x: { meaning: "Angle" },
            C: { meaning: "Constante d'intégration" },
        },
    },
    "math.calculus.integral-exp": {
        name: "Intégrale de l'exponentielle",
        description: "Primitive de l'exponentielle.",
        conditions: "Tout x réel",
        variables: {
            x: { meaning: "Exposant" },
            C: { meaning: "Constante d'intégration" },
        },
    },
    "math.calculus.integral-reciprocal": {
        name: "Intégrale de l'inverse",
        description: "Primitive de un sur x.",
        conditions: "x \\neq 0",
        variables: {
            x: { meaning: "Variable" },
            C: { meaning: "Constante d'intégration" },
        },
    },
    "math.calculus.integral-sec-squared": {
        name: "Intégrale de la sécante au carré",
        description: "Primitive de la sécante au carré.",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "Angle" },
            C: { meaning: "Constante d'intégration" },
        },
    },
    "math.calculus.integral-tan": {
        name: "Intégrale de la tangente",
        description: "Primitive de la fonction tangente.",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "Angle" },
            C: { meaning: "Constante d'intégration" },
        },
    },
    "math.calculus.integral-reversal": {
        name: "Inversion des bornes d'intégration",
        description: "Échanger les bornes change le signe.",
        conditions: "f intégrable sur [a, b]",
        variables: {
            a: { meaning: "Limite inférieure" },
            b: { meaning: "Limite supérieure" },
            f: { meaning: "Intégrande" },
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.newton-raphson": {
        name: "Itération de Newton-Raphson",
        description: "Recherche de racine à convergence quadratique issue d'une linéarisation.",
        conditions: "f dérivable ; f'(x_n) \\neq 0 ; départ près d'une racine simple",
        variables: {
            "x_{n+1}": { meaning: "Itéré suivant" },
            x_n: { meaning: "Itéré courant" },
            f: { meaning: "Fonction" },
            n: { meaning: "Indice d'itération" },
        },
    },
    "math.calculus.mean-value": {
        name: "Théorème des accroissements finis",
        description: "La pente moyenne est atteinte quelque part à l'intérieur.",
        conditions: "f continue sur [a, b] et dérivable sur (a, b)",
        variables: {
            f: { meaning: "Fonction" },
            c: { meaning: "Point intermédiaire" },
            b: { meaning: "Extrémité droite" },
            a: { meaning: "Extrémité gauche" },
        },
    },
    "math.calculus.rolle": {
        name: "Théorème de Rolle",
        description: "Des valeurs égales aux extrémités imposent une tangente horizontale.",
        conditions: "f continue sur [a, b] et dérivable sur (a, b)",
        variables: {
            f: { meaning: "Fonction" },
            a: { meaning: "Extrémité gauche" },
            b: { meaning: "Extrémité droite" },
            c: { meaning: "Point critique" },
        },
    },
    "math.calculus.riemann-sum": {
        name: "Intégrale définie comme somme de Riemann",
        description: "L'intégrale comme limite de sommes rectangulaires.",
        conditions: "f intégrable sur [a, b] ; Δx = (b-a)/n",
        variables: {
            a: { meaning: "Limite inférieure" },
            b: { meaning: "Limite supérieure" },
            f: { meaning: "Intégrande" },
            x: { meaning: "Variable" },
            n: { meaning: "Nombre de sous-intervalles" },
            i: { meaning: "Indice du sous-intervalle" },
            x_i: { meaning: "Point d'échantillonnage" },
            Δ: { meaning: "Largeur du sous-intervalle" },
        },
    },
    "math.calculus.arc-length": {
        name: "Longueur d'arc d'une courbe",
        description: "Longueur d'une courbe donnée par y = f(x).",
        conditions: "f continûment dérivable sur [a, b]",
        variables: {
            L: { meaning: "Longueur d'arc" },
            a: { meaning: "Limite inférieure" },
            b: { meaning: "Limite supérieure" },
            f: { meaning: "Courbe" },
            x: { meaning: "Position" },
        },
    },
    "math.calculus.surface-revolution": {
        name: "Surface de révolution",
        description: "Aire balayée par une courbe tournant autour de l'axe des x.",
        conditions: "f \\geq 0 et continûment dérivable",
        variables: {
            S: { meaning: "Aire de la surface" },
            a: { meaning: "Limite inférieure" },
            b: { meaning: "Limite supérieure" },
            f: { meaning: "Profil" },
            x: { meaning: "Position" },
        },
    },
    "math.calculus.average-value": {
        name: "Valeur moyenne d'une fonction",
        description: "Hauteur moyenne d'une fonction sur un intervalle.",
        conditions: "a < b ; f intégrable",
        variables: {
            f: { meaning: "Fonction" },
            a: { meaning: "Limite inférieure" },
            b: { meaning: "Limite supérieure" },
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.p-integral": {
        name: "Intégrale p convergente",
        description: "Valeur d'une intégrale impropre sur une queue.",
        conditions: "p > 1",
        variables: {
            x: { meaning: "Variable" },
            p: { meaning: "Exposant" },
        },
    },
    "math.calculus.gaussian-integral": {
        name: "Intégrale de Gauss",
        description: "Aire sous la cloche gaussienne standard.",
        conditions: "Converge absolument",
        variables: {
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.gamma-factorial": {
        name: "Fonction gamma aux entiers",
        description: "Étend la factorielle à la fonction gamma.",
        conditions: "n entier positif",
        variables: {
            Γ: { meaning: "Fonction gamma" },
            n: { meaning: "Entier positif" },
        },
    },
    "math.calculus.inverse-derivative": {
        name: "Dérivée d'une fonction réciproque",
        description: "Les pentes d'une fonction et de sa réciproque sont inverses.",
        conditions: "f dérivable avec f'(x) \\neq 0 ; y = f(x)",
        variables: {
            f: { meaning: "Fonction inversible" },
            y: { meaning: "Valeur de sortie" },
            x: { meaning: "Valeur d'entrée" },
        },
    },
    "math.calculus.implicit-derivative": {
        name: "Différenciation implicite",
        description: "Pente d'une courbe de niveau F(x, y) = 0.",
        conditions: "F dérivable ; F_y \\neq 0",
        variables: {
            x: { meaning: "Première variable" },
            y: { meaning: "Deuxième variable" },
            F_x: { meaning: "Dérivée partielle en x" },
            F_y: { meaning: "Dérivée partielle en y" },
        },
    },
    "math.calculus.gradient": {
        name: "Gradient d'un champ scalaire",
        description: "Vecteur des dérivées partielles dans le plan.",
        conditions: "f dérivable",
        variables: {
            f: { meaning: "Champ scalaire" },
            x: { meaning: "Première coordonnée" },
            y: { meaning: "Deuxième coordonnée" },
            i: { meaning: "Vecteur unitaire selon x" },
            j: { meaning: "Vecteur unitaire selon y" },
        },
    },
    "math.calculus.directional-derivative": {
        name: "Dérivée directionnelle",
        description: "Taux de variation le long d'une direction unitaire.",
        conditions: "\\lVert u \\rVert = 1 ; f dérivable",
        variables: {
            D: { meaning: "Dérivée directionnelle" },
            u: { meaning: "Direction unitaire" },
            f: { meaning: "Champ scalaire" },
        },
    },
    "math.calculus.divergence": {
        name: "Divergence d'un champ de vecteurs",
        description: "Champ scalaire mesurant la densité de source.",
        conditions: "F continûment dérivable",
        variables: {
            F: { meaning: "Champ de vecteurs" },
            x: { meaning: "Première coordonnée" },
            y: { meaning: "Deuxième coordonnée" },
            z: { meaning: "Troisième coordonnée" },
        },
    },
    "math.calculus.laplacian": {
        name: "Laplacien",
        description: "Somme des dérivées partielles secondes pures.",
        conditions: "f deux fois dérivable",
        variables: {
            f: { meaning: "Champ scalaire" },
            x: { meaning: "Première coordonnée" },
            y: { meaning: "Deuxième coordonnée" },
        },
    },
    "math.calculus.second-derivative-test": {
        name: "Test de la dérivée seconde",
        description: "Déterminant hessien classant les points critiques.",
        conditions: "Point critique de f ; D > 0 et f_{xx} > 0 est un minimum",
        variables: {
            D: { meaning: "Discriminant" },
            "f_{xx}": { meaning: "Dérivée partielle seconde en x" },
            "f_{yy}": { meaning: "Dérivée partielle seconde en y" },
            "f_{xy}": { meaning: "Dérivée partielle mixte" },
        },
    },
    "math.calculus.lagrange-multiplier": {
        name: "Condition du multiplicateur de Lagrange",
        description: "Stationnarité d'un optimum sous contrainte.",
        conditions: "\\nabla g \\neq 0 sur la contrainte g = 0",
        variables: {
            f: { meaning: "Objectif" },
            λ: { meaning: "Multiplicateur" },
            g: { meaning: "Contrainte" },
        },
    },
    "math.calculus.substitution": {
        name: "Intégration par substitution",
        description: "Inverse la règle de la chaîne.",
        conditions: "g continûment dérivable",
        variables: {
            f: { meaning: "Fonction extérieure" },
            g: { meaning: "Fonction intérieure" },
            x: { meaning: "Variable" },
            u: { meaning: "Variable de substitution" },
        },
    },
    "math.calculus.radius-convergence": {
        name: "Rayon de convergence",
        description: "Rayon à partir du rapport des coefficients consécutifs.",
        conditions: "La limite existe ; série entière en x",
        variables: {
            R: { meaning: "Rayon de convergence" },
            n: { meaning: "Indice" },
            a_n: { meaning: "Coefficient" },
            "a_{n+1}": { meaning: "Coefficient suivant" },
        },
    },
    "math.calculus.sin-x-limit": {
        name: "Limite trigonométrique fondamentale",
        description: "Le sinus est asymptotiquement égal à son argument.",
        conditions: "x en radians",
        variables: {
            x: { meaning: "Angle" },
        },
    },
    "math.series.sum-fourth-powers": {
        name: "Somme des n premières puissances quatrièmes",
        description: "Forme fermée d'une somme de puissances quatrièmes.",
        conditions: "n \\geq 1 entier",
        variables: {
            k: { meaning: "Indice" },
            n: { meaning: "Limite supérieure" },
        },
    },
    "math.series.binomial-sum": {
        name: "Somme des coefficients binomiaux",
        description: "Nombre total de sous-ensembles d'un n-ensemble.",
        conditions: "n \\geq 0 entier",
        variables: {
            k: { meaning: "Indice" },
            n: { meaning: "Taille de l'ensemble" },
        },
    },
    "math.series.alternating-binomial": {
        name: "Somme binomiale alternée",
        description: "S'annule pour tout n positif.",
        conditions: "n \\geq 1 entier",
        variables: {
            k: { meaning: "Indice" },
            n: { meaning: "Limite supérieure" },
        },
    },
    "math.series.weighted-binomial": {
        name: "Somme binomiale pondérée",
        description:
            "Nombre attendu de faces lors de lancers équitables, pondéré par les résultats.",
        conditions: "n \\geq 1 entier",
        variables: {
            k: { meaning: "Indice" },
            n: { meaning: "Limite supérieure" },
        },
    },
    "math.series.squared-binomial": {
        name: "Somme des carrés des coefficients binomiaux",
        description: "Identité du coefficient binomial central.",
        conditions: "n \\geq 0 entier",
        variables: {
            k: { meaning: "Indice" },
            n: { meaning: "Limite supérieure" },
        },
    },
    "math.series.vandermonde": {
        name: "Convolution de Vandermonde",
        description: "Choix de r éléments parmi deux ensembles réunis.",
        conditions: "Entiers positifs ou nuls ; les termes hors de la plage s'annulent",
        variables: {
            k: { meaning: "Indice de répartition" },
            m: { meaning: "Taille du premier ensemble" },
            n: { meaning: "Taille du deuxième ensemble" },
            r: { meaning: "Éléments choisis" },
        },
    },
    "math.series.ln": {
        name: "Série du logarithme",
        description: "Série de Mercator du logarithme népérien.",
        conditions: "-1 < x \\leq 1",
        variables: {
            x: { meaning: "Décalage de l'argument" },
            n: { meaning: "Indice" },
        },
    },
    "math.series.arctan": {
        name: "Série de l'arc tangente",
        description: "Série de Gregory de l'arc tangente.",
        conditions: "|x| \\leq 1",
        variables: {
            x: { meaning: "Argument" },
            n: { meaning: "Indice" },
        },
    },
    "math.series.geometric-derivative": {
        name: "Dérivée de la série géométrique",
        description: "Série géométrique dérivée.",
        conditions: "|x| < 1",
        variables: {
            n: { meaning: "Indice" },
            x: { meaning: "Rapport" },
        },
    },
    "math.series.binomial": {
        name: "Série binomiale",
        description: "Développement binomial généralisé pour des exposants réels.",
        conditions: "|x| < 1 pour α non entier",
        variables: {
            x: { meaning: "Argument" },
            α: { meaning: "Exposant" },
            n: { meaning: "Indice" },
        },
    },
    "math.series.cosh": {
        name: "Série du cosinus hyperbolique",
        description: "Série de Maclaurin du cosinus hyperbolique.",
        conditions: "Tout x réel",
        variables: {
            x: { meaning: "Argument" },
            n: { meaning: "Indice" },
        },
    },
    "math.series.sinh": {
        name: "Série du sinus hyperbolique",
        description: "Série de Maclaurin du sinus hyperbolique.",
        conditions: "Tout x réel",
        variables: {
            x: { meaning: "Argument" },
            n: { meaning: "Indice" },
        },
    },
    "math.series.leibniz-pi": {
        name: "Série de Leibniz pour pi",
        description: "Série alternée des inverses impairs.",
        conditions: "Conditionnellement convergent",
        variables: {
            n: { meaning: "Indice" },
        },
    },
    "math.series.telescoping": {
        name: "Série télescopique",
        description: "Une série qui se réduit à un seul terme limite.",
        conditions: "Converge absolument",
        variables: {
            n: { meaning: "Indice" },
        },
    },
    "math.series.odd-reciprocal-squares": {
        name: "Inverses des carrés impairs",
        description: "Les carrés des inverses impairs somment à pi au carré sur huit.",
        conditions: "Converge absolument",
        variables: {
            n: { meaning: "Indice" },
        },
    },
    "math.series.zeta-four": {
        name: "Inverses des puissances quatrièmes",
        description: "Valeur de la fonction zêta de Riemann en quatre.",
        conditions: "Converge absolument",
        variables: {
            n: { meaning: "Indice" },
        },
    },
    "math.series.ratio-test": {
        name: "Règle du rapport",
        description: "Converge absolument si L < 1 et diverge si L > 1.",
        conditions: "La limite existe ; a_n \\neq 0 à partir d'un certain rang",
        variables: {
            L: { meaning: "Limite des rapports" },
            n: { meaning: "Indice" },
            "a_{n+1}": { meaning: "Terme suivant" },
            a_n: { meaning: "Terme courant" },
        },
    },
    "math.series.root-test": {
        name: "Règle de la racine",
        description: "Converge absolument si L < 1 et diverge si L > 1.",
        conditions: "La limite existe",
        variables: {
            L: { meaning: "Limite des racines" },
            n: { meaning: "Indice" },
            a_n: { meaning: "Terme" },
        },
    },
    "math.series.p-series": {
        name: "Série p",
        description: "Converge exactement lorsque l'exposant dépasse un.",
        conditions: "Converge si et seulement si p > 1",
        variables: {
            n: { meaning: "Indice" },
            p: { meaning: "Exposant" },
        },
    },
    "math.series.alternating-estimate": {
        name: "Reste de la série alternée",
        description: "L'erreur de troncature est majorée par le premier terme omis.",
        conditions: "a_n positif et décroissant vers zéro",
        variables: {
            S: { meaning: "Somme de la série" },
            S_n: { meaning: "Somme partielle" },
            n: { meaning: "Nombre de termes" },
            "a_{n+1}": { meaning: "Premier terme omis" },
        },
    },
    "math.series.telescoping-partial": {
        name: "Somme télescopique partielle",
        description: "Somme finie d'inverses de produits consécutifs.",
        conditions: "n \\geq 1 entier",
        variables: {
            k: { meaning: "Indice" },
            n: { meaning: "Limite supérieure" },
        },
    },
    "math.series.arithmetico-geometric": {
        name: "Somme arithmético-géométrique",
        description: "Somme un facteur linéaire fois un terme géométrique.",
        conditions: "r \\neq 1",
        variables: {
            k: { meaning: "Indice" },
            n: { meaning: "Limite supérieure" },
            r: { meaning: "Raison" },
        },
    },
    "math.series.wallis": {
        name: "Produit de Wallis",
        description: "Produit infini convergeant vers pi sur deux.",
        conditions: "Converge",
        variables: {
            n: { meaning: "Indice" },
        },
    },
    "math.series.alternating-harmonic": {
        name: "Série harmonique alternée",
        description: "Série conditionnellement convergente égale à log deux.",
        conditions: "Conditionnellement convergent",
        variables: {
            n: { meaning: "Indice" },
        },
    },
    "math.probability.empty-event": {
        name: "Probabilité de l'événement vide",
        description: "L'événement impossible a une probabilité nulle.",
        conditions: "Axiomes de Kolmogorov",
        variables: {
            P: { meaning: "Probabilité" },
        },
    },
    "math.probability.unit-bound": {
        name: "Borne supérieure de la probabilité",
        description: "Aucun événement ne dépasse la certitude.",
        conditions: "Axiomes de Kolmogorov",
        variables: {
            P: { meaning: "Probabilité" },
            A: { meaning: "Événement" },
        },
    },
    "math.probability.difference": {
        name: "Probabilité d'une différence d'ensembles",
        description: "Retire l'intersection d'un événement.",
        conditions: "Événements quelconques",
        variables: {
            P: { meaning: "Probabilité" },
            A: { meaning: "Premier événement" },
            B: { meaning: "Deuxième événement" },
        },
    },
    "math.probability.independence": {
        name: "Indépendance des événements",
        description: "Définit l'indépendance stochastique.",
        conditions: "Vrai par définition lorsque A et B sont indépendants",
        variables: {
            P: { meaning: "Probabilité" },
            A: { meaning: "Premier événement" },
            B: { meaning: "Deuxième événement" },
        },
    },
    "math.probability.variance-identity": {
        name: "Variance en fonction des moments",
        description: "Second moment moins la moyenne au carré.",
        conditions: "Second moment fini",
        variables: {
            X: { meaning: "Variable aléatoire" },
            E: { meaning: "Espérance" },
        },
    },
    "math.probability.standard-deviation": {
        name: "Écart-type",
        description: "Racine carrée de la variance.",
        conditions: "Variance finie",
        variables: {
            σ: { meaning: "Écart-type" },
            X: { meaning: "Variable aléatoire" },
        },
    },
    "math.probability.covariance": {
        name: "Covariance",
        description: "Produit attendu des écarts centrés.",
        conditions: "Seconds moments finis",
        variables: {
            X: { meaning: "Première variable" },
            Y: { meaning: "Deuxième variable" },
            μ: { meaning: "Moyenne" },
            E: { meaning: "Espérance" },
        },
    },
    "math.probability.correlation": {
        name: "Coefficient de corrélation",
        description: "Covariance normalisée dans [-1, 1].",
        conditions: "\\sigma_X > 0, \\sigma_Y > 0",
        variables: {
            ρ: { meaning: "Corrélation" },
            X: { meaning: "Première variable" },
            Y: { meaning: "Deuxième variable" },
            σ: { meaning: "Écart-type" },
        },
    },
    "math.probability.geometric": {
        name: "Loi géométrique",
        description: "Essais jusqu'au premier succès.",
        conditions: "0 < p \\leq 1 ; k \\geq 1 entier",
        variables: {
            X: { meaning: "Variable aléatoire" },
            k: { meaning: "Numéro de l'essai" },
            p: { meaning: "Probabilité de succès" },
        },
    },
    "math.probability.negative-binomial": {
        name: "Loi binomiale négative",
        description: "Essais jusqu'au r-ième succès.",
        conditions: "0 < p \\leq 1 ; k \\geq r entiers",
        variables: {
            X: { meaning: "Variable aléatoire" },
            k: { meaning: "Nombre total d'essais" },
            r: { meaning: "Succès requis" },
            p: { meaning: "Probabilité de succès" },
        },
    },
    "math.probability.hypergeometric": {
        name: "Loi hypergéométrique",
        description: "Succès lors d'un tirage sans remise.",
        conditions: "0 \\leq k \\leq K ; n-k \\leq N-K",
        variables: {
            X: { meaning: "Variable aléatoire" },
            k: { meaning: "Succès observés" },
            K: { meaning: "Succès dans la population" },
            N: { meaning: "Taille de la population" },
            n: { meaning: "Taille de l'échantillon" },
        },
    },
    "math.probability.exponential-cdf": {
        name: "Fonction de répartition exponentielle",
        description: "Répartition cumulative d'un temps d'attente.",
        conditions: "\\lambda > 0, x \\geq 0",
        variables: {
            F: { meaning: "Fonction de répartition" },
            x: { meaning: "Temps" },
            λ: { meaning: "Taux" },
        },
    },
    "math.probability.standardize": {
        name: "Standardisation",
        description: "Transforme une variable normale en variable normale standard.",
        conditions: "\\sigma > 0",
        variables: {
            Z: { meaning: "Écart réduit" },
            X: { meaning: "Variable aléatoire" },
            μ: { meaning: "Moyenne" },
            σ: { meaning: "Écart-type" },
        },
    },
    "math.probability.uniform-mean": {
        name: "Moyenne d'une variable uniforme",
        description: "Centre d'un intervalle uniforme.",
        conditions: "a < b",
        variables: {
            E: { meaning: "Espérance" },
            X: { meaning: "Variable aléatoire" },
            a: { meaning: "Borne inférieure" },
            b: { meaning: "Borne supérieure" },
        },
    },
    "math.probability.uniform-variance": {
        name: "Variance d'une variable uniforme",
        description: "Dispersion d'une loi uniforme.",
        conditions: "a < b",
        variables: {
            X: { meaning: "Variable aléatoire" },
            a: { meaning: "Borne inférieure" },
            b: { meaning: "Borne supérieure" },
        },
    },
    "math.probability.binomial-mean": {
        name: "Moyenne d'une variable binomiale",
        description: "Succès attendus en n essais.",
        conditions: "0 \\leq p \\leq 1",
        variables: {
            E: { meaning: "Espérance" },
            X: { meaning: "Variable aléatoire" },
            n: { meaning: "Nombre d'essais" },
            p: { meaning: "Probabilité de succès" },
        },
    },
    "math.probability.binomial-variance": {
        name: "Variance d'une variable binomiale",
        description: "Dispersion d'une loi binomiale.",
        conditions: "0 \\leq p \\leq 1",
        variables: {
            X: { meaning: "Variable aléatoire" },
            n: { meaning: "Nombre d'essais" },
            p: { meaning: "Probabilité de succès" },
        },
    },
    "math.probability.poisson-mean": {
        name: "Moyenne d'une variable de Poisson",
        description: "Le nombre attendu est égal au taux.",
        conditions: "\\lambda > 0",
        variables: {
            E: { meaning: "Espérance" },
            X: { meaning: "Variable aléatoire" },
            λ: { meaning: "Taux moyen" },
        },
    },
    "math.probability.poisson-variance": {
        name: "Variance d'une variable de Poisson",
        description: "La variance du comptage est égale au taux.",
        conditions: "\\lambda > 0",
        variables: {
            X: { meaning: "Variable aléatoire" },
            λ: { meaning: "Taux moyen" },
        },
    },
    "math.probability.memoryless": {
        name: "Absence de mémoire",
        description: "La loi exponentielle oublie le passé.",
        conditions: "X de loi exponentielle",
        variables: {
            P: { meaning: "Probabilité" },
            X: { meaning: "Temps d'attente" },
            s: { meaning: "Temps écoulé" },
            t: { meaning: "Temps supplémentaire" },
        },
    },
    "math.probability.total-expectation": {
        name: "Loi de l'espérance totale",
        description: "Espérance itérée sur une variable de conditionnement.",
        conditions: "X intégrable",
        variables: {
            E: { meaning: "Espérance" },
            X: { meaning: "Variable aléatoire" },
            Y: { meaning: "Variable de conditionnement" },
        },
    },
    "math.probability.cdf-definition": {
        name: "Fonction de répartition cumulative",
        description: "Probabilité qu'une variable ne dépasse pas x.",
        conditions: "Monotone, continue à droite, limites 0 et 1",
        variables: {
            F: { meaning: "Fonction de répartition" },
            x: { meaning: "Seuil" },
            P: { meaning: "Probabilité" },
            X: { meaning: "Variable aléatoire" },
        },
    },
    "math.combinatorics.factorial-recurrence": {
        name: "Récurrence de la factorielle",
        description: "Réduit une factorielle à la précédente.",
        conditions: "n \\geq 1 entier",
        variables: {
            n: { meaning: "Entier positif" },
        },
    },
    "math.combinatorics.binomial-symmetry": {
        name: "Symétrie des coefficients binomiaux",
        description: "Choisir k revient à choisir le complément.",
        conditions: "0 \\leq k \\leq n entiers",
        variables: {
            n: { meaning: "Nombre total d'éléments" },
            k: { meaning: "Éléments choisis" },
        },
    },
    "math.combinatorics.pascal": {
        name: "Règle de Pascal",
        description: "Construit chaque coefficient à partir de la ligne au-dessus.",
        conditions: "1 \\leq k \\leq n-1 entiers",
        variables: {
            n: { meaning: "Ligne" },
            k: { meaning: "Position dans la ligne" },
        },
    },
    "math.combinatorics.multinomial": {
        name: "Coefficient multinomial",
        description: "Nombre de façons de répartir n éléments en m groupes étiquetés.",
        conditions: "k_1 + k_2 + \\cdots + k_m = n",
        variables: {
            n: { meaning: "Nombre total d'éléments" },
            k_1: { meaning: "Taille du premier groupe" },
            k_2: { meaning: "Taille du deuxième groupe" },
            k_m: { meaning: "Taille du dernier groupe" },
            m: { meaning: "Nombre de groupes" },
        },
    },
    "math.combinatorics.circular-permutations": {
        name: "Permutations circulaires",
        description: "Arrangements de n éléments distincts en cercle.",
        conditions: "n \\geq 1 entier ; rotations identifiées",
        variables: {
            n: { meaning: "Nombre d'éléments" },
        },
    },
    "math.combinatorics.derangements": {
        name: "Dérangements",
        description: "Permutations sans point fixe.",
        conditions: "n \\geq 0 entier",
        variables: {
            D_n: { meaning: "Nombre de dérangements" },
            n: { meaning: "Nombre d'éléments" },
            k: { meaning: "Indice" },
        },
    },
    "math.combinatorics.derangement-recurrence": {
        name: "Récurrence des dérangements",
        description: "Nombre récursif de permutations sans point fixe.",
        conditions: "n \\geq 2 entier ; D_1 = 0, D_2 = 1",
        variables: {
            D_n: { meaning: "Nombre de dérangements" },
            n: { meaning: "Nombre d'éléments" },
        },
    },
    "math.combinatorics.stars-bars": {
        name: "Étoiles et barres",
        description: "Répartitions de n objets identiques dans k boîtes.",
        conditions: "n \\geq 0 et k \\geq 1 entiers",
        variables: {
            n: { meaning: "Éléments" },
            k: { meaning: "Boîtes" },
        },
    },
    "math.combinatorics.subsets": {
        name: "Nombre de sous-ensembles",
        description: "Nombre de tous les sous-ensembles d'un n-ensemble.",
        conditions: "n \\geq 0 entier",
        variables: {
            n: { meaning: "Taille de l'ensemble" },
        },
    },
    "math.combinatorics.stirling-second": {
        name: "Nombres de Stirling de seconde espèce",
        description: "Partitions d'un n-ensemble en k blocs non vides.",
        conditions: "0 \\leq k \\leq n entiers",
        variables: {
            S: { meaning: "Nombre de Stirling" },
            n: { meaning: "Taille de l'ensemble" },
            k: { meaning: "Blocs" },
            j: { meaning: "Indice" },
        },
    },
    "math.combinatorics.catalan": {
        name: "Nombre de Catalan",
        description: "Compte les chaînes de parenthèses équilibrées et bien d'autres structures.",
        conditions: "n \\geq 0 entier",
        variables: {
            C_n: { meaning: "Nombre de Catalan" },
            n: { meaning: "Ordre" },
        },
    },
    "math.combinatorics.fibonacci": {
        name: "Récurrence de Fibonacci",
        description: "Chaque terme est la somme des deux précédents.",
        conditions: "n \\geq 2 entier ; F_0 = 0, F_1 = 1",
        variables: {
            F_n: { meaning: "Terme de Fibonacci" },
            n: { meaning: "Indice" },
        },
    },
    "math.combinatorics.binet": {
        name: "Formule de Binet",
        description: "Forme fermée des nombres de Fibonacci.",
        conditions: "n \\geq 0 entier ; φ = (1+√5)/2",
        variables: {
            F_n: { meaning: "Terme de Fibonacci" },
            φ: { meaning: "Nombre d'or" },
            n: { meaning: "Indice" },
        },
    },
    "math.combinatorics.hockey-stick": {
        name: "Identité du bâton de hockey",
        description: "Une colonne du triangle de Pascal se somme en l'entrée suivante.",
        conditions: "0 \\leq r \\leq n entiers",
        variables: {
            i: { meaning: "Indice" },
            r: { meaning: "Indice inférieur fixe" },
            n: { meaning: "Limite supérieure" },
        },
    },
    "math.combinatorics.binomial-ratio": {
        name: "Rapport de coefficients binomiaux",
        description: "Relie des coefficients binomiaux voisins.",
        conditions: "1 \\leq k \\leq n entiers",
        variables: {
            n: { meaning: "Nombre total d'éléments" },
            k: { meaning: "Éléments choisis" },
        },
    },
    "math.combinatorics.handshake": {
        name: "Lemme des poignées de main",
        description: "Nombre de paires non ordonnées parmi n éléments.",
        conditions: "n \\geq 2 entier",
        variables: {
            n: { meaning: "Nombre de personnes" },
        },
    },
    "math.combinatorics.inclusion-exclusion": {
        name: "Inclusion-exclusion (deux ensembles)",
        description: "Cardinal d'une réunion de deux ensembles.",
        conditions: "Ensembles finis",
        variables: {
            A: { meaning: "Premier ensemble" },
            B: { meaning: "Deuxième ensemble" },
        },
    },
    "math.combinatorics.bell-recurrence": {
        name: "Récurrence des nombres de Bell",
        description: "Compte les partitions d'un ensemble de taille n+1.",
        conditions: "n \\geq 0 entier ; B_0 = 1",
        variables: {
            B: { meaning: "Nombre de Bell" },
            n: { meaning: "Taille de l'ensemble" },
            k: { meaning: "Indice" },
        },
    },
    "math.linalg.det-2x2": {
        name: "Déterminant d'une matrice 2x2",
        description: "Facteur d'aire signé d'une application linéaire plane.",
        conditions: "Matrice carrée sur un corps",
        variables: {
            a: { meaning: "Coefficient en haut à gauche" },
            b: { meaning: "Coefficient en haut à droite" },
            c: { meaning: "Coefficient en bas à gauche" },
            d: { meaning: "Coefficient en bas à droite" },
        },
    },
    "math.linalg.inverse-2x2": {
        name: "Inverse d'une matrice 2x2",
        description: "Forme fermée de l'inverse d'une matrice 2x2.",
        conditions: "ad - bc \\neq 0",
        variables: {
            A: { meaning: "Matrice" },
            a: { meaning: "Coefficient en haut à gauche" },
            b: { meaning: "Coefficient en haut à droite" },
            c: { meaning: "Coefficient en bas à gauche" },
            d: { meaning: "Coefficient en bas à droite" },
        },
    },
    "math.linalg.eigen-equation": {
        name: "Équation aux valeurs propres",
        description: "Un vecteur n'est que dilaté par la matrice.",
        conditions: "v \\neq 0",
        variables: {
            A: { meaning: "Matrice" },
            v: { meaning: "Vecteur propre" },
            λ: { meaning: "Valeur propre" },
        },
    },
    "math.linalg.characteristic": {
        name: "Polynôme caractéristique",
        description: "Les valeurs propres sont les racines de ce déterminant.",
        conditions: "Matrice carrée A",
        variables: {
            A: { meaning: "Matrice" },
            λ: { meaning: "Valeur propre" },
            I: { meaning: "Matrice identité" },
        },
    },
    "math.linalg.trace": {
        name: "Trace d'une matrice",
        description: "Somme des coefficients diagonaux.",
        conditions: "Matrice carrée",
        variables: {
            A: { meaning: "Matrice" },
            i: { meaning: "Indice diagonal" },
            "a_{ii}": { meaning: "Coefficient diagonal" },
        },
    },
    "math.linalg.det-product": {
        name: "Déterminant d'un produit",
        description: "Le déterminant est multiplicatif.",
        conditions: "Matrices carrées de même taille",
        variables: {
            A: { meaning: "Première matrice" },
            B: { meaning: "Deuxième matrice" },
        },
    },
    "math.linalg.det-inverse": {
        name: "Déterminant d'une inverse",
        description: "Inverser une matrice inverse son déterminant.",
        conditions: "\\det(A) \\neq 0",
        variables: {
            A: { meaning: "Matrice inversible" },
        },
    },
    "math.linalg.det-transpose": {
        name: "Déterminant d'une transposée",
        description: "La transposition conserve le déterminant.",
        conditions: "Matrice carrée",
        variables: {
            A: { meaning: "Matrice carrée" },
        },
    },
    "math.linalg.rank-nullity": {
        name: "Théorème du rang",
        description: "Les dimensions de l'image et du noyau remplissent le domaine.",
        conditions: "A est une matrice à n colonnes",
        variables: {
            A: { meaning: "Application linéaire" },
            n: { meaning: "Dimension de l'ensemble de définition" },
        },
    },
    "math.linalg.cramer": {
        name: "Règle de Cramer",
        description: "Résout un système linéaire carré avec des déterminants.",
        conditions: "\\det(A) \\neq 0",
        variables: {
            x_i: { meaning: "Composante de la solution" },
            A_i: { meaning: "Matrice avec colonne remplacée" },
            A: { meaning: "Matrice des coefficients" },
        },
    },
    "math.linalg.diagonalization": {
        name: "Diagonalisation",
        description: "Factorise une matrice diagonalisable en données propres.",
        conditions: "A possède une base de vecteurs propres",
        variables: {
            A: { meaning: "Matrice" },
            P: { meaning: "Matrice des vecteurs propres" },
            D: { meaning: "Matrice diagonale des valeurs propres" },
        },
    },
    "math.linalg.eigen-sum": {
        name: "Somme des valeurs propres",
        description: "Les valeurs propres somment à la trace.",
        conditions: "Matrice carrée avec multiplicité algébrique",
        variables: {
            i: { meaning: "Indice" },
            n: { meaning: "Taille de la matrice" },
            λ: { meaning: "Valeur propre" },
            A: { meaning: "Matrice" },
        },
    },
    "math.linalg.eigen-product": {
        name: "Produit des valeurs propres",
        description: "Les valeurs propres multiplient au déterminant.",
        conditions: "Matrice carrée avec multiplicité algébrique",
        variables: {
            i: { meaning: "Indice" },
            n: { meaning: "Taille de la matrice" },
            λ: { meaning: "Valeur propre" },
            A: { meaning: "Matrice" },
        },
    },
    "math.linalg.cayley-hamilton": {
        name: "Théorème de Cayley-Hamilton",
        description: "Toute matrice annule son propre polynôme caractéristique.",
        conditions: "Matrice carrée sur un corps",
        variables: {
            p: { meaning: "Polynôme caractéristique" },
            A: { meaning: "Matrice" },
        },
    },
    "math.linalg.rank-product": {
        name: "Rang d'un produit",
        description: "La multiplication ne peut pas augmenter le rang.",
        conditions: "Formes compatibles",
        variables: {
            A: { meaning: "Première matrice" },
            B: { meaning: "Deuxième matrice" },
        },
    },
    "math.linalg.lu": {
        name: "Décomposition LU",
        description: "Factorise une matrice en parties triangulaires inférieure et supérieure.",
        conditions: "Mineurs principaux dominants non nuls (sans pivotage)",
        variables: {
            A: { meaning: "Matrice" },
            L: { meaning: "Matrice triangulaire inférieure" },
            U: { meaning: "Matrice triangulaire supérieure" },
        },
    },
    "math.linalg.svd": {
        name: "Décomposition en valeurs singulières",
        description: "Facteurs orthogonaux avec une diagonale de valeurs singulières.",
        conditions: "Matrice réelle ou complexe ; U et V orthogonales",
        variables: {
            A: { meaning: "Matrice" },
            U: { meaning: "Vecteurs singuliers à gauche" },
            Σ: { meaning: "Matrice des valeurs singulières" },
            V: { meaning: "Vecteurs singuliers à droite" },
        },
    },
    "math.linalg.positive-definite": {
        name: "Définie positive",
        description: "Une matrice symétrique est définie positive lorsque ceci est vrai.",
        conditions: "x \\neq 0 ; toutes les valeurs propres positives",
        variables: {
            x: { meaning: "Vecteur non nul" },
            A: { meaning: "Matrice symétrique" },
        },
    },
    "math.linalg.det-triangular": {
        name: "Déterminant d'une matrice triangulaire",
        description: "Le déterminant est le produit de la diagonale.",
        conditions: "Matrice triangulaire supérieure 2x2",
        variables: {
            a: { meaning: "Premier coefficient diagonal" },
            b: { meaning: "Coefficient hors diagonale" },
            c: { meaning: "Deuxième coefficient diagonal" },
        },
    },
    "math.linalg.trace-product": {
        name: "Propriété cyclique de la trace",
        description: "La trace est invariante par permutation cyclique.",
        conditions: "Formes compatibles pour que les deux produits soient carrés",
        variables: {
            A: { meaning: "Première matrice" },
            B: { meaning: "Deuxième matrice" },
        },
    },
    "math.linalg.adjugate": {
        name: "Inverse par la comatrice",
        description: "Inverse via la matrice complémentaire.",
        conditions: "\\det(A) \\neq 0",
        variables: {
            A: { meaning: "Matrice inversible" },
        },
    },
    "math.linalg.qr": {
        name: "Décomposition QR",
        description: "Factorise une matrice en parties orthogonale et triangulaire.",
        conditions: "A est de rang colonne plein",
        variables: {
            A: { meaning: "Matrice" },
            Q: { meaning: "Matrice orthogonale" },
            R: { meaning: "Matrice triangulaire supérieure" },
        },
    },
    "math.matrices.addition": {
        name: "Addition matricielle",
        description: "Les coefficients s'ajoutent composante par composante.",
        conditions: "A et B de même forme",
        variables: {
            A: { meaning: "Première matrice" },
            B: { meaning: "Deuxième matrice" },
            i: { meaning: "Indice de ligne" },
            j: { meaning: "Indice de colonne" },
            "a_{ij}": { meaning: "Coefficient de A" },
            "b_{ij}": { meaning: "Coefficient de B" },
        },
    },
    "math.matrices.multiplication": {
        name: "Multiplication matricielle",
        description: "Les lignes de la première matrice rencontrent les colonnes de la seconde.",
        conditions: "Colonnes de A égales aux lignes de B",
        variables: {
            A: { meaning: "Première matrice" },
            B: { meaning: "Deuxième matrice" },
            i: { meaning: "Indice de ligne" },
            j: { meaning: "Indice de colonne" },
            k: { meaning: "Indice de sommation" },
            "a_{ik}": { meaning: "Coefficient de A" },
            "b_{kj}": { meaning: "Coefficient de B" },
        },
    },
    "math.matrices.transpose-product": {
        name: "Transposée d'un produit",
        description: "La transposition inverse l'ordre des facteurs.",
        conditions: "Formes compatibles",
        variables: {
            A: { meaning: "Première matrice" },
            B: { meaning: "Deuxième matrice" },
        },
    },
    "math.matrices.inverse-product": {
        name: "Inverse d'un produit",
        description: "L'inversion inverse l'ordre des facteurs.",
        conditions: "A et B inversibles",
        variables: {
            A: { meaning: "Première matrice" },
            B: { meaning: "Deuxième matrice" },
        },
    },
    "math.matrices.rotation": {
        name: "Matrice de rotation",
        description: "Rotation antihoraire dans le plan.",
        conditions: "θ mesuré en radians",
        variables: {
            R: { meaning: "Matrice de rotation" },
            θ: { meaning: "Angle de rotation" },
        },
    },
    "math.matrices.commutator": {
        name: "Commutateur matriciel",
        description: "Mesure le défaut de commutation.",
        conditions: "Matrices carrées de même taille",
        variables: {
            A: { meaning: "Première matrice" },
            B: { meaning: "Deuxième matrice" },
        },
    },
    "math.matrices.orthogonal": {
        name: "Matrice orthogonale",
        description: "Les colonnes forment une base orthonormée.",
        conditions: "Matrice réelle carrée",
        variables: {
            Q: { meaning: "Matrice orthogonale" },
            I: { meaning: "Matrice identité" },
        },
    },
    "math.matrices.symmetric": {
        name: "Matrice symétrique",
        description: "Une matrice égale à sa transposée.",
        conditions: "Matrice carrée",
        variables: {
            A: { meaning: "Matrice" },
        },
    },
    "math.matrices.skew-symmetric": {
        name: "Matrice antisymétrique",
        description: "Une matrice égale à l'opposée de sa transposée.",
        conditions: "Matrice carrée ; coefficients diagonaux nuls",
        variables: {
            A: { meaning: "Matrice" },
        },
    },
    "math.matrices.idempotent": {
        name: "Matrice idempotente",
        description: "Une projection est égale à son propre carré.",
        conditions: "Matrice carrée",
        variables: {
            A: { meaning: "Matrice" },
        },
    },
    "math.matrices.nilpotent": {
        name: "Matrice nilpotente",
        description: "Une puissance de la matrice s'annule.",
        conditions: "k entier positif",
        variables: {
            A: { meaning: "Matrice" },
            k: { meaning: "Indice de nilpotence" },
        },
    },
    "math.matrices.diagonal-power": {
        name: "Puissance d'une matrice diagonale",
        description: "Élever une matrice diagonale à une puissance élève chaque coefficient.",
        conditions: "k entier positif ou nul",
        variables: {
            D: { meaning: "Matrice diagonale" },
            k: { meaning: "Exposant" },
            d_1: { meaning: "Premier coefficient diagonal" },
            d_n: { meaning: "Dernier coefficient diagonal" },
            n: { meaning: "Taille de la matrice" },
        },
    },
    "math.matrices.frobenius-norm": {
        name: "Norme de Frobenius",
        description: "Norme euclidienne des coefficients.",
        conditions: "Toute matrice réelle ou complexe",
        variables: {
            A: { meaning: "Matrice" },
            i: { meaning: "Indice de ligne" },
            j: { meaning: "Indice de colonne" },
            "a_{ij}": { meaning: "Coefficient de la matrice" },
        },
    },
    "math.matrices.vandermonde-determinant": {
        name: "Déterminant de Vandermonde",
        description: "Le déterminant s'annule quand deux nœuds coïncident.",
        conditions: "Des nœuds distincts donnent un déterminant non nul",
        variables: {
            x_1: { meaning: "Premier nœud" },
            x_2: { meaning: "Deuxième nœud" },
            x_3: { meaning: "Troisième nœud" },
            i: { meaning: "Indice de ligne" },
            j: { meaning: "Indice de colonne" },
        },
    },
    "math.vectors.dot-components": {
        name: "Produit scalaire (composantes)",
        description: "Produit scalaire à partir des coordonnées.",
        conditions: "Vecteurs de même dimension",
        variables: {
            a: { meaning: "Premier vecteur" },
            b: { meaning: "Deuxième vecteur" },
            i: { meaning: "Indice" },
            n: { meaning: "Dimension" },
            a_i: { meaning: "Composante de a" },
            b_i: { meaning: "Composante de b" },
        },
    },
    "math.vectors.dot-geometric": {
        name: "Produit scalaire (géométrique)",
        description: "Produit scalaire à partir des longueurs et de l'angle.",
        conditions: "Espace euclidien",
        variables: {
            a: { meaning: "Premier vecteur" },
            b: { meaning: "Deuxième vecteur" },
            θ: { meaning: "Angle entre eux" },
        },
    },
    "math.vectors.cross-magnitude": {
        name: "Norme du produit vectoriel",
        description: "Aire du parallélogramme engendré par deux vecteurs.",
        conditions: "Espace euclidien tridimensionnel",
        variables: {
            a: { meaning: "Premier vecteur" },
            b: { meaning: "Deuxième vecteur" },
            θ: { meaning: "Angle entre eux" },
        },
    },
    "math.vectors.triple-product": {
        name: "Produit mixte",
        description: "Volume signé du parallélépipède.",
        conditions: "Espace euclidien tridimensionnel",
        variables: {
            a: { meaning: "Premier vecteur" },
            b: { meaning: "Deuxième vecteur" },
            c: { meaning: "Troisième vecteur" },
        },
    },
    "math.vectors.norm": {
        name: "Norme euclidienne",
        description: "Longueur induite par le produit scalaire.",
        conditions: "Espace euclidien",
        variables: {
            a: { meaning: "Vecteur" },
            i: { meaning: "Indice" },
            n: { meaning: "Dimension" },
            a_i: { meaning: "Composante" },
        },
    },
    "math.vectors.unit": {
        name: "Vecteur unitaire",
        description: "Normalise un vecteur à une longueur unité.",
        conditions: "u \\neq 0",
        variables: {
            u: { meaning: "Vecteur" },
        },
    },
    "math.vectors.addition": {
        name: "Addition vectorielle",
        description: "Les vecteurs s'ajoutent composante par composante.",
        conditions: "Vecteurs de même dimension",
        variables: {
            a: { meaning: "Premier vecteur" },
            b: { meaning: "Deuxième vecteur" },
            i: { meaning: "Indice de composante" },
        },
    },
    "math.vectors.scalar-multiplication": {
        name: "Multiplication par un scalaire",
        description: "Un scalaire met à l'échelle chaque composante.",
        conditions: "Tout scalaire et vecteur",
        variables: {
            λ: { meaning: "Scalaire" },
            a: { meaning: "Vecteur" },
            i: { meaning: "Indice de composante" },
        },
    },
    "math.vectors.projection": {
        name: "Projection vectorielle",
        description: "Composante de v le long de u.",
        conditions: "u \\neq 0",
        variables: {
            u: { meaning: "Vecteur directeur" },
            v: { meaning: "Vecteur projeté" },
        },
    },
    "math.vectors.perpendicular": {
        name: "Critère d'orthogonalité",
        description: "Un produit scalaire nul signifie orthogonal.",
        conditions: "Vecteurs non nuls pour la réciproque",
        variables: {
            a: { meaning: "Premier vecteur" },
            b: { meaning: "Deuxième vecteur" },
        },
    },
    "math.vectors.distributive": {
        name: "Distributivité du produit scalaire",
        description: "Le produit scalaire est linéaire en son second argument.",
        conditions: "Vecteurs de même dimension",
        variables: {
            a: { meaning: "Premier vecteur" },
            b: { meaning: "Deuxième vecteur" },
            c: { meaning: "Troisième vecteur" },
        },
    },
    "math.vectors.distance": {
        name: "Distance entre vecteurs",
        description: "Longueur du vecteur différence.",
        conditions: "Espace euclidien",
        variables: {
            d: { meaning: "Distance" },
            a: { meaning: "Premier vecteur" },
            b: { meaning: "Deuxième vecteur" },
        },
    },
    "math.vectors.cross-anticommutative": {
        name: "Anticommutativité du produit vectoriel",
        description: "Échanger les facteurs change le signe.",
        conditions: "Espace euclidien tridimensionnel",
        variables: {
            a: { meaning: "Premier vecteur" },
            b: { meaning: "Deuxième vecteur" },
        },
    },
    "math.vectors.triple-product-expansion": {
        name: "Double produit vectoriel",
        description: "Développe un produit vectoriel imbriqué.",
        conditions: "Espace euclidien tridimensionnel",
        variables: {
            a: { meaning: "Premier vecteur" },
            b: { meaning: "Deuxième vecteur" },
            c: { meaning: "Troisième vecteur" },
        },
    },
    "math.numbertheory.division-algorithm": {
        name: "Algorithme de division",
        description: "Quotient et reste de la division entière.",
        conditions: "a, q entiers ; b > 0",
        variables: {
            a: { meaning: "Dividende" },
            b: { meaning: "Diviseur" },
            q: { meaning: "Quotient" },
            r: { meaning: "Reste" },
        },
    },
    "math.numbertheory.euclid": {
        name: "Algorithme d'Euclide",
        description: "Calcule le plus grand commun diviseur par reste.",
        conditions: "b \\neq 0 ; entiers positifs",
        variables: {
            a: { meaning: "Premier entier" },
            b: { meaning: "Deuxième entier" },
        },
    },
    "math.numbertheory.lcm-gcd": {
        name: "Produit PPCM et PGCD",
        description: "Plus petit commun multiple fois plus grand commun diviseur.",
        conditions: "a, b > 0",
        variables: {
            a: { meaning: "Premier entier positif" },
            b: { meaning: "Deuxième entier positif" },
        },
    },
    "math.numbertheory.congruence": {
        name: "Définition de la congruence",
        description: "Deux entiers sont congrus quand leur différence est divisible.",
        conditions: "n > 0",
        variables: {
            a: { meaning: "Premier entier" },
            b: { meaning: "Deuxième entier" },
            n: { meaning: "Module" },
        },
    },
    "math.numbertheory.fermat-little": {
        name: "Petit théorème de Fermat",
        description: "L'exponentiation est périodique modulo un nombre premier.",
        conditions: "p premier",
        variables: {
            a: { meaning: "Base entière" },
            p: { meaning: "Module premier" },
        },
    },
    "math.numbertheory.euler-theorem": {
        name: "Théorème d'Euler",
        description: "Généralise Fermat aux modules composés.",
        conditions: "gcd(a, n) = 1 ; n \\geq 1",
        variables: {
            a: { meaning: "Base entière" },
            φ: { meaning: "Indicatrice d'Euler" },
            n: { meaning: "Module" },
        },
    },
    "math.numbertheory.wilson": {
        name: "Théorème de Wilson",
        description: "Caractérise les nombres premiers par une congruence de factorielle.",
        conditions: "p premier",
        variables: {
            p: { meaning: "Module premier" },
        },
    },
    "math.numbertheory.divisor-sum": {
        name: "Somme des diviseurs",
        description: "Additionne tous les diviseurs positifs.",
        conditions: "n \\geq 1",
        variables: {
            σ: { meaning: "Somme des diviseurs" },
            n: { meaning: "Entier positif" },
            d: { meaning: "Diviseur" },
        },
    },
    "math.numbertheory.totient-product": {
        name: "Indicatrice d'Euler",
        description: "Calcule l'indicatrice à partir des facteurs premiers.",
        conditions: "n \\geq 1 ; produit sur les nombres premiers distincts",
        variables: {
            φ: { meaning: "Indicatrice d'Euler" },
            n: { meaning: "Entier positif" },
            p: { meaning: "Diviseur premier" },
        },
    },
    "math.numbertheory.totient-sum": {
        name: "Somme des indicatrices sur les diviseurs",
        description: "Les indicatrices des diviseurs somment à n.",
        conditions: "n \\geq 1",
        variables: {
            d: { meaning: "Diviseur" },
            n: { meaning: "Entier positif" },
            φ: { meaning: "Indicatrice d'Euler" },
        },
    },
    "math.numbertheory.divisor-count": {
        name: "Nombre de diviseurs",
        description: "Compte les diviseurs à partir de la factorisation première.",
        conditions: "n = p_1^{a_1}\\cdots p_k^{a_k}",
        variables: {
            τ: { meaning: "Nombre de diviseurs" },
            n: { meaning: "Entier positif" },
            k: { meaning: "Nombre de facteurs premiers" },
            a_i: { meaning: "Exposant d'un facteur premier" },
        },
    },
    "math.numbertheory.sigma-prime-power": {
        name: "Somme des diviseurs d'une puissance de premier",
        description: "Somme géométrique sur les puissances d'un nombre premier.",
        conditions: "p premier, k \\geq 0 entier",
        variables: {
            σ: { meaning: "Somme des diviseurs" },
            p: { meaning: "Nombre premier" },
            k: { meaning: "Exposant" },
        },
    },
    "math.numbertheory.pythagorean-triple": {
        name: "Formule d'Euclide pour les triplets pythagoriciens",
        description: "Génère des triangles rectangles primitifs.",
        conditions:
            "m > n > 0 ; premiers entre eux et de parités opposées pour les triplets primitifs",
        variables: {
            a: { meaning: "Premier côté de l'angle droit" },
            b: { meaning: "Deuxième côté de l'angle droit" },
            c: { meaning: "Hypoténuse" },
            m: { meaning: "Plus grand paramètre" },
            n: { meaning: "Plus petit paramètre" },
        },
    },
    "math.numbertheory.binomial-divisibility": {
        name: "Divisibilité binomiale par un premier",
        description: "Les coefficients binomiaux intermédiaires sont divisibles par le premier.",
        conditions: "p premier ; 0 < k < p",
        variables: {
            p: { meaning: "Nombre premier" },
            k: { meaning: "Indice" },
        },
    },
    "math.analytic.midpoint": {
        name: "Milieu d'un segment",
        description: "Milieu de deux points dans le plan.",
        conditions: "Plan euclidien",
        variables: {
            M: { meaning: "Milieu" },
            x_1: { meaning: "Première abscisse" },
            x_2: { meaning: "Deuxième abscisse" },
            y_1: { meaning: "Première ordonnée" },
            y_2: { meaning: "Deuxième ordonnée" },
        },
    },
    "math.analytic.slope": {
        name: "Pente d'une droite",
        description: "Différence de pente entre deux points.",
        conditions: "x_1 \\neq x_2",
        variables: {
            m: { meaning: "Pente" },
            x_1: { meaning: "Première abscisse" },
            x_2: { meaning: "Deuxième abscisse" },
            y_1: { meaning: "Première ordonnée" },
            y_2: { meaning: "Deuxième ordonnée" },
        },
    },
    "math.analytic.slope-intercept": {
        name: "Forme pente-ordonnée à l'origine",
        description: "Équation d'une droite non verticale.",
        conditions: "Tout x réel",
        variables: {
            y: { meaning: "Coordonnée dépendante" },
            m: { meaning: "Pente" },
            x: { meaning: "Coordonnée indépendante" },
            b: { meaning: "Ordonnée à l'origine" },
        },
    },
    "math.analytic.point-slope": {
        name: "Forme point-pente",
        description: "Droite passant par un point avec une pente donnée.",
        conditions: "Tout x réel",
        variables: {
            y: { meaning: "Coordonnée dépendante" },
            y_1: { meaning: "Ordonnée du point" },
            m: { meaning: "Pente" },
            x: { meaning: "Coordonnée indépendante" },
            x_1: { meaning: "Abscisse du point" },
        },
    },
    "math.analytic.general-line": {
        name: "Équation générale d'une droite",
        description: "Forme implicite d'une droite dans le plan.",
        conditions: "A et B non tous deux nuls",
        variables: {
            A: { meaning: "Coefficient en x" },
            B: { meaning: "Coefficient en y" },
            C: { meaning: "Constante" },
            x: { meaning: "Abscisse" },
            y: { meaning: "Ordonnée" },
        },
    },
    "math.analytic.point-line-distance": {
        name: "Distance d'un point à une droite",
        description: "Distance perpendiculaire à une droite.",
        conditions: "A et B non tous deux nuls",
        variables: {
            d: { meaning: "Distance" },
            A: { meaning: "Coefficient en x" },
            B: { meaning: "Coefficient en y" },
            C: { meaning: "Constante" },
            x_0: { meaning: "Abscisse du point" },
            y_0: { meaning: "Ordonnée du point" },
        },
    },
    "math.analytic.circle": {
        name: "Équation d'un cercle",
        description: "Cercle de centre (h, k).",
        conditions: "r > 0",
        variables: {
            x: { meaning: "Abscisse" },
            h: { meaning: "Abscisse du centre" },
            y: { meaning: "Ordonnée" },
            k: { meaning: "Ordonnée du centre" },
            r: { meaning: "Rayon" },
        },
    },
    "math.analytic.ellipse": {
        name: "Équation d'une ellipse",
        description: "Ellipse centrée à l'origine.",
        conditions: "a, b > 0",
        variables: {
            x: { meaning: "Abscisse" },
            a: { meaning: "Demi-grand axe" },
            y: { meaning: "Ordonnée" },
            b: { meaning: "Demi-petit axe" },
        },
    },
    "math.analytic.hyperbola": {
        name: "Équation d'une hyperbole",
        description: "Hyperbole s'ouvrant le long de l'axe des x.",
        conditions: "a, b > 0",
        variables: {
            x: { meaning: "Abscisse" },
            a: { meaning: "Demi-axe transverse" },
            y: { meaning: "Ordonnée" },
            b: { meaning: "Demi-axe conjugué" },
        },
    },
    "math.analytic.parabola": {
        name: "Équation d'une parabole",
        description: "Parabole de sommet (h, k) et de paramètre focal p.",
        conditions: "p \\neq 0",
        variables: {
            x: { meaning: "Abscisse" },
            h: { meaning: "Abscisse du sommet" },
            p: { meaning: "Paramètre focal" },
            y: { meaning: "Ordonnée" },
            k: { meaning: "Ordonnée du sommet" },
        },
    },
    "math.analytic.ellipse-eccentricity": {
        name: "Excentricité d'une ellipse",
        description: "Mesure de forme entre cercle et ellipse dégénérée.",
        conditions: "0 < b \\leq a",
        variables: {
            e: { meaning: "Excentricité" },
            a: { meaning: "Demi-grand axe" },
            b: { meaning: "Demi-petit axe" },
        },
    },
    "math.analytic.hyperbola-asymptotes": {
        name: "Asymptotes d'une hyperbole",
        description: "Droites approchées loin du centre.",
        conditions: "a > 0",
        variables: {
            y: { meaning: "Ordonnée" },
            a: { meaning: "Demi-axe transverse" },
            b: { meaning: "Demi-axe conjugué" },
            x: { meaning: "Abscisse" },
        },
    },
    "math.analytic.perpendicular-lines": {
        name: "Droites perpendiculaires",
        description: "Produit des pentes de droites perpendiculaires.",
        conditions: "Aucune des droites n'est verticale",
        variables: {
            m_1: { meaning: "Première pente" },
            m_2: { meaning: "Deuxième pente" },
        },
    },
    "math.analytic.triangle-area-coordinates": {
        name: "Aire d'un triangle à partir des coordonnées",
        description: "Formule des lacets pour un triangle.",
        conditions: "Sommets non alignés",
        variables: {
            A: { meaning: "Aire" },
            x_1: { meaning: "Abscisse du premier sommet" },
            x_2: { meaning: "Abscisse du deuxième sommet" },
            x_3: { meaning: "Abscisse du troisième sommet" },
            y_1: { meaning: "Ordonnée du premier sommet" },
            y_2: { meaning: "Ordonnée du deuxième sommet" },
            y_3: { meaning: "Ordonnée du troisième sommet" },
        },
    },
    "math.diffeq.exponential-solution": {
        name: "Équation de croissance exponentielle",
        description: "L'équation linéaire du premier ordre la plus simple.",
        conditions: "k constant",
        variables: {
            y: { meaning: "État" },
            x: { meaning: "Variable indépendante" },
            k: { meaning: "Constante de vitesse" },
            C: { meaning: "Constante initiale" },
        },
    },
    "math.diffeq.characteristic": {
        name: "Équation caractéristique",
        description: "Équation auxiliaire d'une EDO linéaire du second ordre.",
        conditions: "a \\neq 0 ; coefficients constants",
        variables: {
            a: { meaning: "Coefficient de la dérivée seconde" },
            r: { meaning: "Racine caractéristique" },
            b: { meaning: "Coefficient de la dérivée première" },
            c: { meaning: "Coefficient de la fonction" },
        },
    },
    "math.diffeq.damped-oscillator": {
        name: "Oscillateur harmonique amorti",
        description: "Système masse-ressort avec amortissement.",
        conditions: "m > 0 ; les primes désignent les dérivées temporelles",
        variables: {
            m: { meaning: "Masse" },
            x: { meaning: "Déplacement" },
            c: { meaning: "Coefficient d'amortissement" },
            k: { meaning: "Constante de raideur" },
        },
    },
    "math.diffeq.harmonic": {
        name: "Oscillateur harmonique simple",
        description: "Oscillateur non amorti de pulsation omega.",
        conditions: "\\omega > 0",
        variables: {
            x: { meaning: "Déplacement" },
            ω: { meaning: "Pulsation" },
        },
    },
    "math.diffeq.logistic": {
        name: "Équation logistique",
        description: "Croissance d'une population avec capacité limite.",
        conditions: "r, K > 0",
        variables: {
            P: { meaning: "Population" },
            t: { meaning: "Temps" },
            r: { meaning: "Taux de croissance" },
            K: { meaning: "Capacité limite" },
        },
    },
    "math.diffeq.newton-cooling": {
        name: "Loi de refroidissement de Newton",
        description: "La température se rapproche de la valeur ambiante.",
        conditions: "k > 0",
        variables: {
            T: { meaning: "Température" },
            t: { meaning: "Temps" },
            k: { meaning: "Constante de refroidissement" },
            T_a: { meaning: "Température ambiante" },
        },
    },
    "math.diffeq.newton-cooling-solution": {
        name: "Solution du refroidissement de Newton",
        description: "Approche exponentielle de la température ambiante.",
        conditions: "k > 0",
        variables: {
            T: { meaning: "Température" },
            t: { meaning: "Temps" },
            T_a: { meaning: "Température ambiante" },
            T_0: { meaning: "Température initiale" },
            k: { meaning: "Constante de refroidissement" },
        },
    },
    "math.diffeq.radioactive-decay": {
        name: "Décroissance radioactive",
        description: "Décroissance exponentielle d'une population instable.",
        conditions: "\\lambda > 0",
        variables: {
            N: { meaning: "Nombre de noyaux" },
            t: { meaning: "Temps" },
            N_0: { meaning: "Nombre initial" },
            λ: { meaning: "Constante de décroissance" },
        },
    },
    "math.diffeq.separation": {
        name: "Séparation des variables",
        description: "Sépare une équation séparable en deux intégrales.",
        conditions: "g(y) \\neq 0",
        variables: {
            y: { meaning: "Variable dépendante" },
            x: { meaning: "Variable indépendante" },
            f: { meaning: "Fonction de x" },
            g: { meaning: "Fonction de y" },
        },
    },
    "math.diffeq.wronskian": {
        name: "Wronskien",
        description: "Déterminant testant l'indépendance linéaire des solutions.",
        conditions: "Solutions dérivables",
        variables: {
            W: { meaning: "Wronskien" },
            y_1: { meaning: "Première solution" },
            y_2: { meaning: "Deuxième solution" },
        },
    },
    "math.diffeq.integrating-factor": {
        name: "Facteur intégrant",
        description: "Facteur rendant une EDO linéaire exacte.",
        conditions: "p continue",
        variables: {
            μ: { meaning: "Facteur intégrant" },
            x: { meaning: "Variable indépendante" },
            p: { meaning: "Fonction coefficient" },
        },
    },
    "math.diffeq.exact": {
        name: "Équation différentielle exacte",
        description: "Condition d'intégrabilité pour une fonction potentielle.",
        conditions: "M et N continûment dérivables sur un domaine simplement connexe",
        variables: {
            M: { meaning: "Première composante" },
            N: { meaning: "Deuxième composante" },
            x: { meaning: "Première variable" },
            y: { meaning: "Deuxième variable" },
        },
    },
    "math.diffeq.heat": {
        name: "Équation de la chaleur",
        description: "Diffusion de la température ou de la concentration.",
        conditions: "\\alpha > 0",
        variables: {
            u: { meaning: "Champ" },
            t: { meaning: "Temps" },
            α: { meaning: "Diffusivité" },
            x: { meaning: "Position" },
        },
    },
    "math.diffeq.logistic-solution": {
        name: "Solution de l'équation logistique",
        description: "Courbe de population en forme de S.",
        conditions: "0 < P_0 < K ; r > 0",
        variables: {
            P: { meaning: "Population" },
            t: { meaning: "Temps" },
            K: { meaning: "Capacité limite" },
            P_0: { meaning: "Population initiale" },
            r: { meaning: "Taux de croissance" },
        },
    },
};

export default { locale, formulas };
