import type { FormulaOverlay, OverlayLocale } from "../types.js";

const locale: OverlayLocale = "de";

const formulas: Record<string, FormulaOverlay> = {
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
    "math.algebra.binomial-square": {
        name: "Quadrat eines Binoms",
        description: "Ausmultiplizieren einer quadrierten Summe.",
        conditions: "Gilt in jedem kommutativen Ring",
        variables: {
            a: { meaning: "Erster Term" },
            b: { meaning: "Zweiter Term" },
        },
    },
    "math.algebra.difference-squares": {
        name: "Differenz von Quadraten",
        description: "Faktorisierung einer Differenz zweier Quadrate.",
        conditions: "Gilt in jedem kommutativen Ring",
        variables: {
            a: { meaning: "Erster Term" },
            b: { meaning: "Zweiter Term" },
        },
    },
    "math.algebra.cube-sum": {
        name: "Kubus einer Summe",
        description: "Ausmultiplizieren einer Kubiksumme.",
        conditions: "Gilt in jedem kommutativen Ring",
        variables: {
            a: { meaning: "Erster Term" },
            b: { meaning: "Zweiter Term" },
        },
    },
    "math.algebra.log-product": {
        name: "Logarithmus eines Produkts",
        description: "Ein Produkt wird zur Summe von Logarithmen.",
        conditions: "b > 0, b \\neq 1, x > 0, y > 0",
        variables: {
            b: { meaning: "Basis" },
            x: { meaning: "Erster Faktor" },
            y: { meaning: "Zweiter Faktor" },
        },
    },
    "math.algebra.log-quotient": {
        name: "Logarithmus eines Quotienten",
        description: "Ein Quotient wird zur Differenz von Logarithmen.",
        conditions: "b > 0, b \\neq 1, x > 0, y > 0",
        variables: {
            b: { meaning: "Basis" },
            x: { meaning: "Zähler" },
            y: { meaning: "Nenner" },
        },
    },
    "math.algebra.log-power": {
        name: "Logarithmus einer Potenz",
        description: "Ein Exponent rückt vor den Logarithmus.",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "Basis" },
            x: { meaning: "Argument" },
            n: { meaning: "Exponent" },
        },
    },
    "math.algebra.change-of-base": {
        name: "Basiswechsel beim Logarithmus",
        description: "Wandelt einen Logarithmus in eine andere Basis um.",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "Ursprüngliche Basis" },
            x: { meaning: "Argument" },
        },
    },
    "math.algebra.arithmetic-sequence": {
        name: "Arithmetische Folge",
        description: "n-tes Glied einer arithmetischen Folge.",
        conditions: "n \\geq 1 ganzzahlig",
        variables: {
            a: { meaning: "Erster Term" },
            d: { meaning: "Differenz" },
            n: { meaning: "Gliedindex" },
        },
    },
    "math.algebra.geometric-sequence": {
        name: "Geometrische Folge",
        description: "n-tes Glied einer geometrischen Folge.",
        conditions: "n \\geq 1 ganzzahlig",
        variables: {
            a: { meaning: "Erster Term" },
            r: { meaning: "Quotient" },
            n: { meaning: "Gliedindex" },
        },
    },
    "math.algebra.arithmetic-series": {
        name: "Summe einer arithmetischen Reihe",
        description: "Summe der ersten n Glieder einer arithmetischen Folge.",
        conditions: "n \\geq 1 ganzzahlig",
        variables: {
            S: { meaning: "Summe" },
            n: { meaning: "Anzahl der Glieder" },
            a: { meaning: "Erster Term" },
            d: { meaning: "Differenz" },
        },
    },
    "math.algebra.geometric-series": {
        name: "Endliche geometrische Reihe",
        description: "Summe der ersten n Glieder einer geometrischen Folge.",
        conditions: "r \\neq 1",
        variables: {
            S: { meaning: "Summe" },
            a: { meaning: "Erster Term" },
            r: { meaning: "Quotient" },
            n: { meaning: "Anzahl der Glieder" },
        },
    },
    "math.algebra.exponent-rules": {
        name: "Produkt von Potenzen",
        description:
            "Beim Multiplizieren von Potenzen gleicher Basis addieren sich die Exponenten.",
        conditions: "a \\neq 0 bei negativen Exponenten",
        variables: {
            a: { meaning: "Basis" },
            m: { meaning: "Erster Exponent" },
            n: { meaning: "Zweiter Exponent" },
        },
    },
    "math.algebra.linear-equation": {
        name: "Lineare Gleichung",
        description: "Lösung einer linearen Gleichung mit einer Unbekannten.",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "Koeffizient" },
            b: { meaning: "Konstante" },
            x: { meaning: "Unbekannte" },
        },
    },
    "math.algebra.absolute-inequality": {
        name: "Betragsungleichung",
        description: "Zerlegt eine Betragsungleichung in eine doppelte Ungleichung.",
        conditions: "a \\geq 0",
        variables: {
            x: { meaning: "Unbekannte" },
            a: { meaning: "Schranke" },
        },
    },
    "math.geometry.circle-area": {
        name: "Fläche eines Kreises",
        description: "Vom Kreis eingeschlossene Fläche.",
        conditions: "Euklidische Ebene",
        variables: {
            A: { meaning: "Fläche" },
            r: { meaning: "Radius" },
        },
    },
    "math.geometry.circumference": {
        name: "Umfang eines Kreises",
        description: "Umfang eines Kreises.",
        conditions: "Euklidische Ebene",
        variables: {
            C: { meaning: "Umfang" },
            r: { meaning: "Radius" },
        },
    },
    "math.geometry.triangle-area": {
        name: "Dreiecksfläche (Grundseite und Höhe)",
        description: "Fläche eines Dreiecks aus Grundseite und zugehöriger Höhe.",
        conditions: "b und h senkrecht zueinander gemessen",
        variables: {
            A: { meaning: "Fläche" },
            b: { meaning: "Basis" },
            h: { meaning: "Höhe" },
        },
    },
    "math.geometry.heron": {
        name: "Satz des Heron",
        description: "Fläche eines Dreiecks aus seinen drei Seiten.",
        conditions: "a, b, c erfüllen die Dreiecksungleichung; s = (a+b+c)/2",
        variables: {
            A: { meaning: "Fläche" },
            s: { meaning: "Halbumfang" },
            a: { meaning: "Seite a" },
            b: { meaning: "Seite b" },
            c: { meaning: "Seite c" },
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
    "math.geometry.rectangle-area": {
        name: "Fläche eines Rechtecks",
        description: "Fläche eines Rechtecks aus seinen Seitenlängen.",
        conditions: "Euklidische Ebene",
        variables: {
            A: { meaning: "Fläche" },
            l: { meaning: "Länge" },
            w: { meaning: "Breite" },
        },
    },
    "math.geometry.trapezoid-area": {
        name: "Fläche eines Trapezes",
        description: "Fläche eines Trapezes mit parallelen Seiten a und b.",
        conditions: "a und b parallel",
        variables: {
            A: { meaning: "Fläche" },
            a: { meaning: "Erste parallele Seite" },
            b: { meaning: "Zweite parallele Seite" },
            h: { meaning: "Höhe" },
        },
    },
    "math.geometry.sphere-volume": {
        name: "Volumen einer Kugel",
        description: "Von einer Kugel eingeschlossenes Volumen.",
        conditions: "Euklidischer Raum",
        variables: {
            V: { meaning: "Volumen" },
            r: { meaning: "Radius" },
        },
    },
    "math.geometry.sphere-surface": {
        name: "Oberfläche einer Kugel",
        description: "Oberfläche einer Kugel.",
        conditions: "Euklidischer Raum",
        variables: {
            S: { meaning: "Oberfläche" },
            r: { meaning: "Radius" },
        },
    },
    "math.geometry.cylinder-volume": {
        name: "Volumen eines Zylinders",
        description: "Volumen eines geraden Kreiszylinders.",
        conditions: "Gerader Kreiszylinder",
        variables: {
            V: { meaning: "Volumen" },
            r: { meaning: "Radius" },
            h: { meaning: "Höhe" },
        },
    },
    "math.geometry.cone-volume": {
        name: "Volumen eines Kegels",
        description: "Volumen eines geraden Kreiskegels.",
        conditions: "Gerader Kreiskegel",
        variables: {
            V: { meaning: "Volumen" },
            r: { meaning: "Grundradius" },
            h: { meaning: "Höhe" },
        },
    },
    "math.geometry.sector-area": {
        name: "Fläche eines Kreissektors",
        description: "Fläche eines Sektors mit Mittelpunktswinkel im Bogenmaß.",
        conditions: "θ im Bogenmaß",
        variables: {
            A: { meaning: "Fläche" },
            r: { meaning: "Radius" },
            θ: { meaning: "Mittelpunktswinkel" },
        },
    },
    "math.geometry.ellipse-area": {
        name: "Fläche einer Ellipse",
        description: "Von einer Ellipse eingeschlossene Fläche.",
        conditions: "a \\geq b > 0",
        variables: {
            A: { meaning: "Fläche" },
            a: { meaning: "Große Halbachse" },
            b: { meaning: "Kleine Halbachse" },
        },
    },
    "math.geometry.regular-polygon": {
        name: "Fläche eines regelmäßigen Vielecks",
        description: "Fläche eines regelmäßigen n-Ecks mit Seitenlänge s.",
        conditions: "n \\geq 3 ganzzahlig",
        variables: {
            A: { meaning: "Fläche" },
            n: { meaning: "Anzahl der Seiten" },
            s: { meaning: "Seitenlänge" },
        },
    },
    "math.geometry.distance": {
        name: "Abstand zweier Punkte",
        description: "Euklidischer Abstand in der Ebene.",
        conditions: "Euklidische Ebene",
        variables: {
            d: { meaning: "Entfernung" },
            x: { meaning: "x-Koordinate" },
            y: { meaning: "y-Koordinate" },
        },
    },
    "math.trig.pythagorean-identity": {
        name: "Trigonometrischer Pythagoras",
        description: "Grundlegende Beziehung zwischen Sinus und Kosinus.",
        conditions: "Alle reellen Winkel",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.law-of-sines": {
        name: "Sinussatz",
        description: "Die Seiten eines Dreiecks verhalten sich wie die Sinuswerte der Gegenwinkel.",
        conditions: "Beliebiges Dreieck",
        variables: {
            a: { meaning: "Seite gegenüber A" },
            A: { meaning: "Winkel A" },
            b: { meaning: "Seite gegenüber B" },
            B: { meaning: "Winkel B" },
            c: { meaning: "Seite gegenüber C" },
            C: { meaning: "Winkel C" },
        },
    },
    "math.trig.law-of-cosines": {
        name: "Kosinussatz",
        description: "Verallgemeinert den Satz des Pythagoras auf beliebige Dreiecke.",
        conditions: "Beliebiges Dreieck",
        variables: {
            c: { meaning: "Seite gegenüber C" },
            a: { meaning: "Seite a" },
            b: { meaning: "Seite b" },
            C: { meaning: "Eingeschlossener Winkel" },
        },
    },
    "math.trig.tangent-identity": {
        name: "Tangensidentität",
        description: "Tangens als Verhältnis von Sinus und Kosinus.",
        conditions: "\\cos\\theta \\neq 0",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.double-angle-sine": {
        name: "Doppelwinkel (Sinus)",
        description: "Sinus des doppelten Winkels.",
        conditions: "Alle reellen Winkel",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.double-angle-cosine": {
        name: "Doppelwinkel (Kosinus)",
        description: "Kosinus des doppelten Winkels.",
        conditions: "Alle reellen Winkel",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.half-angle": {
        name: "Halbwinkel (Sinus)",
        description: "Sinus des halben Winkels.",
        conditions: "Hauptzweig, \\theta \\in [0, 2\\pi]",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.sum-sine": {
        name: "Winkeladdition (Sinus)",
        description: "Sinus einer Winkelsumme.",
        conditions: "Alle reellen Winkel",
        variables: {
            α: { meaning: "Erster Winkel" },
            β: { meaning: "Zweiter Winkel" },
        },
    },
    "math.trig.triangle-area-sine": {
        name: "Dreiecksfläche mit Sinus",
        description: "Fläche eines Dreiecks aus zwei Seiten und dem eingeschlossenen Winkel.",
        conditions: "C ist der Winkel zwischen a und b",
        variables: {
            A: { meaning: "Fläche" },
            a: { meaning: "Seite a" },
            b: { meaning: "Seite b" },
            C: { meaning: "Eingeschlossener Winkel" },
        },
    },
    "math.trig.euler": {
        name: "Eulersche Formel",
        description: "Verbindet komplexe Exponentialfunktionen mit der Trigonometrie.",
        conditions: "Alle reellen Winkel",
        variables: {
            θ: { meaning: "Winkel" },
            i: { meaning: "Imaginäre Einheit" },
        },
    },
    "math.calculus.power-rule": {
        name: "Potenzregel",
        description: "Ableitung einer Potenz.",
        conditions: "x im Definitionsbereich von x^n",
        variables: {
            x: { meaning: "Variable" },
            n: { meaning: "Exponent" },
        },
    },
    "math.calculus.product-rule": {
        name: "Produktregel",
        description: "Ableitung eines Produkts.",
        conditions: "u und v differenzierbar",
        variables: {
            u: { meaning: "Erster Faktor" },
            v: { meaning: "Zweiter Faktor" },
        },
    },
    "math.calculus.quotient-rule": {
        name: "Quotientenregel",
        description: "Ableitung eines Quotienten.",
        conditions: "v \\neq 0; u und v differenzierbar",
        variables: {
            u: { meaning: "Zähler" },
            v: { meaning: "Nenner" },
        },
    },
    "math.calculus.chain-rule": {
        name: "Kettenregel",
        description: "Ableitung einer zusammengesetzten Funktion.",
        conditions: "y differenzierbar nach u und u nach x",
        variables: {
            y: { meaning: "Wert der äußeren Funktion" },
            x: { meaning: "Eingabe" },
            u: { meaning: "Wert der inneren Funktion" },
        },
    },
    "math.calculus.sin-derivative": {
        name: "Ableitung des Sinus",
        description: "Ableitung der Sinusfunktion.",
        conditions: "x im Bogenmaß",
        variables: {
            x: { meaning: "Winkel" },
        },
    },
    "math.calculus.exp-derivative": {
        name: "Ableitung der Exponentialfunktion",
        description: "Die Exponentialfunktion ist ihre eigene Ableitung.",
        conditions: "Alle reellen x",
        variables: {
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.ln-derivative": {
        name: "Ableitung des Logarithmus",
        description: "Ableitung des natürlichen Logarithmus.",
        conditions: "x > 0",
        variables: {
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.integral-power": {
        name: "Potenzregel für Integrale",
        description: "Stammfunktion einer Potenz.",
        conditions: "n \\neq -1",
        variables: {
            x: { meaning: "Variable" },
            n: { meaning: "Exponent" },
            C: { meaning: "Integrationskonstante" },
        },
    },
    "math.calculus.integration-by-parts": {
        name: "Partielle Integration",
        description: "Kehrt die Produktregel um.",
        conditions: "u und v stetig differenzierbar",
        variables: {
            u: { meaning: "Erste Funktion" },
            v: { meaning: "Zweite Funktion" },
        },
    },
    "math.calculus.fundamental-theorem": {
        name: "Fundamentalsatz der Analysis",
        description: "Bestimmtes Integral aus einer Stammfunktion.",
        conditions: "f stetig auf [a, b]; F' = f",
        variables: {
            a: { meaning: "Untere Grenze" },
            b: { meaning: "Obere Grenze" },
            f: { meaning: "Integrand" },
            F: { meaning: "Stammfunktion" },
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.taylor": {
        name: "Taylorreihe",
        description: "Entwicklung einer glatten Funktion um einen Punkt.",
        conditions: "f unendlich oft differenzierbar nahe a",
        variables: {
            f: { meaning: "Funktion" },
            x: { meaning: "Auswertungspunkt" },
            n: { meaning: "Summationsindex" },
            a: { meaning: "Entwicklungspunkt" },
        },
    },
    "math.calculus.limit-derivative": {
        name: "Grenzwertdefinition der Ableitung",
        description: "Ableitung als Grenzwert von Differenzenquotienten.",
        conditions: "Grenzwert existiert",
        variables: {
            f: { meaning: "Funktion" },
            x: { meaning: "Punkt" },
            h: { meaning: "Zuwachs" },
        },
    },
    "math.calculus.lhopital": {
        name: "Regel von L'Hôpital",
        description: "Wertet unbestimmte Quotienten aus.",
        conditions: "Form 0/0 oder \\infty/\\infty; g'(x) \\neq 0 nahe c",
        variables: {
            x: { meaning: "Variable" },
            c: { meaning: "Grenzpunkt" },
            f: { meaning: "Zähler" },
            g: { meaning: "Nenner" },
        },
    },
    "math.calculus.volume-revolution": {
        name: "Volumen eines Rotationskörpers",
        description: "Scheibenmethode um die x-Achse.",
        conditions: "f stetig und nichtnegativ auf [a, b]",
        variables: {
            V: { meaning: "Volumen" },
            a: { meaning: "Untere Grenze" },
            b: { meaning: "Obere Grenze" },
            f: { meaning: "Profilradius" },
            x: { meaning: "Position" },
        },
    },
    "math.calculus.partial-derivative": {
        name: "Partielle Ableitung",
        description: "Ableitung nach einer Variablen.",
        conditions: "Grenzwert existiert",
        variables: {
            f: { meaning: "Funktion zweier Variablen" },
            x: { meaning: "Erste Variable" },
            y: { meaning: "Zweite Variable" },
            h: { meaning: "Zuwachs" },
        },
    },
    "math.series.geometric-infinite": {
        name: "Unendliche geometrische Reihe",
        description: "Summe einer unendlichen geometrischen Reihe.",
        conditions: "|r| < 1",
        variables: {
            a: { meaning: "Erster Term" },
            r: { meaning: "Quotient" },
            n: { meaning: "Index" },
        },
    },
    "math.series.sum-integers": {
        name: "Summe der ersten n ganzen Zahlen",
        description: "Formel für die Dreieckszahlen.",
        conditions: "n \\geq 1 ganzzahlig",
        variables: {
            k: { meaning: "Index" },
            n: { meaning: "Obere Grenze" },
        },
    },
    "math.series.sum-squares": {
        name: "Summe der ersten n Quadrate",
        description: "Geschlossene Form einer Quadratsumme.",
        conditions: "n \\geq 1 ganzzahlig",
        variables: {
            k: { meaning: "Index" },
            n: { meaning: "Obere Grenze" },
        },
    },
    "math.series.sum-cubes": {
        name: "Summe der ersten n Kuben",
        description: "Eine Kubiksumme ist das Quadrat einer Dreieckszahl.",
        conditions: "n \\geq 1 ganzzahlig",
        variables: {
            k: { meaning: "Index" },
            n: { meaning: "Obere Grenze" },
        },
    },
    "math.series.binomial-theorem": {
        name: "Binomialsatz",
        description: "Entwicklung einer Binomialpotenz.",
        conditions: "n nichtnegative ganze Zahl",
        variables: {
            x: { meaning: "Erster Term" },
            y: { meaning: "Zweiter Term" },
            n: { meaning: "Nichtnegative ganzzahlige Potenz" },
            k: { meaning: "Summationsindex" },
        },
    },
    "math.series.exp": {
        name: "Exponentialreihe",
        description: "Maclaurin-Reihe der Exponentialfunktion.",
        conditions: "Alle reellen x",
        variables: {
            x: { meaning: "Exponent" },
            n: { meaning: "Index" },
        },
    },
    "math.series.sin": {
        name: "Sinusreihe",
        description: "Maclaurin-Reihe des Sinus.",
        conditions: "Alle reellen x",
        variables: {
            x: { meaning: "Winkel" },
            n: { meaning: "Index" },
        },
    },
    "math.series.cos": {
        name: "Kosinusreihe",
        description: "Maclaurin-Reihe des Kosinus.",
        conditions: "Alle reellen x",
        variables: {
            x: { meaning: "Winkel" },
            n: { meaning: "Index" },
        },
    },
    "math.series.basel": {
        name: "Basler Problem",
        description: "Wert der p-Reihe für p = 2.",
        conditions: "Konvergiert absolut",
        variables: {
            n: { meaning: "Index" },
        },
    },
    "math.series.harmonic": {
        name: "Harmonische Reihe",
        description: "Partialsummen der harmonischen Reihe.",
        conditions: "Die unendliche harmonische Reihe divergiert",
        variables: {
            H: { meaning: "Harmonische Zahl" },
            n: { meaning: "Anzahl der Glieder" },
            k: { meaning: "Index" },
        },
    },
    "math.probability.complement": {
        name: "Komplementärregel",
        description: "Wahrscheinlichkeit, dass ein Ereignis nicht eintritt.",
        conditions: "A messbares Ereignis",
        variables: {
            P: { meaning: "Wahrscheinlichkeit" },
            A: { meaning: "Ereignis" },
        },
    },
    "math.probability.addition": {
        name: "Additionsregel",
        description: "Wahrscheinlichkeit einer Vereinigung von Ereignissen.",
        conditions: "Beliebige Ereignisse",
        variables: {
            A: { meaning: "Erstes Ereignis" },
            B: { meaning: "Zweites Ereignis" },
        },
    },
    "math.probability.conditional": {
        name: "Bedingte Wahrscheinlichkeit",
        description: "Wahrscheinlichkeit von A unter der Bedingung B.",
        conditions: "P(B) > 0",
        variables: {
            A: { meaning: "Ereignis A" },
            B: { meaning: "Konditionierendes Ereignis" },
        },
    },
    "math.probability.multiplication": {
        name: "Multiplikationsregel",
        description: "Wahrscheinlichkeit eines gemeinsamen Ereignisses.",
        conditions: "P(B) > 0",
        variables: {
            A: { meaning: "Erstes Ereignis" },
            B: { meaning: "Zweites Ereignis" },
        },
    },
    "math.probability.bayes": {
        name: "Satz von Bayes",
        description: "Aktualisiert eine A-priori-Wahrscheinlichkeit mit Evidenz.",
        conditions: "P(B) > 0",
        variables: {
            A: { meaning: "Hypothese" },
            B: { meaning: "Evidenz" },
        },
    },
    "math.probability.total": {
        name: "Gesetz der totalen Wahrscheinlichkeit",
        description: "Randwahrscheinlichkeit aus einer Zerlegung.",
        conditions: "Die Ereignisse A_i sind disjunkt und vollständig",
        variables: {
            B: { meaning: "Ereignis" },
            A: { meaning: "Zerlegungsereignis" },
            i: { meaning: "Zerlegungsindex" },
        },
    },
    "math.probability.binomial": {
        name: "Binomialverteilung",
        description: "Wahrscheinlichkeit von k Erfolgen in n unabhängigen Versuchen.",
        conditions: "0 \\leq p \\leq 1; k = 0, 1, \\ldots, n",
        variables: {
            X: { meaning: "Zufallsvariable" },
            k: { meaning: "Anzahl der Erfolge" },
            n: { meaning: "Anzahl der Versuche" },
            p: { meaning: "Erfolgswahrscheinlichkeit" },
        },
    },
    "math.probability.poisson": {
        name: "Poisson-Verteilung",
        description: "Wahrscheinlichkeit von k Ereignissen in einem festen Intervall.",
        conditions: "\\lambda > 0; k \\geq 0 ganzzahlig",
        variables: {
            X: { meaning: "Zufallsvariable" },
            k: { meaning: "Anzahl der Ereignisse" },
            λ: { meaning: "Mittlere Rate" },
        },
    },
    "math.probability.expected-value": {
        name: "Erwartungswert (diskret)",
        description: "Wahrscheinlichkeitsgewichteter Mittelwert einer diskreten Variable.",
        conditions: "\\sum_i p_i = 1",
        variables: {
            E: { meaning: "Erwartungswert" },
            X: { meaning: "Zufallsvariable" },
            x: { meaning: "Ergebniswert" },
            p: { meaning: "Ergebniswahrscheinlichkeit" },
            i: { meaning: "Ergebnisindex" },
        },
    },
    "math.probability.variance": {
        name: "Varianz",
        description: "Erwartete quadratische Abweichung vom Mittelwert.",
        conditions: "Endliches zweites Moment",
        variables: {
            X: { meaning: "Zufallsvariable" },
            E: { meaning: "Erwartungswert" },
            μ: { meaning: "Mittelwert" },
        },
    },
    "math.probability.uniform": {
        name: "Stetige Gleichverteilungsdichte",
        description: "Dichte einer gleichverteilten Variable auf einem Intervall.",
        conditions: "a < b und a \\leq x \\leq b",
        variables: {
            f: { meaning: "Dichte" },
            x: { meaning: "Wert" },
            a: { meaning: "Untere Schranke" },
            b: { meaning: "Obere Schranke" },
        },
    },
    "math.probability.exponential": {
        name: "Exponentialdichte",
        description: "Dichte der Wartezeit eines Poisson-Prozesses.",
        conditions: "\\lambda > 0, x \\geq 0",
        variables: {
            f: { meaning: "Dichte" },
            x: { meaning: "Zeit" },
            λ: { meaning: "Rate" },
        },
    },
    "math.probability.normal": {
        name: "Normaldichte",
        description: "Wahrscheinlichkeitsdichte der Gauß-Verteilung.",
        conditions: "\\sigma > 0",
        variables: {
            f: { meaning: "Dichte" },
            x: { meaning: "Wert" },
            σ: { meaning: "Standardabweichung" },
            μ: { meaning: "Mittelwert" },
        },
    },
    "math.probability.combinations": {
        name: "Kombinationen",
        description: "Anzahl der k-elementigen Teilmengen einer n-elementigen Menge.",
        conditions: "k, n ganzzahlig mit 0 \\leq k \\leq n",
        variables: {
            n: { meaning: "Gesamtzahl der Elemente" },
            k: { meaning: "Ausgewählte Elemente" },
        },
    },
    "math.probability.permutations": {
        name: "Permutationen",
        description: "Anzahl geordneter k-Auswahlen aus n Elementen.",
        conditions: "k, n ganzzahlig mit 0 \\leq k \\leq n",
        variables: {
            P: { meaning: "Anzahl der Permutationen" },
            n: { meaning: "Gesamtzahl der Elemente" },
            k: { meaning: "Ausgewählte Elemente" },
        },
    },
    "math.algebra.square-difference": {
        name: "Quadrat einer Differenz",
        description: "Ausmultiplizieren einer quadrierten Differenz.",
        conditions: "Gilt in jedem kommutativen Ring",
        variables: {
            a: { meaning: "Erster Term" },
            b: { meaning: "Zweiter Term" },
        },
    },
    "math.algebra.sum-cubes": {
        name: "Summe von Kuben",
        description: "Faktorisierung einer Summe zweier Kuben.",
        conditions: "Gilt in jedem kommutativen Ring",
        variables: {
            a: { meaning: "Erster Term" },
            b: { meaning: "Zweiter Term" },
        },
    },
    "math.algebra.difference-cubes": {
        name: "Differenz von Kuben",
        description: "Faktorisierung einer Differenz zweier Kuben.",
        conditions: "Gilt in jedem kommutativen Ring",
        variables: {
            a: { meaning: "Erster Term" },
            b: { meaning: "Zweiter Term" },
        },
    },
    "math.algebra.power-difference": {
        name: "Differenz von Potenzen",
        description: "Faktorisierung einer Differenz gleicher Potenzen.",
        conditions: "n positive ganze Zahl",
        variables: {
            a: { meaning: "Erste Basis" },
            b: { meaning: "Zweite Basis" },
            n: { meaning: "Exponent" },
        },
    },
    "math.algebra.cubic-identity": {
        name: "Kubische Identität",
        description: "Symmetrisierte kubische Identität für die Faktorisierung.",
        conditions: "Gilt in jedem kommutativen Ring",
        variables: {
            a: { meaning: "Erster Term" },
            b: { meaning: "Zweiter Term" },
            c: { meaning: "Dritter Term" },
        },
    },
    "math.algebra.vieta-quadratic": {
        name: "Satz von Vieta (quadratisch)",
        description: "Summe und Produkt der Wurzeln einer quadratischen Gleichung.",
        conditions: "a \\neq 0; x_1 und x_2 sind Wurzeln von ax^2 + bx + c = 0",
        variables: {
            x_1: { meaning: "Erste Wurzel" },
            x_2: { meaning: "Zweite Wurzel" },
            a: { meaning: "Leitkoeffizient" },
            b: { meaning: "Linearkoeffizient" },
            c: { meaning: "Konstantes Glied" },
        },
    },
    "math.algebra.quotient-powers": {
        name: "Quotient von Potenzen",
        description:
            "Beim Dividieren von Potenzen gleicher Basis subtrahieren sich die Exponenten.",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "Basis" },
            m: { meaning: "Zähler-Exponent" },
            n: { meaning: "Nenner-Exponent" },
        },
    },
    "math.algebra.power-of-power": {
        name: "Potenz einer Potenz",
        description: "Eine Potenz potenziert multipliziert die Exponenten.",
        conditions: "a \\neq 0 bei negativen Exponenten",
        variables: {
            a: { meaning: "Basis" },
            m: { meaning: "Innerer Exponent" },
            n: { meaning: "Äußerer Exponent" },
        },
    },
    "math.algebra.power-of-product": {
        name: "Potenz eines Produkts",
        description: "Ein potenziertes Produkt verteilt sich auf die Faktoren.",
        conditions: "Gilt für ganzzahlige Exponenten; reelle Exponenten erfordern a, b > 0",
        variables: {
            a: { meaning: "Erster Faktor" },
            b: { meaning: "Zweiter Faktor" },
            n: { meaning: "Exponent" },
        },
    },
    "math.algebra.negative-exponent": {
        name: "Negativer Exponent",
        description: "Ein negativer Exponent bezeichnet eine reziproke Potenz.",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "Basis" },
            n: { meaning: "Exponent" },
        },
    },
    "math.algebra.rational-exponent": {
        name: "Rationaler Exponent",
        description: "Ein rationaler Exponent ist ein Wurzelausdruck.",
        conditions: "n \\neq 0; a \\geq 0, wenn n gerade ist",
        variables: {
            a: { meaning: "Basis" },
            m: { meaning: "Zähler" },
            n: { meaning: "Nenner" },
        },
    },
    "math.algebra.complex-fraction": {
        name: "Division von Doppelbrüchen",
        description: "Durch einen Bruch teilen heißt mit seinem Kehrwert multiplizieren.",
        conditions: "b, c, d \\neq 0",
        variables: {
            a: { meaning: "Zähler des oberen Bruchs" },
            b: { meaning: "Nenner des oberen Bruchs" },
            c: { meaning: "Zähler des unteren Bruchs" },
            d: { meaning: "Nenner des unteren Bruchs" },
        },
    },
    "math.algebra.binomial-product": {
        name: "Produkt von Binomen",
        description: "Multipliziert zwei lineare Faktoren aus.",
        conditions: "Gilt in jedem kommutativen Ring",
        variables: {
            x: { meaning: "Gemeinsamer Term" },
            a: { meaning: "Erste Konstante" },
            b: { meaning: "Zweite Konstante" },
        },
    },
    "math.algebra.cube-difference": {
        name: "Kubus einer Differenz",
        description: "Ausmultiplizieren einer kubierten Differenz.",
        conditions: "Gilt in jedem kommutativen Ring",
        variables: {
            a: { meaning: "Erster Term" },
            b: { meaning: "Zweiter Term" },
        },
    },
    "math.algebra.reciprocal-sum": {
        name: "Summe der Kehrwerte",
        description: "Addiert zwei Kehrwertterme.",
        conditions: "a, b \\neq 0",
        variables: {
            a: { meaning: "Erster Nenner" },
            b: { meaning: "Zweiter Nenner" },
        },
    },
    "math.algebra.sqrt-product": {
        name: "Quadratwurzel eines Produkts",
        description: "Für nichtnegative Faktoren ist die Quadratwurzel multiplikativ.",
        conditions: "a \\geq 0, b \\geq 0",
        variables: {
            a: { meaning: "Erster Faktor" },
            b: { meaning: "Zweiter Faktor" },
        },
    },
    "math.algebra.sqrt-quotient": {
        name: "Quadratwurzel eines Quotienten",
        description: "Die Quadratwurzel verteilt sich auf einen Quotienten.",
        conditions: "a \\geq 0, b > 0",
        variables: {
            a: { meaning: "Zähler" },
            b: { meaning: "Nenner" },
        },
    },
    "math.algebra.rationalize": {
        name: "Rationalisieren eines Nenners",
        description: "Entfernt eine Quadratwurzel aus einem Nenner.",
        conditions: "a > 0",
        variables: {
            a: { meaning: "Radikand" },
        },
    },
    "math.algebra.abs-product": {
        name: "Betrag eines Produkts",
        description: "Der Betrag ist multiplikativ.",
        conditions: "Alle reellen a und b",
        variables: {
            a: { meaning: "Erster Faktor" },
            b: { meaning: "Zweiter Faktor" },
        },
    },
    "math.algebra.completing-square": {
        name: "Quadratische Ergänzung",
        description: "Schreibt ein quadratisches Binom als verschobenes Quadrat.",
        conditions: "Alle reellen b",
        variables: {
            x: { meaning: "Variable" },
            b: { meaning: "Linearkoeffizient" },
        },
    },
    "math.algebra.vertex-form": {
        name: "Scheitelpunktform einer Parabel",
        description: "Parabel mit Scheitelpunkt (h, k).",
        conditions: "a \\neq 0",
        variables: {
            y: { meaning: "Ausgabe" },
            a: { meaning: "Vertikaler Streckfaktor" },
            x: { meaning: "Eingabe" },
            h: { meaning: "x-Koordinate des Scheitels" },
            k: { meaning: "y-Koordinate des Scheitels" },
        },
    },
    "math.algebra.axis-symmetry": {
        name: "Symmetrieachse",
        description: "Vertikale Symmetrieachse einer Parabel.",
        conditions: "a \\neq 0",
        variables: {
            x: { meaning: "Lage der Symmetrieachse" },
            b: { meaning: "Linearkoeffizient" },
            a: { meaning: "Leitkoeffizient" },
        },
    },
    "math.algebra.remainder-theorem": {
        name: "Restsatz der Polynomdivision",
        description: "Division eines Polynoms durch einen linearen Faktor.",
        conditions: "p Polynom mit reellen Koeffizienten",
        variables: {
            p: { meaning: "Polynom" },
            x: { meaning: "Variable" },
            a: { meaning: "Nullstelle des Divisors" },
            q: { meaning: "Quotientenpolynom" },
        },
    },
    "math.algebra.factor-theorem": {
        name: "Faktorsatz",
        description: "Eine Wurzel entspricht einem linearen Faktor.",
        conditions: "p Polynom in x",
        variables: {
            p: { meaning: "Polynom" },
            a: { meaning: "Mögliche Wurzel" },
            x: { meaning: "Variable" },
        },
    },
    "math.algebra.rational-root": {
        name: "Satz über rationale Wurzeln",
        description: "Mögliche rationale Wurzeln eines ganzzahligen Polynoms.",
        conditions: "p und q teilerfremde ganze Zahlen; Polynom mit ganzzahligen Koeffizienten",
        variables: {
            x: { meaning: "Mögliche Wurzel" },
            p: { meaning: "Zähler" },
            q: { meaning: "Nenner" },
            a_0: { meaning: "Konstantes Glied" },
            a_n: { meaning: "Leitkoeffizient" },
        },
    },
    "math.algebra.fta": {
        name: "Fundamentalsatz der Algebra",
        description:
            "Jedes nichtkonstante Polynom zerfällt über den komplexen Zahlen in lineare Faktoren.",
        conditions: "n \\geq 1; Wurzeln mit Vielfachheit gezählt",
        variables: {
            p: { meaning: "Polynom" },
            x: { meaning: "Variable" },
            a_n: { meaning: "Leitkoeffizient" },
            n: { meaning: "Grad" },
            i: { meaning: "Wurzelindex" },
            r_i: { meaning: "Wurzel" },
        },
    },
    "math.algebra.vieta-sum": {
        name: "Satz von Vieta (Summe der Wurzeln)",
        description: "Summe der Wurzeln eines Polynoms vom Grad n.",
        conditions: "a_n \\neq 0",
        variables: {
            i: { meaning: "Wurzelindex" },
            n: { meaning: "Grad" },
            x_i: { meaning: "Wurzel" },
            "a_{n-1}": { meaning: "Zweiter Leitkoeffizient" },
            a_n: { meaning: "Leitkoeffizient" },
        },
    },
    "math.algebra.vieta-product": {
        name: "Satz von Vieta (Produkt der Wurzeln)",
        description: "Produkt der Wurzeln eines Polynoms vom Grad n.",
        conditions: "a_n \\neq 0",
        variables: {
            i: { meaning: "Wurzelindex" },
            n: { meaning: "Grad" },
            x_i: { meaning: "Wurzel" },
            a_0: { meaning: "Konstantes Glied" },
            a_n: { meaning: "Leitkoeffizient" },
        },
    },
    "math.algebra.zero-exponent": {
        name: "Nullte Potenz",
        description: "Jede von null verschiedene Basis hoch null ergibt eins.",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "Basis" },
        },
    },
    "math.algebra.sqrt-square": {
        name: "Quadratwurzel eines Quadrats",
        description: "Die Hauptquadratwurzel liefert einen Betrag.",
        conditions: "Alle reellen a",
        variables: {
            a: { meaning: "Reelle Zahl" },
        },
    },
    "math.log.identity-zero": {
        name: "Logarithmus von eins",
        description: "Der Logarithmus von eins verschwindet in jeder Basis.",
        conditions: "b > 0, b \\neq 1",
        variables: {
            b: { meaning: "Basis" },
        },
    },
    "math.log.base": {
        name: "Logarithmus der Basis",
        description: "Der Logarithmus einer Zahl zur eigenen Basis ist eins.",
        conditions: "b > 0, b \\neq 1",
        variables: {
            b: { meaning: "Basis" },
        },
    },
    "math.log.inverse-power": {
        name: "Logarithmus einer Basispotenz",
        description: "Der Logarithmus kehrt die Potenzierung mit derselben Basis um.",
        conditions: "b > 0, b \\neq 1",
        variables: {
            b: { meaning: "Basis" },
            x: { meaning: "Exponent" },
        },
    },
    "math.log.exponential-inverse": {
        name: "Exponentialfunktion eines Logarithmus",
        description: "Die Potenzierung kehrt den Logarithmus mit derselben Basis um.",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "Basis" },
            x: { meaning: "Argument" },
        },
    },
    "math.log.reciprocal-base": {
        name: "Reziproker Logarithmus",
        description: "Vertauscht man Basis und Argument, so invertiert sich der Logarithmus.",
        conditions: "x > 0, x \\neq 1, y > 0, y \\neq 1",
        variables: {
            x: { meaning: "Erste Basis" },
            y: { meaning: "Zweite Basis" },
        },
    },
    "math.log.reciprocal-argument": {
        name: "Logarithmus eines Kehrwerts",
        description: "Ein reziprokes Argument kehrt das Vorzeichen um.",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "Basis" },
            x: { meaning: "Argument" },
        },
    },
    "math.log.root": {
        name: "Logarithmus einer Wurzel",
        description: "Eine Wurzel wird zur Division des Logarithmus.",
        conditions: "b > 0, b \\neq 1, x > 0, n \\neq 0",
        variables: {
            b: { meaning: "Basis" },
            n: { meaning: "Wurzelindex" },
            x: { meaning: "Argument" },
        },
    },
    "math.log.e-ln": {
        name: "Exponentialfunktion des natürlichen Logarithmus",
        description: "Die Exponentialfunktion kehrt den natürlichen Logarithmus um.",
        conditions: "x > 0",
        variables: {
            x: { meaning: "Argument" },
        },
    },
    "math.log.ln-exp": {
        name: "Natürlicher Logarithmus einer Exponentialfunktion",
        description: "Der natürliche Logarithmus kehrt die Exponentialfunktion um.",
        conditions: "Alle reellen x",
        variables: {
            x: { meaning: "Exponent" },
        },
    },
    "math.log.power-base": {
        name: "Logarithmus mit Potenzbasis",
        description: "Eine Potenz in der Basis dividiert den Logarithmus.",
        conditions: "b > 0, b \\neq 1, x > 0, n \\neq 0",
        variables: {
            b: { meaning: "Basis" },
            n: { meaning: "Basis-Exponent" },
            x: { meaning: "Argument" },
        },
    },
    "math.log.product-one": {
        name: "Logarithmusproduktidentität",
        description: "Logarithmen zu reziproken Basen multiplizieren sich zu eins.",
        conditions: "a > 0, a \\neq 1, b > 0, b \\neq 1",
        variables: {
            b: { meaning: "Erste Basis" },
            a: { meaning: "Zweite Basis" },
        },
    },
    "math.log.reciprocal-base-base": {
        name: "Logarithmus mit reziproker Basis",
        description: "Die Basis zu invertieren kehrt das Vorzeichen um.",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "Basis" },
            x: { meaning: "Argument" },
        },
    },
    "math.log.integral": {
        name: "Integraldefinition des Logarithmus",
        description: "Der natürliche Logarithmus als Fläche unter einer Hyperbel.",
        conditions: "x > 0",
        variables: {
            x: { meaning: "Obere Grenze" },
            t: { meaning: "Integrationsvariable" },
        },
    },
    "math.log.e-limit": {
        name: "Eulersche Zahl als Grenzwert",
        description: "Die Basis des natürlichen Logarithmus als Grenzwert.",
        conditions: "n \\to \\infty",
        variables: {
            n: { meaning: "Index" },
        },
    },
    "math.ineq.triangle-abs": {
        name: "Dreiecksungleichung (Beträge)",
        description: "Der Betrag einer Summe wird durch die Summe der Beträge beschränkt.",
        conditions: "Alle reellen a und b",
        variables: {
            a: { meaning: "Erste reelle Zahl" },
            b: { meaning: "Zweite reelle Zahl" },
        },
    },
    "math.ineq.reverse-triangle": {
        name: "Umgekehrte Dreiecksungleichung",
        description: "Untere Schranke für die absolute Differenz.",
        conditions: "Alle reellen a und b",
        variables: {
            a: { meaning: "Erste reelle Zahl" },
            b: { meaning: "Zweite reelle Zahl" },
        },
    },
    "math.ineq.am-gm": {
        name: "AM-GM-Ungleichung (zwei Terme)",
        description: "Das arithmetische Mittel dominiert das geometrische Mittel.",
        conditions: "a, b \\geq 0; Gleichheit genau dann, wenn a = b",
        variables: {
            a: { meaning: "Erste nichtnegative Zahl" },
            b: { meaning: "Zweite nichtnegative Zahl" },
        },
    },
    "math.ineq.am-gm-n": {
        name: "AM-GM-Ungleichung (n Terme)",
        description: "Arithmetische Mittel als Schranke für endlich viele nichtnegative Zahlen.",
        conditions: "a_i \\geq 0, n \\geq 1 ganzzahlig",
        variables: {
            n: { meaning: "Anzahl der Glieder" },
            i: { meaning: "Index" },
            a_i: { meaning: "Glied" },
        },
    },
    "math.ineq.cauchy-schwarz": {
        name: "Cauchy-Schwarz-Ungleichung",
        description: "Beschränkt das Quadrat eines Skalarprodukts.",
        conditions: "Reelle Folgen; Gleichheit genau dann, wenn proportional",
        variables: {
            i: { meaning: "Index" },
            n: { meaning: "Anzahl der Glieder" },
            a_i: { meaning: "Erstes Folgenglied" },
            b_i: { meaning: "Zweites Folgenglied" },
        },
    },
    "math.ineq.abs-less": {
        name: "Betrag kleiner als",
        description: "Verwandelt eine Betragsschranke in eine doppelte Ungleichung.",
        conditions: "a > 0",
        variables: {
            x: { meaning: "Reelle Zahl" },
            a: { meaning: "Schranke" },
        },
    },
    "math.ineq.abs-greater": {
        name: "Betrag größer als",
        description: "Zerlegt eine untere Betragsschranke in zwei Strahlen.",
        conditions: "a \\geq 0",
        variables: {
            x: { meaning: "Reelle Zahl" },
            a: { meaning: "Schranke" },
        },
    },
    "math.ineq.markov": {
        name: "Markow-Ungleichung",
        description:
            "Beschränkt die Wahrscheinlichkeit großer Werte einer nichtnegativen Zufallsvariablen.",
        conditions: "X nichtnegativ; a > 0",
        variables: {
            P: { meaning: "Wahrscheinlichkeit" },
            X: { meaning: "Zufallsvariable" },
            a: { meaning: "Schwelle" },
            E: { meaning: "Erwartungswert" },
        },
    },
    "math.ineq.chebyshev": {
        name: "Tschebyschow-Ungleichung",
        description: "Beschränkt Abweichungen vom Mittelwert in Standardabweichungen.",
        conditions: "k > 0; endliche Varianz",
        variables: {
            P: { meaning: "Wahrscheinlichkeit" },
            X: { meaning: "Zufallsvariable" },
            μ: { meaning: "Mittelwert" },
            σ: { meaning: "Standardabweichung" },
            k: { meaning: "Abweichungsfaktor" },
        },
    },
    "math.ineq.bernoulli": {
        name: "Bernoulli-Ungleichung",
        description: "Lineare untere Schranke für Potenzen von eins plus x.",
        conditions: "x \\geq -1, n \\geq 1 ganzzahlig",
        variables: {
            x: { meaning: "Reelle Zahl" },
            n: { meaning: "Ganzzahliger Exponent" },
        },
    },
    "math.ineq.jensen-convex": {
        name: "Jensensche Ungleichung",
        description: "Eine konvexe Funktion liegt im Mittelpunkt unterhalb der Sehne.",
        conditions: "f konvex auf einem Intervall, das x und y enthält",
        variables: {
            f: { meaning: "Konvexe Funktion" },
            x: { meaning: "Erster Punkt" },
            y: { meaning: "Zweiter Punkt" },
        },
    },
    "math.ineq.reciprocal-sum": {
        name: "Kehrwertsummen-Ungleichung",
        description: "Ein positives Verhältnis plus sein Kehrwert ist mindestens zwei.",
        conditions: "x, y > 0",
        variables: {
            x: { meaning: "Erste positive Zahl" },
            y: { meaning: "Zweite positive Zahl" },
        },
    },
    "math.ineq.vector-triangle": {
        name: "Dreiecksungleichung (Vektoren)",
        description: "Die Norm einer Summe wird durch die Summe der Normen beschränkt.",
        conditions: "Normierter Vektorraum",
        variables: {
            u: { meaning: "Erster Vektor" },
            v: { meaning: "Zweiter Vektor" },
        },
    },
    "math.ineq.exponential": {
        name: "Exponentialungleichung",
        description: "Die Exponentialfunktion liegt im Ursprung über ihrer Tangente.",
        conditions: "Alle reellen x",
        variables: {
            x: { meaning: "Reeller Exponent" },
        },
    },
    "math.geometry.square-area": {
        name: "Fläche eines Quadrats",
        description: "Fläche eines Quadrats aus seiner Seite.",
        conditions: "Euklidische Ebene",
        variables: {
            A: { meaning: "Fläche" },
            s: { meaning: "Seitenlänge" },
        },
    },
    "math.geometry.square-perimeter": {
        name: "Umfang eines Quadrats",
        description: "Umfang eines Quadrats aus seiner Seite.",
        conditions: "Euklidische Ebene",
        variables: {
            P: { meaning: "Umfang" },
            s: { meaning: "Seitenlänge" },
        },
    },
    "math.geometry.rectangle-perimeter": {
        name: "Umfang eines Rechtecks",
        description: "Umfang eines Rechtecks.",
        conditions: "Euklidische Ebene",
        variables: {
            P: { meaning: "Umfang" },
            l: { meaning: "Länge" },
            w: { meaning: "Breite" },
        },
    },
    "math.geometry.triangle-perimeter": {
        name: "Umfang eines Dreiecks",
        description: "Umfang eines Dreiecks aus seinen Seiten.",
        conditions: "a, b, c erfüllen die Dreiecksungleichung",
        variables: {
            P: { meaning: "Umfang" },
            a: { meaning: "Seite a" },
            b: { meaning: "Seite b" },
            c: { meaning: "Seite c" },
        },
    },
    "math.geometry.parallelogram-area": {
        name: "Fläche eines Parallelogramms",
        description: "Fläche aus Grundseite und zugehöriger Höhe.",
        conditions: "b und h senkrecht zueinander gemessen",
        variables: {
            A: { meaning: "Fläche" },
            b: { meaning: "Basis" },
            h: { meaning: "Höhe" },
        },
    },
    "math.geometry.rhombus-area": {
        name: "Fläche einer Raute",
        description: "Fläche aus den beiden Diagonalen.",
        conditions: "Diagonalen senkrecht",
        variables: {
            A: { meaning: "Fläche" },
            d_1: { meaning: "Erste Diagonale" },
            d_2: { meaning: "Zweite Diagonale" },
        },
    },
    "math.geometry.kite-area": {
        name: "Fläche eines Drachenvierecks",
        description: "Fläche aus den beiden senkrechten Diagonalen.",
        conditions: "Diagonalen senkrecht",
        variables: {
            A: { meaning: "Fläche" },
            p: { meaning: "Erste Diagonale" },
            q: { meaning: "Zweite Diagonale" },
        },
    },
    "math.geometry.equilateral-triangle-area": {
        name: "Fläche eines gleichseitigen Dreiecks",
        description: "Fläche eines gleichseitigen Dreiecks aus seiner Seite.",
        conditions: "Euklidische Ebene",
        variables: {
            A: { meaning: "Fläche" },
            a: { meaning: "Seitenlänge" },
        },
    },
    "math.geometry.triangle-inradius": {
        name: "Inkreisradius eines Dreiecks",
        description: "Fläche über Inkreisradius und Halbumfang.",
        conditions: "r ist der Inkreisradius; s = (a+b+c)/2",
        variables: {
            A: { meaning: "Fläche" },
            r: { meaning: "Inkreisradius" },
            s: { meaning: "Halbumfang" },
        },
    },
    "math.geometry.triangle-circumradius": {
        name: "Umkreisradius eines Dreiecks",
        description: "Umkreisradius aus den Seiten und der Fläche.",
        conditions: "Nicht entartetes Dreieck",
        variables: {
            R: { meaning: "Umkreisradius" },
            a: { meaning: "Seite a" },
            b: { meaning: "Seite b" },
            c: { meaning: "Seite c" },
            A: { meaning: "Fläche" },
        },
    },
    "math.geometry.triangle-median": {
        name: "Länge einer Seitenhalbierenden",
        description: "Seitenhalbierende zu a aus den beiden anderen Seiten.",
        conditions: "Dreieck mit Seiten a, b, c",
        variables: {
            m_a: { meaning: "Seitenhalbierende zu a" },
            a: { meaning: "Seite a" },
            b: { meaning: "Seite b" },
            c: { meaning: "Seite c" },
        },
    },
    "math.geometry.angle-bisector": {
        name: "Länge einer Winkelhalbierenden",
        description: "Innere Winkelhalbierende des Winkels gegenüber a.",
        conditions: "Dreieck mit Seiten a, b, c",
        variables: {
            l_a: { meaning: "Winkelhalbierendenlänge" },
            a: { meaning: "Seite a" },
            b: { meaning: "Seite b" },
            c: { meaning: "Seite c" },
        },
    },
    "math.geometry.cube-volume": {
        name: "Volumen eines Würfels",
        description: "Volumen eines Würfels aus seiner Kante.",
        conditions: "Euklidischer Raum",
        variables: {
            V: { meaning: "Volumen" },
            a: { meaning: "Kantenlänge" },
        },
    },
    "math.geometry.cube-surface": {
        name: "Oberfläche eines Würfels",
        description: "Oberfläche eines Würfels aus seiner Kante.",
        conditions: "Euklidischer Raum",
        variables: {
            S: { meaning: "Oberfläche" },
            a: { meaning: "Kantenlänge" },
        },
    },
    "math.geometry.box-volume": {
        name: "Volumen eines Quaders",
        description: "Volumen eines Quaders.",
        conditions: "Euklidischer Raum",
        variables: {
            V: { meaning: "Volumen" },
            l: { meaning: "Länge" },
            w: { meaning: "Breite" },
            h: { meaning: "Höhe" },
        },
    },
    "math.geometry.pyramid-volume": {
        name: "Volumen einer Pyramide",
        description: "Ein Drittel der Grundfläche mal Höhe.",
        conditions: "Beliebige Pyramide oder Kegel",
        variables: {
            V: { meaning: "Volumen" },
            B: { meaning: "Grundfläche" },
            h: { meaning: "Höhe" },
        },
    },
    "math.geometry.tetrahedron-volume": {
        name: "Volumen eines regelmäßigen Tetraeders",
        description: "Volumen eines regelmäßigen Tetraeders aus seiner Kante.",
        conditions: "Euklidischer Raum",
        variables: {
            V: { meaning: "Volumen" },
            a: { meaning: "Kantenlänge" },
        },
    },
    "math.geometry.torus-volume": {
        name: "Volumen eines Torus",
        description: "Volumen eines Torus mit großem und kleinem Radius.",
        conditions: "r < R",
        variables: {
            V: { meaning: "Volumen" },
            R: { meaning: "Großer Radius" },
            r: { meaning: "Kleiner Radius" },
        },
    },
    "math.geometry.torus-surface": {
        name: "Oberfläche eines Torus",
        description: "Oberfläche eines Torus.",
        conditions: "r < R",
        variables: {
            S: { meaning: "Oberfläche" },
            R: { meaning: "Großer Radius" },
            r: { meaning: "Kleiner Radius" },
        },
    },
    "math.geometry.chord": {
        name: "Sehnenlänge eines Kreises",
        description: "Sehne aus Radius und Abstand zum Mittelpunkt.",
        conditions: "0 \\leq d < r",
        variables: {
            c: { meaning: "Sehnenlänge" },
            r: { meaning: "Radius" },
            d: { meaning: "Abstand zum Mittelpunkt" },
        },
    },
    "math.geometry.arc-length": {
        name: "Bogenlänge",
        description: "Länge eines Kreisbogens mit Mittelpunktswinkel im Bogenmaß.",
        conditions: "θ im Bogenmaß",
        variables: {
            s: { meaning: "Bogenlänge" },
            r: { meaning: "Radius" },
            θ: { meaning: "Mittelpunktswinkel" },
        },
    },
    "math.geometry.segment-area": {
        name: "Fläche eines Kreissegments",
        description: "Fläche zwischen einer Sehne und ihrem Bogen.",
        conditions: "0 \\leq \\theta \\leq 2\\pi",
        variables: {
            A: { meaning: "Fläche" },
            r: { meaning: "Radius" },
            θ: { meaning: "Mittelpunktswinkel" },
        },
    },
    "math.geometry.cone-lateral": {
        name: "Mantelfläche eines Kegels",
        description: "Mantelfläche aus Radius und Mantellinie.",
        conditions: "Gerader Kreiskegel",
        variables: {
            S: { meaning: "Mantelfläche" },
            r: { meaning: "Grundradius" },
            l: { meaning: "Mantellinie" },
        },
    },
    "math.geometry.cylinder-lateral": {
        name: "Mantelfläche eines Zylinders",
        description: "Mantelfläche eines geraden Kreiszylinders.",
        conditions: "Gerader Kreiszylinder",
        variables: {
            S: { meaning: "Mantelfläche" },
            r: { meaning: "Radius" },
            h: { meaning: "Höhe" },
        },
    },
    "math.geometry.cylinder-total": {
        name: "Gesamtoberfläche eines Zylinders",
        description: "Mantelfläche plus beide Kreisflächen.",
        conditions: "Gerader Kreiszylinder",
        variables: {
            S: { meaning: "Oberfläche" },
            r: { meaning: "Radius" },
            h: { meaning: "Höhe" },
        },
    },
    "math.geometry.frustum-volume": {
        name: "Volumen eines Kegelstumpfs",
        description: "Volumen eines Kegelstumpfs.",
        conditions: "Gerader Kreiskegelstumpf",
        variables: {
            V: { meaning: "Volumen" },
            h: { meaning: "Höhe" },
            R: { meaning: "Unterer Radius" },
            r: { meaning: "Oberer Radius" },
        },
    },
    "math.geometry.annulus-area": {
        name: "Fläche eines Kreisrings",
        description: "Fläche zwischen zwei konzentrischen Kreisen.",
        conditions: "R > r",
        variables: {
            A: { meaning: "Fläche" },
            R: { meaning: "Außenradius" },
            r: { meaning: "Innenradius" },
        },
    },
    "math.geometry.polygon-perimeter": {
        name: "Umfang eines regelmäßigen Vielecks",
        description: "Umfang aus Seitenanzahl und Seitenlänge.",
        conditions: "n \\geq 3 ganzzahlig",
        variables: {
            P: { meaning: "Umfang" },
            n: { meaning: "Anzahl der Seiten" },
            s: { meaning: "Seitenlänge" },
        },
    },
    "math.geometry.polygon-apothem": {
        name: "Apothem eines regelmäßigen Vielecks",
        description: "Abstand vom Mittelpunkt zu einer Seite.",
        conditions: "n \\geq 3 ganzzahlig",
        variables: {
            a: { meaning: "Apothem" },
            s: { meaning: "Seitenlänge" },
            n: { meaning: "Anzahl der Seiten" },
        },
    },
    "math.geometry.polygon-angle-sum": {
        name: "Innenwinkelsumme eines Vielecks",
        description: "Innenwinkelsumme im Bogenmaß.",
        conditions: "n \\geq 3 ganzzahlig",
        variables: {
            S: { meaning: "Winkelsumme" },
            n: { meaning: "Anzahl der Seiten" },
        },
    },
    "math.geometry.polygon-exterior": {
        name: "Außenwinkel eines regelmäßigen Vielecks",
        description: "Außenwinkel eines regelmäßigen n-Ecks.",
        conditions: "n \\geq 3 ganzzahlig",
        variables: {
            θ: { meaning: "Außenwinkel" },
            n: { meaning: "Anzahl der Seiten" },
        },
    },
    "math.geometry.euler-polyhedron": {
        name: "Eulerscher Polyedersatz",
        description: "Ecken-, Kanten- und Flächenanzahl eines konvexen Polyeders.",
        conditions: "Konvexes Polyeder",
        variables: {
            V: { meaning: "Anzahl der Ecken" },
            E: { meaning: "Anzahl der Kanten" },
            F: { meaning: "Anzahl der Flächen" },
        },
    },
    "math.geometry.right-triangle-inradius": {
        name: "Inkreisradius eines rechtwinkligen Dreiecks",
        description: "Inkreisradius aus den Katheten und der Hypotenuse.",
        conditions: "Rechtwinkliges Dreieck mit Katheten a, b und Hypotenuse c",
        variables: {
            r: { meaning: "Inkreisradius" },
            a: { meaning: "Kathete a" },
            b: { meaning: "Kathete b" },
            c: { meaning: "Hypotenuse" },
        },
    },
    "math.geometry.ellipse-perimeter": {
        name: "Umfang einer Ellipse (Ramanujan)",
        description: "Ramanujan-Näherung zweiter Ordnung.",
        conditions: "a \\geq b > 0; Näherung",
        variables: {
            P: { meaning: "Umfang" },
            a: { meaning: "Große Halbachse" },
            b: { meaning: "Kleine Halbachse" },
        },
    },
    "math.geometry.hemisphere-volume": {
        name: "Volumen einer Halbkugel",
        description: "Die Hälfte des Kugelvolumens.",
        conditions: "Euklidischer Raum",
        variables: {
            V: { meaning: "Volumen" },
            r: { meaning: "Radius" },
        },
    },
    "math.geometry.hemisphere-surface": {
        name: "Oberfläche einer Halbkugel",
        description: "Gekrümmte Oberfläche plus die flache Grundfläche.",
        conditions: "Halbe Kugel (Vollkörper)",
        variables: {
            S: { meaning: "Oberfläche" },
            r: { meaning: "Radius" },
        },
    },
    "math.trig.sum-cosine": {
        name: "Winkeladdition (Kosinus)",
        description: "Kosinus einer Winkelsumme.",
        conditions: "Alle reellen Winkel",
        variables: {
            α: { meaning: "Erster Winkel" },
            β: { meaning: "Zweiter Winkel" },
        },
    },
    "math.trig.sum-tangent": {
        name: "Winkeladdition (Tangens)",
        description: "Tangens einer Winkelsumme.",
        conditions: "1 - \\tan\\alpha\\tan\\beta \\neq 0",
        variables: {
            α: { meaning: "Erster Winkel" },
            β: { meaning: "Zweiter Winkel" },
        },
    },
    "math.trig.difference-sine": {
        name: "Winkeldifferenz (Sinus)",
        description: "Sinus einer Winkeldifferenz.",
        conditions: "Alle reellen Winkel",
        variables: {
            α: { meaning: "Erster Winkel" },
            β: { meaning: "Zweiter Winkel" },
        },
    },
    "math.trig.difference-cosine": {
        name: "Winkeldifferenz (Kosinus)",
        description: "Kosinus einer Winkeldifferenz.",
        conditions: "Alle reellen Winkel",
        variables: {
            α: { meaning: "Erster Winkel" },
            β: { meaning: "Zweiter Winkel" },
        },
    },
    "math.trig.sum-to-product-sin": {
        name: "Summe zu Produkt (Sinus)",
        description: "Verwandelt eine Sinussumme in ein Produkt.",
        conditions: "Alle reellen Winkel",
        variables: {
            α: { meaning: "Erster Winkel" },
            β: { meaning: "Zweiter Winkel" },
        },
    },
    "math.trig.sum-to-product-cos": {
        name: "Summe zu Produkt (Kosinus)",
        description: "Verwandelt eine Kosinussumme in ein Produkt.",
        conditions: "Alle reellen Winkel",
        variables: {
            α: { meaning: "Erster Winkel" },
            β: { meaning: "Zweiter Winkel" },
        },
    },
    "math.trig.diff-to-product-cos": {
        name: "Differenz zu Produkt (Kosinus)",
        description: "Verwandelt eine Kosinusdifferenz in ein Produkt.",
        conditions: "Alle reellen Winkel",
        variables: {
            α: { meaning: "Erster Winkel" },
            β: { meaning: "Zweiter Winkel" },
        },
    },
    "math.trig.product-sin-sin": {
        name: "Produkt zu Summe (Sinus, Sinus)",
        description: "Drückt ein Sinusprodukt als Kosinusdifferenz aus.",
        conditions: "Alle reellen Winkel",
        variables: {
            α: { meaning: "Erster Winkel" },
            β: { meaning: "Zweiter Winkel" },
        },
    },
    "math.trig.product-cos-cos": {
        name: "Produkt zu Summe (Kosinus, Kosinus)",
        description: "Drückt ein Kosinusprodukt als Kosinussumme aus.",
        conditions: "Alle reellen Winkel",
        variables: {
            α: { meaning: "Erster Winkel" },
            β: { meaning: "Zweiter Winkel" },
        },
    },
    "math.trig.sec-square": {
        name: "Sekansquadrat-Identität",
        description: "Verknüpft Tangens und Sekans.",
        conditions: "\\cos\\theta \\neq 0",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.csc-square": {
        name: "Kosekansquadrat-Identität",
        description: "Verknüpft Kotangens und Kosekans.",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.double-angle-tangent": {
        name: "Doppelwinkel (Tangens)",
        description: "Tangens des doppelten Winkels.",
        conditions: "\\tan^2\\theta \\neq 1",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.half-angle-cosine": {
        name: "Halbwinkel (Kosinus)",
        description: "Kosinus des halben Winkels.",
        conditions: "Hauptzweig, \\theta \\in [0, 2\\pi]",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.half-angle-tangent": {
        name: "Halbwinkel (Tangens)",
        description: "Tangens des halben Winkels.",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.triple-angle-sine": {
        name: "Dreifachwinkel (Sinus)",
        description: "Sinus des dreifachen Winkels.",
        conditions: "Alle reellen Winkel",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.triple-angle-cosine": {
        name: "Dreifachwinkel (Kosinus)",
        description: "Kosinus des dreifachen Winkels.",
        conditions: "Alle reellen Winkel",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.sine-squared": {
        name: "Potenzreduktion (Sinusquadrat)",
        description: "Linearisiert ein Sinusquadrat.",
        conditions: "Alle reellen Winkel",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.cosine-squared": {
        name: "Potenzreduktion (Kosinusquadrat)",
        description: "Linearisiert ein Kosinusquadrat.",
        conditions: "Alle reellen Winkel",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.arcsin-arccos": {
        name: "Arkussinus plus Arkuskosinus",
        description: "Komplementäre Umkehrfunktionen der Trigonometrie.",
        conditions: "-1 \\leq x \\leq 1",
        variables: {
            x: { meaning: "Argument" },
        },
    },
    "math.trig.sin-arccos": {
        name: "Sinus eines Arkuskosinus",
        description: "Verkettung von Sinus und Arkuskosinus.",
        conditions: "-1 \\leq x \\leq 1",
        variables: {
            x: { meaning: "Argument" },
        },
    },
    "math.trig.hyperbolic-identity": {
        name: "Hyperbolische Pythagoras-Identität",
        description: "Analogon der Pythagoras-Identität für hyperbolische Funktionen.",
        conditions: "Alle reellen x",
        variables: {
            x: { meaning: "Reelles Argument" },
        },
    },
    "math.trig.hyperbolic-sum": {
        name: "Hyperbolische Winkeladdition (Sinus)",
        description: "Sinus einer hyperbolischen Summe.",
        conditions: "Alle reellen x und y",
        variables: {
            x: { meaning: "Erstes Argument" },
            y: { meaning: "Zweites Argument" },
        },
    },
    "math.trig.hyperbolic-tangent": {
        name: "Hyperbolischer Tangens",
        description: "Tangens aus hyperbolischem Sinus und Kosinus.",
        conditions: "Alle reellen x",
        variables: {
            x: { meaning: "Reelles Argument" },
        },
    },
    "math.trig.cotangent-def": {
        name: "Definition des Kotangens",
        description: "Kotangens als Verhältnis von Kosinus und Sinus.",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.secant-def": {
        name: "Definition des Sekans",
        description: "Sekans als Kehrwert des Kosinus.",
        conditions: "\\cos\\theta \\neq 0",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.cosecant-def": {
        name: "Definition des Kosekans",
        description: "Kosekans als Kehrwert des Sinus.",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.negative-sine": {
        name: "Ungerade Symmetrie des Sinus",
        description: "Der Sinus ist eine ungerade Funktion.",
        conditions: "Alle reellen Winkel",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.negative-cosine": {
        name: "Gerade Symmetrie des Kosinus",
        description: "Der Kosinus ist eine gerade Funktion.",
        conditions: "Alle reellen Winkel",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.cofunction-tangent": {
        name: "Kofunktionsidentität (Tangens)",
        description: "Tangens eines Komplementärwinkels.",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "Winkel" },
        },
    },
    "math.trig.law-of-tangents": {
        name: "Tangenssatz",
        description: "Verknüpft die Dreiecksseiten mit den Tangenswerten der halben Winkel.",
        conditions: "Beliebiges Dreieck",
        variables: {
            a: { meaning: "Seite a" },
            b: { meaning: "Seite b" },
            A: { meaning: "Winkel gegenüber a" },
            B: { meaning: "Winkel gegenüber b" },
        },
    },
    "math.calculus.cos-derivative": {
        name: "Ableitung des Kosinus",
        description: "Ableitung der Kosinusfunktion.",
        conditions: "x im Bogenmaß",
        variables: {
            x: { meaning: "Winkel" },
        },
    },
    "math.calculus.tan-derivative": {
        name: "Ableitung des Tangens",
        description: "Ableitung der Tangensfunktion.",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "Winkel" },
        },
    },
    "math.calculus.cot-derivative": {
        name: "Ableitung des Kotangens",
        description: "Ableitung der Kotangensfunktion.",
        conditions: "\\sin x \\neq 0",
        variables: {
            x: { meaning: "Winkel" },
        },
    },
    "math.calculus.sec-derivative": {
        name: "Ableitung des Sekans",
        description: "Ableitung der Sekansfunktion.",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "Winkel" },
        },
    },
    "math.calculus.csc-derivative": {
        name: "Ableitung des Kosekans",
        description: "Ableitung der Kosekansfunktion.",
        conditions: "\\sin x \\neq 0",
        variables: {
            x: { meaning: "Winkel" },
        },
    },
    "math.calculus.arcsin-derivative": {
        name: "Ableitung des Arkussinus",
        description: "Ableitung des Arkussinus.",
        conditions: "|x| < 1",
        variables: {
            x: { meaning: "Argument" },
        },
    },
    "math.calculus.arctan-derivative": {
        name: "Ableitung des Arkustangens",
        description: "Ableitung des Arkustangens.",
        conditions: "Alle reellen x",
        variables: {
            x: { meaning: "Argument" },
        },
    },
    "math.calculus.log-base-derivative": {
        name: "Ableitung eines allgemeinen Logarithmus",
        description: "Ableitung eines Logarithmus zu beliebiger Basis.",
        conditions: "x > 0, a > 0, a \\neq 1",
        variables: {
            x: { meaning: "Argument" },
            a: { meaning: "Basis" },
        },
    },
    "math.calculus.exp-base-derivative": {
        name: "Ableitung einer allgemeinen Exponentialfunktion",
        description: "Ableitung einer Exponentialfunktion zu beliebiger Basis.",
        conditions: "a > 0",
        variables: {
            a: { meaning: "Basis" },
            x: { meaning: "Exponent" },
        },
    },
    "math.calculus.sqrt-derivative": {
        name: "Ableitung der Quadratwurzel",
        description: "Ableitung der Hauptquadratwurzel.",
        conditions: "x > 0",
        variables: {
            x: { meaning: "Radikand" },
        },
    },
    "math.calculus.sinh-derivative": {
        name: "Ableitung des hyperbolischen Sinus",
        description: "Ableitung des hyperbolischen Sinus.",
        conditions: "Alle reellen x",
        variables: {
            x: { meaning: "Reelles Argument" },
        },
    },
    "math.calculus.cosh-derivative": {
        name: "Ableitung des hyperbolischen Kosinus",
        description: "Ableitung des hyperbolischen Kosinus.",
        conditions: "Alle reellen x",
        variables: {
            x: { meaning: "Reelles Argument" },
        },
    },
    "math.calculus.integral-sin": {
        name: "Integral des Sinus",
        description: "Stammfunktion der Sinusfunktion.",
        conditions: "x im Bogenmaß",
        variables: {
            x: { meaning: "Winkel" },
            C: { meaning: "Integrationskonstante" },
        },
    },
    "math.calculus.integral-cos": {
        name: "Integral des Kosinus",
        description: "Stammfunktion der Kosinusfunktion.",
        conditions: "x im Bogenmaß",
        variables: {
            x: { meaning: "Winkel" },
            C: { meaning: "Integrationskonstante" },
        },
    },
    "math.calculus.integral-exp": {
        name: "Integral der Exponentialfunktion",
        description: "Stammfunktion der Exponentialfunktion.",
        conditions: "Alle reellen x",
        variables: {
            x: { meaning: "Exponent" },
            C: { meaning: "Integrationskonstante" },
        },
    },
    "math.calculus.integral-reciprocal": {
        name: "Integral des Kehrwerts",
        description: "Stammfunktion von eins durch x.",
        conditions: "x \\neq 0",
        variables: {
            x: { meaning: "Variable" },
            C: { meaning: "Integrationskonstante" },
        },
    },
    "math.calculus.integral-sec-squared": {
        name: "Integral des Sekansquadrats",
        description: "Stammfunktion des Sekansquadrats.",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "Winkel" },
            C: { meaning: "Integrationskonstante" },
        },
    },
    "math.calculus.integral-tan": {
        name: "Integral des Tangens",
        description: "Stammfunktion der Tangensfunktion.",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "Winkel" },
            C: { meaning: "Integrationskonstante" },
        },
    },
    "math.calculus.integral-reversal": {
        name: "Umkehrung der Integrationsgrenzen",
        description: "Das Vertauschen der Grenzen kehrt das Vorzeichen um.",
        conditions: "f integrierbar auf [a, b]",
        variables: {
            a: { meaning: "Untere Grenze" },
            b: { meaning: "Obere Grenze" },
            f: { meaning: "Integrand" },
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.newton-raphson": {
        name: "Newton-Raphson-Iteration",
        description: "Quadratisch konvergierendes Nullstellenverfahren aus einer Linearisierung.",
        conditions: "f differenzierbar; f'(x_n) \\neq 0; Start nahe einer einfachen Nullstelle",
        variables: {
            "x_{n+1}": { meaning: "Nächste Iterierte" },
            x_n: { meaning: "Aktuelle Iterierte" },
            f: { meaning: "Funktion" },
            n: { meaning: "Iterationsindex" },
        },
    },
    "math.calculus.mean-value": {
        name: "Mittelwertsatz",
        description: "Die mittlere Steigung wird irgendwo im Inneren angenommen.",
        conditions: "f stetig auf [a, b] und differenzierbar auf (a, b)",
        variables: {
            f: { meaning: "Funktion" },
            c: { meaning: "Zwischenpunkt" },
            b: { meaning: "Rechter Endpunkt" },
            a: { meaning: "Linker Endpunkt" },
        },
    },
    "math.calculus.rolle": {
        name: "Satz von Rolle",
        description: "Gleiche Randwerte erzwingen eine waagerechte Tangente.",
        conditions: "f stetig auf [a, b] und differenzierbar auf (a, b)",
        variables: {
            f: { meaning: "Funktion" },
            a: { meaning: "Linker Endpunkt" },
            b: { meaning: "Rechter Endpunkt" },
            c: { meaning: "Kritischer Punkt" },
        },
    },
    "math.calculus.riemann-sum": {
        name: "Bestimmtes Integral als Riemannsumme",
        description: "Das Integral als Grenzwert von Rechtecksummen.",
        conditions: "f integrierbar auf [a, b]; Δx = (b-a)/n",
        variables: {
            a: { meaning: "Untere Grenze" },
            b: { meaning: "Obere Grenze" },
            f: { meaning: "Integrand" },
            x: { meaning: "Variable" },
            n: { meaning: "Anzahl der Teilintervalle" },
            i: { meaning: "Teilintervallindex" },
            x_i: { meaning: "Stützpunkt" },
            Δ: { meaning: "Breite des Teilintervalls" },
        },
    },
    "math.calculus.arc-length": {
        name: "Bogenlänge eines Graphen",
        description: "Länge einer Kurve y = f(x).",
        conditions: "f stetig differenzierbar auf [a, b]",
        variables: {
            L: { meaning: "Bogenlänge" },
            a: { meaning: "Untere Grenze" },
            b: { meaning: "Obere Grenze" },
            f: { meaning: "Kurve" },
            x: { meaning: "Position" },
        },
    },
    "math.calculus.surface-revolution": {
        name: "Rotationsfläche",
        description: "Von einer Kurve um die x-Achse überstrichene Fläche.",
        conditions: "f \\geq 0 und stetig differenzierbar",
        variables: {
            S: { meaning: "Oberfläche" },
            a: { meaning: "Untere Grenze" },
            b: { meaning: "Obere Grenze" },
            f: { meaning: "Profil" },
            x: { meaning: "Position" },
        },
    },
    "math.calculus.average-value": {
        name: "Mittelwert einer Funktion",
        description: "Mittlere Höhe einer Funktion über einem Intervall.",
        conditions: "a < b; f integrierbar",
        variables: {
            f: { meaning: "Funktion" },
            a: { meaning: "Untere Grenze" },
            b: { meaning: "Obere Grenze" },
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.p-integral": {
        name: "Konvergentes p-Integral",
        description: "Wert eines uneigentlichen Integrals im Unendlichen.",
        conditions: "p > 1",
        variables: {
            x: { meaning: "Variable" },
            p: { meaning: "Exponent" },
        },
    },
    "math.calculus.gaussian-integral": {
        name: "Gauß-Integral",
        description: "Fläche unter der standardisierten Gaußglocke.",
        conditions: "Konvergiert absolut",
        variables: {
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.gamma-factorial": {
        name: "Gammafunktion an ganzen Zahlen",
        description: "Erweitert die Fakultät zur Gammafunktion.",
        conditions: "n positive ganze Zahl",
        variables: {
            Γ: { meaning: "Gammafunktion" },
            n: { meaning: "Positive ganze Zahl" },
        },
    },
    "math.calculus.inverse-derivative": {
        name: "Ableitung einer Umkehrfunktion",
        description: "Steigungen einer Funktion und ihrer Umkehrung sind reziprok.",
        conditions: "f differenzierbar mit f'(x) \\neq 0; y = f(x)",
        variables: {
            f: { meaning: "Umkehrbare Funktion" },
            y: { meaning: "Ausgabewert" },
            x: { meaning: "Eingabewert" },
        },
    },
    "math.calculus.implicit-derivative": {
        name: "Implizite Differentiation",
        description: "Steigung einer Niveaulinie F(x, y) = 0.",
        conditions: "F differenzierbar; F_y \\neq 0",
        variables: {
            x: { meaning: "Erste Variable" },
            y: { meaning: "Zweite Variable" },
            F_x: { meaning: "Partielle Ableitung nach x" },
            F_y: { meaning: "Partielle Ableitung nach y" },
        },
    },
    "math.calculus.gradient": {
        name: "Gradient eines Skalarfelds",
        description: "Vektor der partiellen Ableitungen in der Ebene.",
        conditions: "f differenzierbar",
        variables: {
            f: { meaning: "Skalarfeld" },
            x: { meaning: "Erste Koordinate" },
            y: { meaning: "Zweite Koordinate" },
            i: { meaning: "Einheitsvektor in x-Richtung" },
            j: { meaning: "Einheitsvektor in y-Richtung" },
        },
    },
    "math.calculus.directional-derivative": {
        name: "Richtungsableitung",
        description: "Änderungsrate entlang einer Einheitsrichtung.",
        conditions: "\\lVert u \\rVert = 1; f differenzierbar",
        variables: {
            D: { meaning: "Richtungsableitung" },
            u: { meaning: "Einheitsrichtung" },
            f: { meaning: "Skalarfeld" },
        },
    },
    "math.calculus.divergence": {
        name: "Divergenz eines Vektorfelds",
        description: "Skalarfeld, das die Quellendichte misst.",
        conditions: "F stetig differenzierbar",
        variables: {
            F: { meaning: "Vektorfeld" },
            x: { meaning: "Erste Koordinate" },
            y: { meaning: "Zweite Koordinate" },
            z: { meaning: "Dritte Koordinate" },
        },
    },
    "math.calculus.laplacian": {
        name: "Laplace-Operator",
        description: "Summe der reinen zweiten partiellen Ableitungen.",
        conditions: "f zweimal differenzierbar",
        variables: {
            f: { meaning: "Skalarfeld" },
            x: { meaning: "Erste Koordinate" },
            y: { meaning: "Zweite Koordinate" },
        },
    },
    "math.calculus.second-derivative-test": {
        name: "Hinreichende Bedingung mit der zweiten Ableitung",
        description: "Hesse-Determinante zur Klassifikation kritischer Punkte.",
        conditions: "Kritischer Punkt von f; D > 0 und f_{xx} > 0 ist ein Minimum",
        variables: {
            D: { meaning: "Diskriminante" },
            "f_{xx}": { meaning: "Zweite partielle Ableitung nach x" },
            "f_{yy}": { meaning: "Zweite partielle Ableitung nach y" },
            "f_{xy}": { meaning: "Gemischte partielle Ableitung" },
        },
    },
    "math.calculus.lagrange-multiplier": {
        name: "Lagrange-Multiplikator-Bedingung",
        description: "Stationarität eines restringierten Optimums.",
        conditions: "\\nabla g \\neq 0 auf der Nebenbedingung g = 0",
        variables: {
            f: { meaning: "Zielfunktion" },
            λ: { meaning: "Multiplikator" },
            g: { meaning: "Nebenbedingung" },
        },
    },
    "math.calculus.substitution": {
        name: "Integration durch Substitution",
        description: "Kehrt die Kettenregel um.",
        conditions: "g stetig differenzierbar",
        variables: {
            f: { meaning: "Äußere Funktion" },
            g: { meaning: "Innere Funktion" },
            x: { meaning: "Variable" },
            u: { meaning: "Substitutionsvariable" },
        },
    },
    "math.calculus.radius-convergence": {
        name: "Konvergenzradius",
        description: "Radius aus dem Verhältnis aufeinanderfolgender Koeffizienten.",
        conditions: "Grenzwert existiert; Potenzreihe in x",
        variables: {
            R: { meaning: "Konvergenzradius" },
            n: { meaning: "Index" },
            a_n: { meaning: "Koeffizient" },
            "a_{n+1}": { meaning: "Nächster Koeffizient" },
        },
    },
    "math.calculus.sin-x-limit": {
        name: "Fundamentaler trigonometrischer Grenzwert",
        description: "Der Sinus ist asymptotisch gleich seinem Argument.",
        conditions: "x im Bogenmaß",
        variables: {
            x: { meaning: "Winkel" },
        },
    },
    "math.series.sum-fourth-powers": {
        name: "Summe der ersten n vierten Potenzen",
        description: "Geschlossene Form einer Summe vierter Potenzen.",
        conditions: "n \\geq 1 ganzzahlig",
        variables: {
            k: { meaning: "Index" },
            n: { meaning: "Obere Grenze" },
        },
    },
    "math.series.binomial-sum": {
        name: "Summe der Binomialkoeffizienten",
        description: "Gesamtzahl der Teilmengen einer n-elementigen Menge.",
        conditions: "n \\geq 0 ganzzahlig",
        variables: {
            k: { meaning: "Index" },
            n: { meaning: "Mengengröße" },
        },
    },
    "math.series.alternating-binomial": {
        name: "Alternierende Binomialsumme",
        description: "Verschwindet für jedes positive n.",
        conditions: "n \\geq 1 ganzzahlig",
        variables: {
            k: { meaning: "Index" },
            n: { meaning: "Obere Grenze" },
        },
    },
    "math.series.weighted-binomial": {
        name: "Gewichtete Binomialsumme",
        description: "Erwartete Anzahl von Kopf bei fairen Münzwürfen, nach Ergebnissen skaliert.",
        conditions: "n \\geq 1 ganzzahlig",
        variables: {
            k: { meaning: "Index" },
            n: { meaning: "Obere Grenze" },
        },
    },
    "math.series.squared-binomial": {
        name: "Summe der quadrierten Binomialkoeffizienten",
        description: "Identität für den zentralen Binomialkoeffizienten.",
        conditions: "n \\geq 0 ganzzahlig",
        variables: {
            k: { meaning: "Index" },
            n: { meaning: "Obere Grenze" },
        },
    },
    "math.series.vandermonde": {
        name: "Vandermonde-Konvolution",
        description: "Auswahl von r Elementen aus zwei zusammengelegten Mengen.",
        conditions: "Nichtnegative ganze Zahlen; Terme außerhalb des Bereichs verschwinden",
        variables: {
            k: { meaning: "Aufteilungsindex" },
            m: { meaning: "Größe der ersten Menge" },
            n: { meaning: "Größe der zweiten Menge" },
            r: { meaning: "Ausgewählte Elemente" },
        },
    },
    "math.series.ln": {
        name: "Logarithmusreihe",
        description: "Mercator-Reihe des natürlichen Logarithmus.",
        conditions: "-1 < x \\leq 1",
        variables: {
            x: { meaning: "Argumentverschiebung" },
            n: { meaning: "Index" },
        },
    },
    "math.series.arctan": {
        name: "Arkustangensreihe",
        description: "Gregory-Reihe des Arkustangens.",
        conditions: "|x| \\leq 1",
        variables: {
            x: { meaning: "Argument" },
            n: { meaning: "Index" },
        },
    },
    "math.series.geometric-derivative": {
        name: "Ableitung der geometrischen Reihe",
        description: "Differenzierte geometrische Reihe.",
        conditions: "|x| < 1",
        variables: {
            n: { meaning: "Index" },
            x: { meaning: "Verhältnis" },
        },
    },
    "math.series.binomial": {
        name: "Binomialreihe",
        description: "Verallgemeinerte Binomialentwicklung für reelle Exponenten.",
        conditions: "|x| < 1 für nicht ganzzahliges α",
        variables: {
            x: { meaning: "Argument" },
            α: { meaning: "Exponent" },
            n: { meaning: "Index" },
        },
    },
    "math.series.cosh": {
        name: "Hyperbolische Kosinusreihe",
        description: "Maclaurin-Reihe des hyperbolischen Kosinus.",
        conditions: "Alle reellen x",
        variables: {
            x: { meaning: "Argument" },
            n: { meaning: "Index" },
        },
    },
    "math.series.sinh": {
        name: "Hyperbolische Sinusreihe",
        description: "Maclaurin-Reihe des hyperbolischen Sinus.",
        conditions: "Alle reellen x",
        variables: {
            x: { meaning: "Argument" },
            n: { meaning: "Index" },
        },
    },
    "math.series.leibniz-pi": {
        name: "Leibniz-Reihe für pi",
        description: "Alternierende Reihe der ungeraden Kehrwerte.",
        conditions: "Bedingt konvergent",
        variables: {
            n: { meaning: "Index" },
        },
    },
    "math.series.telescoping": {
        name: "Teleskopreihe",
        description: "Eine Reihe, die zu einem einzigen Grenzterm kollabiert.",
        conditions: "Konvergiert absolut",
        variables: {
            n: { meaning: "Index" },
        },
    },
    "math.series.odd-reciprocal-squares": {
        name: "Reziproke ungerade Quadrate",
        description: "Quadrate ungerader Kehrwerte summieren sich zu pi² durch acht.",
        conditions: "Konvergiert absolut",
        variables: {
            n: { meaning: "Index" },
        },
    },
    "math.series.zeta-four": {
        name: "Reziproke vierte Potenzen",
        description: "Wert der Riemannschen Zetafunktion bei vier.",
        conditions: "Konvergiert absolut",
        variables: {
            n: { meaning: "Index" },
        },
    },
    "math.series.ratio-test": {
        name: "Quotientenkriterium",
        description: "Konvergiert absolut für L < 1 und divergiert für L > 1.",
        conditions: "Grenzwert existiert; a_n schließlich \\neq 0",
        variables: {
            L: { meaning: "Grenzwert der Quotienten" },
            n: { meaning: "Index" },
            "a_{n+1}": { meaning: "Nächstes Glied" },
            a_n: { meaning: "Aktuelles Glied" },
        },
    },
    "math.series.root-test": {
        name: "Wurzelkriterium",
        description: "Konvergiert absolut für L < 1 und divergiert für L > 1.",
        conditions: "Grenzwert existiert",
        variables: {
            L: { meaning: "Grenzwert der Wurzeln" },
            n: { meaning: "Index" },
            a_n: { meaning: "Glied" },
        },
    },
    "math.series.p-series": {
        name: "p-Reihe",
        description: "Konvergiert genau dann, wenn der Exponent größer als eins ist.",
        conditions: "Konvergiert genau dann, wenn p > 1",
        variables: {
            n: { meaning: "Index" },
            p: { meaning: "Exponent" },
        },
    },
    "math.series.alternating-estimate": {
        name: "Restglied der alternierenden Reihe",
        description: "Der Abbruchfehler wird durch das erste weggelassene Glied beschränkt.",
        conditions: "a_n positiv und monoton fallend gegen null",
        variables: {
            S: { meaning: "Reihensumme" },
            S_n: { meaning: "Partialsumme" },
            n: { meaning: "Anzahl der Glieder" },
            "a_{n+1}": { meaning: "Erstes weggelassenes Glied" },
        },
    },
    "math.series.telescoping-partial": {
        name: "Partielle Teleskopsumme",
        description: "Endliche Summe reziproker aufeinanderfolgender Produkte.",
        conditions: "n \\geq 1 ganzzahlig",
        variables: {
            k: { meaning: "Index" },
            n: { meaning: "Obere Grenze" },
        },
    },
    "math.series.arithmetico-geometric": {
        name: "Arithmetisch-geometrische Summe",
        description: "Summiert ein lineares Glied mal einem geometrischen Term.",
        conditions: "r \\neq 1",
        variables: {
            k: { meaning: "Index" },
            n: { meaning: "Obere Grenze" },
            r: { meaning: "Quotient" },
        },
    },
    "math.series.wallis": {
        name: "Wallis-Produkt",
        description: "Unendliches Produkt, das gegen pi halbe konvergiert.",
        conditions: "Konvergiert",
        variables: {
            n: { meaning: "Index" },
        },
    },
    "math.series.alternating-harmonic": {
        name: "Alternierende harmonische Reihe",
        description: "Bedingt konvergente Reihe mit dem Wert log zwei.",
        conditions: "Bedingt konvergent",
        variables: {
            n: { meaning: "Index" },
        },
    },
    "math.probability.empty-event": {
        name: "Wahrscheinlichkeit des leeren Ereignisses",
        description: "Das unmögliche Ereignis hat Wahrscheinlichkeit null.",
        conditions: "Kolmogorow-Axiome",
        variables: {
            P: { meaning: "Wahrscheinlichkeit" },
        },
    },
    "math.probability.unit-bound": {
        name: "Obere Schranke der Wahrscheinlichkeit",
        description: "Kein Ereignis übersteigt die Gewissheit.",
        conditions: "Kolmogorow-Axiome",
        variables: {
            P: { meaning: "Wahrscheinlichkeit" },
            A: { meaning: "Ereignis" },
        },
    },
    "math.probability.difference": {
        name: "Wahrscheinlichkeit einer Mengendifferenz",
        description: "Entfernt die Überschneidung aus einem Ereignis.",
        conditions: "Beliebige Ereignisse",
        variables: {
            P: { meaning: "Wahrscheinlichkeit" },
            A: { meaning: "Erstes Ereignis" },
            B: { meaning: "Zweites Ereignis" },
        },
    },
    "math.probability.independence": {
        name: "Unabhängigkeit von Ereignissen",
        description: "Definiert stochastische Unabhängigkeit.",
        conditions: "Gilt per Definition, wenn A und B unabhängig sind",
        variables: {
            P: { meaning: "Wahrscheinlichkeit" },
            A: { meaning: "Erstes Ereignis" },
            B: { meaning: "Zweites Ereignis" },
        },
    },
    "math.probability.variance-identity": {
        name: "Varianz über Momente",
        description: "Zweites Moment minus quadriertem Mittelwert.",
        conditions: "Endliches zweites Moment",
        variables: {
            X: { meaning: "Zufallsvariable" },
            E: { meaning: "Erwartungswert" },
        },
    },
    "math.probability.standard-deviation": {
        name: "Standardabweichung",
        description: "Quadratwurzel der Varianz.",
        conditions: "Endliche Varianz",
        variables: {
            σ: { meaning: "Standardabweichung" },
            X: { meaning: "Zufallsvariable" },
        },
    },
    "math.probability.covariance": {
        name: "Kovarianz",
        description: "Erwartetes Produkt zentrierter Abweichungen.",
        conditions: "Endliche zweite Momente",
        variables: {
            X: { meaning: "Erste Variable" },
            Y: { meaning: "Zweite Variable" },
            μ: { meaning: "Mittelwert" },
            E: { meaning: "Erwartungswert" },
        },
    },
    "math.probability.correlation": {
        name: "Korrelationskoeffizient",
        description: "Normierte Kovarianz in [-1, 1].",
        conditions: "\\sigma_X > 0, \\sigma_Y > 0",
        variables: {
            ρ: { meaning: "Korrelation" },
            X: { meaning: "Erste Variable" },
            Y: { meaning: "Zweite Variable" },
            σ: { meaning: "Standardabweichung" },
        },
    },
    "math.probability.geometric": {
        name: "Geometrische Verteilung",
        description: "Versuche bis zum ersten Erfolg.",
        conditions: "0 < p \\leq 1; k \\geq 1 ganzzahlig",
        variables: {
            X: { meaning: "Zufallsvariable" },
            k: { meaning: "Versuchsnummer" },
            p: { meaning: "Erfolgswahrscheinlichkeit" },
        },
    },
    "math.probability.negative-binomial": {
        name: "Negative Binomialverteilung",
        description: "Versuche bis zum r-ten Erfolg.",
        conditions: "0 < p \\leq 1; k \\geq r ganzzahlig",
        variables: {
            X: { meaning: "Zufallsvariable" },
            k: { meaning: "Gesamtzahl der Versuche" },
            r: { meaning: "Erforderliche Erfolge" },
            p: { meaning: "Erfolgswahrscheinlichkeit" },
        },
    },
    "math.probability.hypergeometric": {
        name: "Hypergeometrische Verteilung",
        description: "Erfolge beim Ziehen ohne Zurücklegen.",
        conditions: "0 \\leq k \\leq K; n-k \\leq N-K",
        variables: {
            X: { meaning: "Zufallsvariable" },
            k: { meaning: "Beobachtete Erfolge" },
            K: { meaning: "Erfolge in der Grundgesamtheit" },
            N: { meaning: "Umfang der Grundgesamtheit" },
            n: { meaning: "Stichprobengröße" },
        },
    },
    "math.probability.exponential-cdf": {
        name: "Exponentialverteilungsfunktion",
        description: "Kumulative Verteilung einer Wartezeit.",
        conditions: "\\lambda > 0, x \\geq 0",
        variables: {
            F: { meaning: "Verteilungsfunktion" },
            x: { meaning: "Zeit" },
            λ: { meaning: "Rate" },
        },
    },
    "math.probability.standardize": {
        name: "Standardisierung",
        description: "Bildet eine Normalvariable auf die Standardnormalvariable ab.",
        conditions: "\\sigma > 0",
        variables: {
            Z: { meaning: "z-Wert" },
            X: { meaning: "Zufallsvariable" },
            μ: { meaning: "Mittelwert" },
            σ: { meaning: "Standardabweichung" },
        },
    },
    "math.probability.uniform-mean": {
        name: "Mittelwert einer gleichverteilten Variable",
        description: "Zentrum eines gleichverteilten Intervalls.",
        conditions: "a < b",
        variables: {
            E: { meaning: "Erwartungswert" },
            X: { meaning: "Zufallsvariable" },
            a: { meaning: "Untere Schranke" },
            b: { meaning: "Obere Schranke" },
        },
    },
    "math.probability.uniform-variance": {
        name: "Varianz einer gleichverteilten Variable",
        description: "Streuung einer Gleichverteilung.",
        conditions: "a < b",
        variables: {
            X: { meaning: "Zufallsvariable" },
            a: { meaning: "Untere Schranke" },
            b: { meaning: "Obere Schranke" },
        },
    },
    "math.probability.binomial-mean": {
        name: "Mittelwert einer binomialverteilten Variable",
        description: "Erwartete Erfolge in n Versuchen.",
        conditions: "0 \\leq p \\leq 1",
        variables: {
            E: { meaning: "Erwartungswert" },
            X: { meaning: "Zufallsvariable" },
            n: { meaning: "Anzahl der Versuche" },
            p: { meaning: "Erfolgswahrscheinlichkeit" },
        },
    },
    "math.probability.binomial-variance": {
        name: "Varianz einer binomialverteilten Variable",
        description: "Streuung einer Binomialverteilung.",
        conditions: "0 \\leq p \\leq 1",
        variables: {
            X: { meaning: "Zufallsvariable" },
            n: { meaning: "Anzahl der Versuche" },
            p: { meaning: "Erfolgswahrscheinlichkeit" },
        },
    },
    "math.probability.poisson-mean": {
        name: "Mittelwert einer Poisson-Variable",
        description: "Der erwartete Zähler ist gleich der Rate.",
        conditions: "\\lambda > 0",
        variables: {
            E: { meaning: "Erwartungswert" },
            X: { meaning: "Zufallsvariable" },
            λ: { meaning: "Mittlere Rate" },
        },
    },
    "math.probability.poisson-variance": {
        name: "Varianz einer Poisson-Variable",
        description: "Die Varianz des Zählers ist gleich der Rate.",
        conditions: "\\lambda > 0",
        variables: {
            X: { meaning: "Zufallsvariable" },
            λ: { meaning: "Mittlere Rate" },
        },
    },
    "math.probability.memoryless": {
        name: "Gedächtnislosigkeit",
        description: "Die Exponentialverteilung vergisst die Vergangenheit.",
        conditions: "X exponentialverteilt",
        variables: {
            P: { meaning: "Wahrscheinlichkeit" },
            X: { meaning: "Wartezeit" },
            s: { meaning: "Verstrichene Zeit" },
            t: { meaning: "Zusätzliche Zeit" },
        },
    },
    "math.probability.total-expectation": {
        name: "Gesetz des totalen Erwartungswerts",
        description: "Iterierter Erwartungswert über eine Konditionierungsvariable.",
        conditions: "Integrierbares X",
        variables: {
            E: { meaning: "Erwartungswert" },
            X: { meaning: "Zufallsvariable" },
            Y: { meaning: "Konditionierende Variable" },
        },
    },
    "math.probability.cdf-definition": {
        name: "Kumulative Verteilungsfunktion",
        description: "Wahrscheinlichkeit, dass eine Variable x nicht überschreitet.",
        conditions: "Monoton, rechtsstetig, Grenzwerte 0 und 1",
        variables: {
            F: { meaning: "Verteilungsfunktion" },
            x: { meaning: "Schwelle" },
            P: { meaning: "Wahrscheinlichkeit" },
            X: { meaning: "Zufallsvariable" },
        },
    },
    "math.combinatorics.factorial-recurrence": {
        name: "Fakultätsrekursion",
        description: "Reduziert eine Fakultät auf die vorherige.",
        conditions: "n \\geq 1 ganzzahlig",
        variables: {
            n: { meaning: "Positive ganze Zahl" },
        },
    },
    "math.combinatorics.binomial-symmetry": {
        name: "Symmetrie der Binomialkoeffizienten",
        description: "k zu wählen ist gleich dem Komplement zu wählen.",
        conditions: "k, n ganzzahlig mit 0 \\leq k \\leq n",
        variables: {
            n: { meaning: "Gesamtzahl der Elemente" },
            k: { meaning: "Ausgewählte Elemente" },
        },
    },
    "math.combinatorics.pascal": {
        name: "Pascalsche Regel",
        description: "Baut jeden Koeffizienten aus der Zeile darüber auf.",
        conditions: "k, n ganzzahlig mit 1 \\leq k \\leq n-1",
        variables: {
            n: { meaning: "Zeile" },
            k: { meaning: "Position in der Zeile" },
        },
    },
    "math.combinatorics.multinomial": {
        name: "Multinomialkoeffizient",
        description: "Anzahl der Möglichkeiten, n Elemente in m beschriftete Gruppen zu teilen.",
        conditions: "k_1 + k_2 + \\cdots + k_m = n",
        variables: {
            n: { meaning: "Gesamtzahl der Elemente" },
            k_1: { meaning: "Größe der ersten Gruppe" },
            k_2: { meaning: "Größe der zweiten Gruppe" },
            k_m: { meaning: "Größe der letzten Gruppe" },
            m: { meaning: "Anzahl der Gruppen" },
        },
    },
    "math.combinatorics.circular-permutations": {
        name: "Zirkuläre Permutationen",
        description: "Anordnungen von n verschiedenen Elementen im Kreis.",
        conditions: "n \\geq 1 ganzzahlig; Drehungen identifiziert",
        variables: {
            n: { meaning: "Anzahl der Elemente" },
        },
    },
    "math.combinatorics.derangements": {
        name: "Derangements",
        description: "Permutationen ohne Fixpunkt.",
        conditions: "n \\geq 0 ganzzahlig",
        variables: {
            D_n: { meaning: "Anzahl der fixpunktfreien Permutationen" },
            n: { meaning: "Anzahl der Elemente" },
            k: { meaning: "Index" },
        },
    },
    "math.combinatorics.derangement-recurrence": {
        name: "Rekursion der Derangements",
        description: "Rekursive Anzahl der fixpunktfreien Permutationen.",
        conditions: "n \\geq 2 ganzzahlig; D_1 = 0, D_2 = 1",
        variables: {
            D_n: { meaning: "Anzahl der fixpunktfreien Permutationen" },
            n: { meaning: "Anzahl der Elemente" },
        },
    },
    "math.combinatorics.stars-bars": {
        name: "Sterne und Balken",
        description: "Verteilungen von n gleichen Elementen auf k Behälter.",
        conditions: "n \\geq 0 und k \\geq 1 ganzzahlig",
        variables: {
            n: { meaning: "Elemente" },
            k: { meaning: "Behälter" },
        },
    },
    "math.combinatorics.subsets": {
        name: "Anzahl der Teilmengen",
        description: "Anzahl aller Teilmengen einer n-elementigen Menge.",
        conditions: "n \\geq 0 ganzzahlig",
        variables: {
            n: { meaning: "Mengengröße" },
        },
    },
    "math.combinatorics.stirling-second": {
        name: "Stirling-Zahlen zweiter Art",
        description: "Zerlegungen einer n-elementigen Menge in k nichtleere Blöcke.",
        conditions: "k, n ganzzahlig mit 0 \\leq k \\leq n",
        variables: {
            S: { meaning: "Stirling-Zahl" },
            n: { meaning: "Mengengröße" },
            k: { meaning: "Blöcke" },
            j: { meaning: "Index" },
        },
    },
    "math.combinatorics.catalan": {
        name: "Catalan-Zahl",
        description: "Zählt ausgeglichene Klammerfolgen und viele weitere Strukturen.",
        conditions: "n \\geq 0 ganzzahlig",
        variables: {
            C_n: { meaning: "Catalan-Zahl" },
            n: { meaning: "Ordnung" },
        },
    },
    "math.combinatorics.fibonacci": {
        name: "Fibonacci-Rekursion",
        description: "Jedes Glied ist die Summe der beiden vorherigen.",
        conditions: "n \\geq 2 ganzzahlig; F_0 = 0, F_1 = 1",
        variables: {
            F_n: { meaning: "Fibonacci-Glied" },
            n: { meaning: "Index" },
        },
    },
    "math.combinatorics.binet": {
        name: "Formel von Binet",
        description: "Geschlossene Form für die Fibonacci-Zahlen.",
        conditions: "n \\geq 0 ganzzahlig; φ = (1+√5)/2",
        variables: {
            F_n: { meaning: "Fibonacci-Glied" },
            φ: { meaning: "Goldener Schnitt" },
            n: { meaning: "Index" },
        },
    },
    "math.combinatorics.hockey-stick": {
        name: "Hockey-Stick-Identität",
        description: "Eine Spalte des Pascalschen Dreiecks summiert sich zum nächsten Eintrag.",
        conditions: "r, n ganzzahlig mit 0 \\leq r \\leq n",
        variables: {
            i: { meaning: "Index" },
            r: { meaning: "Fester unterer Index" },
            n: { meaning: "Obere Grenze" },
        },
    },
    "math.combinatorics.binomial-ratio": {
        name: "Verhältnis von Binomialkoeffizienten",
        description: "Verknüpft benachbarte Binomialkoeffizienten.",
        conditions: "k, n ganzzahlig mit 1 \\leq k \\leq n",
        variables: {
            n: { meaning: "Gesamtzahl der Elemente" },
            k: { meaning: "Ausgewählte Elemente" },
        },
    },
    "math.combinatorics.handshake": {
        name: "Handschlaglemma",
        description: "Anzahl ungeordneter Paare aus n Elementen.",
        conditions: "n \\geq 2 ganzzahlig",
        variables: {
            n: { meaning: "Anzahl der Personen" },
        },
    },
    "math.combinatorics.inclusion-exclusion": {
        name: "Inklusion-Exklusion (zwei Mengen)",
        description: "Mächtigkeit einer Vereinigung zweier Mengen.",
        conditions: "Endliche Mengen",
        variables: {
            A: { meaning: "Erste Menge" },
            B: { meaning: "Zweite Menge" },
        },
    },
    "math.combinatorics.bell-recurrence": {
        name: "Rekursion der Bell-Zahlen",
        description: "Zählt Zerlegungen einer Menge der Größe n+1.",
        conditions: "n \\geq 0 ganzzahlig; B_0 = 1",
        variables: {
            B: { meaning: "Bell-Zahl" },
            n: { meaning: "Mengengröße" },
            k: { meaning: "Index" },
        },
    },
    "math.linalg.det-2x2": {
        name: "Determinante einer 2x2-Matrix",
        description: "Vorzeichenbehafteter Flächenmaßstab einer linearen Abbildung der Ebene.",
        conditions: "Quadratische Matrix über einem Körper",
        variables: {
            a: { meaning: "Eintrag oben links" },
            b: { meaning: "Eintrag oben rechts" },
            c: { meaning: "Eintrag unten links" },
            d: { meaning: "Eintrag unten rechts" },
        },
    },
    "math.linalg.inverse-2x2": {
        name: "Inverse einer 2x2-Matrix",
        description: "Geschlossene Form der Inversen einer 2x2-Matrix.",
        conditions: "ad - bc \\neq 0",
        variables: {
            A: { meaning: "Matrix" },
            a: { meaning: "Eintrag oben links" },
            b: { meaning: "Eintrag oben rechts" },
            c: { meaning: "Eintrag unten links" },
            d: { meaning: "Eintrag unten rechts" },
        },
    },
    "math.linalg.eigen-equation": {
        name: "Eigenwertgleichung",
        description: "Ein Vektor wird von der Matrix nur gestreckt.",
        conditions: "v \\neq 0",
        variables: {
            A: { meaning: "Matrix" },
            v: { meaning: "Eigenvektor" },
            λ: { meaning: "Eigenwert" },
        },
    },
    "math.linalg.characteristic": {
        name: "Charakteristisches Polynom",
        description: "Eigenwerte sind Wurzeln dieser Determinante.",
        conditions: "Quadratische Matrix A",
        variables: {
            A: { meaning: "Matrix" },
            λ: { meaning: "Eigenwert" },
            I: { meaning: "Einheitsmatrix" },
        },
    },
    "math.linalg.trace": {
        name: "Spur einer Matrix",
        description: "Summe der Diagonaleinträge.",
        conditions: "Quadratische Matrix",
        variables: {
            A: { meaning: "Matrix" },
            i: { meaning: "Diagonalindex" },
            "a_{ii}": { meaning: "Diagonalelement" },
        },
    },
    "math.linalg.det-product": {
        name: "Determinante eines Produkts",
        description: "Die Determinante ist multiplikativ.",
        conditions: "Quadratische Matrizen gleicher Größe",
        variables: {
            A: { meaning: "Erste Matrix" },
            B: { meaning: "Zweite Matrix" },
        },
    },
    "math.linalg.det-inverse": {
        name: "Determinante einer Inversen",
        description: "Invertieren einer Matrix kehrt ihre Determinante um.",
        conditions: "\\det(A) \\neq 0",
        variables: {
            A: { meaning: "Invertierbare Matrix" },
        },
    },
    "math.linalg.det-transpose": {
        name: "Determinante einer Transponierten",
        description: "Transponieren erhält die Determinante.",
        conditions: "Quadratische Matrix",
        variables: {
            A: { meaning: "Quadratische Matrix" },
        },
    },
    "math.linalg.rank-nullity": {
        name: "Rangsatz (Rang-Nullität)",
        description: "Die Dimensionen von Bild und Kern füllen den Definitionsbereich.",
        conditions: "A ist eine Matrix mit n Spalten",
        variables: {
            A: { meaning: "Lineare Abbildung" },
            n: { meaning: "Dimension des Definitionsbereichs" },
        },
    },
    "math.linalg.cramer": {
        name: "Cramersche Regel",
        description: "Löst ein quadratisches lineares System mit Determinanten.",
        conditions: "\\det(A) \\neq 0",
        variables: {
            x_i: { meaning: "Komponente der Lösung" },
            A_i: { meaning: "Matrix mit ersetzter Spalte" },
            A: { meaning: "Koeffizientenmatrix" },
        },
    },
    "math.linalg.diagonalization": {
        name: "Diagonalisierung",
        description: "Zerlegt eine diagonalisierbare Matrix in Eigen-Daten.",
        conditions: "A besitzt eine Basis aus Eigenvektoren",
        variables: {
            A: { meaning: "Matrix" },
            P: { meaning: "Eigenvektormatrix" },
            D: { meaning: "Diagonale Eigenwertmatrix" },
        },
    },
    "math.linalg.eigen-sum": {
        name: "Summe der Eigenwerte",
        description: "Eigenwerte summieren sich zur Spur.",
        conditions: "Quadratische Matrix mit algebraischer Vielfachheit",
        variables: {
            i: { meaning: "Index" },
            n: { meaning: "Matrixgröße" },
            λ: { meaning: "Eigenwert" },
            A: { meaning: "Matrix" },
        },
    },
    "math.linalg.eigen-product": {
        name: "Produkt der Eigenwerte",
        description: "Eigenwerte multiplizieren sich zur Determinante.",
        conditions: "Quadratische Matrix mit algebraischer Vielfachheit",
        variables: {
            i: { meaning: "Index" },
            n: { meaning: "Matrixgröße" },
            λ: { meaning: "Eigenwert" },
            A: { meaning: "Matrix" },
        },
    },
    "math.linalg.cayley-hamilton": {
        name: "Satz von Cayley-Hamilton",
        description: "Jede Matrix erfüllt ihr eigenes charakteristisches Polynom.",
        conditions: "Quadratische Matrix über einem Körper",
        variables: {
            p: { meaning: "Charakteristisches Polynom" },
            A: { meaning: "Matrix" },
        },
    },
    "math.linalg.rank-product": {
        name: "Rang eines Produkts",
        description: "Multiplikation kann den Rang nicht erhöhen.",
        conditions: "Kompatible Formen",
        variables: {
            A: { meaning: "Erste Matrix" },
            B: { meaning: "Zweite Matrix" },
        },
    },
    "math.linalg.lu": {
        name: "LU-Zerlegung",
        description: "Zerlegt eine Matrix in untere und obere Dreiecksanteile.",
        conditions: "Führende Hauptminoren ungleich null (ohne Pivotisierung)",
        variables: {
            A: { meaning: "Matrix" },
            L: { meaning: "Untere Dreiecksmatrix" },
            U: { meaning: "Obere Dreiecksmatrix" },
        },
    },
    "math.linalg.svd": {
        name: "Singulärwertzerlegung",
        description: "Orthogonale Faktoren mit einer Diagonale aus Singulärwerten.",
        conditions: "Reelle oder komplexe Matrix; U und V orthogonal",
        variables: {
            A: { meaning: "Matrix" },
            U: { meaning: "Linke Singulärvektoren" },
            Σ: { meaning: "Singulärwertmatrix" },
            V: { meaning: "Rechte Singulärvektoren" },
        },
    },
    "math.linalg.positive-definite": {
        name: "Positive Definitheit",
        description: "Eine symmetrische Matrix ist positiv definit, wenn dies gilt.",
        conditions: "x \\neq 0; alle Eigenwerte positiv",
        variables: {
            x: { meaning: "Vektor ungleich null" },
            A: { meaning: "Symmetrische Matrix" },
        },
    },
    "math.linalg.det-triangular": {
        name: "Determinante einer Dreiecksmatrix",
        description: "Die Determinante ist das Produkt der Diagonalen.",
        conditions: "Obere 2x2-Dreiecksmatrix",
        variables: {
            a: { meaning: "Erstes Diagonalelement" },
            b: { meaning: "Außerdiagonalelement" },
            c: { meaning: "Zweites Diagonalelement" },
        },
    },
    "math.linalg.trace-product": {
        name: "Zyklische Eigenschaft der Spur",
        description: "Die Spur ist unter zyklischer Permutation invariant.",
        conditions: "Kompatible Formen, sodass beide Produkte quadratisch sind",
        variables: {
            A: { meaning: "Erste Matrix" },
            B: { meaning: "Zweite Matrix" },
        },
    },
    "math.linalg.adjugate": {
        name: "Inverse über die Adjunkte",
        description: "Inverse über die Adjunkte.",
        conditions: "\\det(A) \\neq 0",
        variables: {
            A: { meaning: "Invertierbare Matrix" },
        },
    },
    "math.linalg.qr": {
        name: "QR-Zerlegung",
        description: "Zerlegt eine Matrix in orthogonalen und dreieckigen Anteil.",
        conditions: "A hat vollen Spaltenrang",
        variables: {
            A: { meaning: "Matrix" },
            Q: { meaning: "Orthogonale Matrix" },
            R: { meaning: "Obere Dreiecksmatrix" },
        },
    },
    "math.matrices.addition": {
        name: "Matrixaddition",
        description: "Einträge addieren sich komponentenweise.",
        conditions: "A und B von gleicher Form",
        variables: {
            A: { meaning: "Erste Matrix" },
            B: { meaning: "Zweite Matrix" },
            i: { meaning: "Zeilenindex" },
            j: { meaning: "Spaltenindex" },
            "a_{ij}": { meaning: "Eintrag von A" },
            "b_{ij}": { meaning: "Eintrag von B" },
        },
    },
    "math.matrices.multiplication": {
        name: "Matrixmultiplikation",
        description: "Zeilen der ersten Matrix treffen Spalten der zweiten.",
        conditions: "Spalten von A gleich Zeilen von B",
        variables: {
            A: { meaning: "Erste Matrix" },
            B: { meaning: "Zweite Matrix" },
            i: { meaning: "Zeilenindex" },
            j: { meaning: "Spaltenindex" },
            k: { meaning: "Summationsindex" },
            "a_{ik}": { meaning: "Eintrag von A" },
            "b_{kj}": { meaning: "Eintrag von B" },
        },
    },
    "math.matrices.transpose-product": {
        name: "Transponierte eines Produkts",
        description: "Transponieren kehrt die Reihenfolge der Faktoren um.",
        conditions: "Kompatible Formen",
        variables: {
            A: { meaning: "Erste Matrix" },
            B: { meaning: "Zweite Matrix" },
        },
    },
    "math.matrices.inverse-product": {
        name: "Inverse eines Produkts",
        description: "Invertieren kehrt die Reihenfolge der Faktoren um.",
        conditions: "A und B invertierbar",
        variables: {
            A: { meaning: "Erste Matrix" },
            B: { meaning: "Zweite Matrix" },
        },
    },
    "math.matrices.rotation": {
        name: "Drehmatrix",
        description: "Gegen den Uhrzeigersinn drehende Abbildung in der Ebene.",
        conditions: "θ im Bogenmaß",
        variables: {
            R: { meaning: "Drehmatrix" },
            θ: { meaning: "Drehwinkel" },
        },
    },
    "math.matrices.commutator": {
        name: "Matrixkommutator",
        description: "Misst das Versagen der Kommutativität.",
        conditions: "Quadratische Matrizen gleicher Größe",
        variables: {
            A: { meaning: "Erste Matrix" },
            B: { meaning: "Zweite Matrix" },
        },
    },
    "math.matrices.orthogonal": {
        name: "Orthogonale Matrix",
        description: "Die Spalten bilden eine Orthonormalbasis.",
        conditions: "Quadratische reelle Matrix",
        variables: {
            Q: { meaning: "Orthogonale Matrix" },
            I: { meaning: "Einheitsmatrix" },
        },
    },
    "math.matrices.symmetric": {
        name: "Symmetrische Matrix",
        description: "Eine Matrix, die gleich ihrer Transponierten ist.",
        conditions: "Quadratische Matrix",
        variables: {
            A: { meaning: "Matrix" },
        },
    },
    "math.matrices.skew-symmetric": {
        name: "Schiefsymmetrische Matrix",
        description: "Eine Matrix, die gleich dem Negativen ihrer Transponierten ist.",
        conditions: "Quadratische Matrix; Diagonaleinträge verschwinden",
        variables: {
            A: { meaning: "Matrix" },
        },
    },
    "math.matrices.idempotent": {
        name: "Idempotente Matrix",
        description: "Eine Projektion ist gleich ihrem eigenen Quadrat.",
        conditions: "Quadratische Matrix",
        variables: {
            A: { meaning: "Matrix" },
        },
    },
    "math.matrices.nilpotent": {
        name: "Nilpotente Matrix",
        description: "Eine Potenz der Matrix verschwindet.",
        conditions: "k positive ganze Zahl",
        variables: {
            A: { meaning: "Matrix" },
            k: { meaning: "Nilpotenzindex" },
        },
    },
    "math.matrices.diagonal-power": {
        name: "Potenz einer Diagonalmatrix",
        description: "Das Potenzieren einer Diagonalmatrix potenziert jeden Eintrag.",
        conditions: "k nichtnegative ganze Zahl",
        variables: {
            D: { meaning: "Diagonalmatrix" },
            k: { meaning: "Exponent" },
            d_1: { meaning: "Erstes Diagonalelement" },
            d_n: { meaning: "Letztes Diagonalelement" },
            n: { meaning: "Matrixgröße" },
        },
    },
    "math.matrices.frobenius-norm": {
        name: "Frobenius-Norm",
        description: "Euklidische Norm der Einträge.",
        conditions: "Beliebige reelle oder komplexe Matrix",
        variables: {
            A: { meaning: "Matrix" },
            i: { meaning: "Zeilenindex" },
            j: { meaning: "Spaltenindex" },
            "a_{ij}": { meaning: "Matrixeintrag" },
        },
    },
    "math.matrices.vandermonde-determinant": {
        name: "Vandermonde-Determinante",
        description: "Die Determinante verschwindet, wenn zwei Knoten zusammenfallen.",
        conditions: "Verschiedene Knoten ergeben eine von null verschiedene Determinante",
        variables: {
            x_1: { meaning: "Erster Knoten" },
            x_2: { meaning: "Zweiter Knoten" },
            x_3: { meaning: "Dritter Knoten" },
            i: { meaning: "Zeilenindex" },
            j: { meaning: "Spaltenindex" },
        },
    },
    "math.vectors.dot-components": {
        name: "Skalarprodukt (Komponenten)",
        description: "Skalarprodukt aus Koordinaten.",
        conditions: "Vektoren gleicher Dimension",
        variables: {
            a: { meaning: "Erster Vektor" },
            b: { meaning: "Zweiter Vektor" },
            i: { meaning: "Index" },
            n: { meaning: "Dimension" },
            a_i: { meaning: "Komponente von a" },
            b_i: { meaning: "Komponente von b" },
        },
    },
    "math.vectors.dot-geometric": {
        name: "Skalarprodukt (geometrisch)",
        description: "Skalarprodukt aus Längen und Winkel.",
        conditions: "Euklidischer Raum",
        variables: {
            a: { meaning: "Erster Vektor" },
            b: { meaning: "Zweiter Vektor" },
            θ: { meaning: "Winkel zwischen ihnen" },
        },
    },
    "math.vectors.cross-magnitude": {
        name: "Betrag des Kreuzprodukts",
        description: "Fläche des von zwei Vektoren aufgespannten Parallelogramms.",
        conditions: "Dreidimensionaler euklidischer Raum",
        variables: {
            a: { meaning: "Erster Vektor" },
            b: { meaning: "Zweiter Vektor" },
            θ: { meaning: "Winkel zwischen ihnen" },
        },
    },
    "math.vectors.triple-product": {
        name: "Spatprodukt",
        description: "Vorzeichenbehaftetes Volumen des Spats.",
        conditions: "Dreidimensionaler euklidischer Raum",
        variables: {
            a: { meaning: "Erster Vektor" },
            b: { meaning: "Zweiter Vektor" },
            c: { meaning: "Dritter Vektor" },
        },
    },
    "math.vectors.norm": {
        name: "Euklidische Norm",
        description: "Durch das Skalarprodukt induzierte Länge.",
        conditions: "Euklidischer Raum",
        variables: {
            a: { meaning: "Vektor" },
            i: { meaning: "Index" },
            n: { meaning: "Dimension" },
            a_i: { meaning: "Komponente" },
        },
    },
    "math.vectors.unit": {
        name: "Einheitsvektor",
        description: "Normiert einen Vektor auf Länge eins.",
        conditions: "u \\neq 0",
        variables: {
            u: { meaning: "Vektor" },
        },
    },
    "math.vectors.addition": {
        name: "Vektoraddition",
        description: "Vektoren addieren sich komponentenweise.",
        conditions: "Vektoren gleicher Dimension",
        variables: {
            a: { meaning: "Erster Vektor" },
            b: { meaning: "Zweiter Vektor" },
            i: { meaning: "Komponentenindex" },
        },
    },
    "math.vectors.scalar-multiplication": {
        name: "Skalarmultiplikation",
        description: "Ein Skalar skaliert jede Komponente.",
        conditions: "Beliebiger Skalar und Vektor",
        variables: {
            λ: { meaning: "Skalar" },
            a: { meaning: "Vektor" },
            i: { meaning: "Komponentenindex" },
        },
    },
    "math.vectors.projection": {
        name: "Vektorprojektion",
        description: "Komponente von v entlang u.",
        conditions: "u \\neq 0",
        variables: {
            u: { meaning: "Richtungsvektor" },
            v: { meaning: "Projizierter Vektor" },
        },
    },
    "math.vectors.perpendicular": {
        name: "Orthogonalitätskriterium",
        description: "Null-Skalarprodukt bedeutet orthogonal.",
        conditions: "Für die Umkehrung sind die Vektoren ungleich null",
        variables: {
            a: { meaning: "Erster Vektor" },
            b: { meaning: "Zweiter Vektor" },
        },
    },
    "math.vectors.distributive": {
        name: "Distributives Skalarprodukt",
        description: "Das Skalarprodukt ist linear im zweiten Argument.",
        conditions: "Vektoren gleicher Dimension",
        variables: {
            a: { meaning: "Erster Vektor" },
            b: { meaning: "Zweiter Vektor" },
            c: { meaning: "Dritter Vektor" },
        },
    },
    "math.vectors.distance": {
        name: "Abstand zwischen Vektoren",
        description: "Länge des Differenzvektors.",
        conditions: "Euklidischer Raum",
        variables: {
            d: { meaning: "Entfernung" },
            a: { meaning: "Erster Vektor" },
            b: { meaning: "Zweiter Vektor" },
        },
    },
    "math.vectors.cross-anticommutative": {
        name: "Antikommutativität des Kreuzprodukts",
        description: "Das Vertauschen der Faktoren kehrt das Vorzeichen um.",
        conditions: "Dreidimensionaler euklidischer Raum",
        variables: {
            a: { meaning: "Erster Vektor" },
            b: { meaning: "Zweiter Vektor" },
        },
    },
    "math.vectors.triple-product-expansion": {
        name: "Vektor-Tripelprodukt",
        description: "Multipliziert ein verschachteltes Kreuzprodukt aus.",
        conditions: "Dreidimensionaler euklidischer Raum",
        variables: {
            a: { meaning: "Erster Vektor" },
            b: { meaning: "Zweiter Vektor" },
            c: { meaning: "Dritter Vektor" },
        },
    },
    "math.numbertheory.division-algorithm": {
        name: "Divisionsalgorithmus",
        description: "Quotient und Rest der ganzzahligen Division.",
        conditions: "a, q ganze Zahlen; b > 0",
        variables: {
            a: { meaning: "Dividend" },
            b: { meaning: "Divisor" },
            q: { meaning: "Quotient" },
            r: { meaning: "Rest" },
        },
    },
    "math.numbertheory.euclid": {
        name: "Euklidischer Algorithmus",
        description: "Berechnet den größten gemeinsamen Teiler durch Reste.",
        conditions: "b \\neq 0; positive ganze Zahlen",
        variables: {
            a: { meaning: "Erste ganze Zahl" },
            b: { meaning: "Zweite ganze Zahl" },
        },
    },
    "math.numbertheory.lcm-gcd": {
        name: "Produkt aus kgV und ggT",
        description: "Kleinstes gemeinsames Vielfaches mal größter gemeinsamer Teiler.",
        conditions: "a, b > 0",
        variables: {
            a: { meaning: "Erste positive ganze Zahl" },
            b: { meaning: "Zweite positive ganze Zahl" },
        },
    },
    "math.numbertheory.congruence": {
        name: "Definition der Kongruenz",
        description: "Zwei ganze Zahlen sind kongruent, wenn ihre Differenz teilbar ist.",
        conditions: "n > 0",
        variables: {
            a: { meaning: "Erste ganze Zahl" },
            b: { meaning: "Zweite ganze Zahl" },
            n: { meaning: "Modul" },
        },
    },
    "math.numbertheory.fermat-little": {
        name: "Kleiner Satz von Fermat",
        description: "Potenzierung ist periodisch modulo einer Primzahl.",
        conditions: "p Primzahl",
        variables: {
            a: { meaning: "Ganzzahlige Basis" },
            p: { meaning: "Primzahlmodul" },
        },
    },
    "math.numbertheory.euler-theorem": {
        name: "Satz von Euler",
        description: "Verallgemeinert Fermat auf zusammengesetzte Moduli.",
        conditions: "gcd(a, n) = 1; n \\geq 1",
        variables: {
            a: { meaning: "Ganzzahlige Basis" },
            φ: { meaning: "Eulersche φ-Funktion" },
            n: { meaning: "Modul" },
        },
    },
    "math.numbertheory.wilson": {
        name: "Satz von Wilson",
        description: "Charakterisiert Primzahlen durch eine Fakultätskongruenz.",
        conditions: "p Primzahl",
        variables: {
            p: { meaning: "Primzahlmodul" },
        },
    },
    "math.numbertheory.divisor-sum": {
        name: "Teilersumme",
        description: "Addiert alle positiven Teiler.",
        conditions: "n \\geq 1",
        variables: {
            σ: { meaning: "Teilersumme" },
            n: { meaning: "Positive ganze Zahl" },
            d: { meaning: "Divisor" },
        },
    },
    "math.numbertheory.totient-product": {
        name: "Eulersche φ-Funktion",
        description: "Berechnet die φ-Funktion aus Primfaktoren.",
        conditions: "n \\geq 1; Produkt über verschiedene Primzahlen",
        variables: {
            φ: { meaning: "Eulersche φ-Funktion" },
            n: { meaning: "Positive ganze Zahl" },
            p: { meaning: "Primteiler" },
        },
    },
    "math.numbertheory.totient-sum": {
        name: "Summe der φ-Werte über die Teiler",
        description: "Die φ-Werte der Teiler summieren sich zu n.",
        conditions: "n \\geq 1",
        variables: {
            d: { meaning: "Divisor" },
            n: { meaning: "Positive ganze Zahl" },
            φ: { meaning: "Eulersche φ-Funktion" },
        },
    },
    "math.numbertheory.divisor-count": {
        name: "Anzahl der Teiler",
        description: "Zählt die Teiler aus der Primfaktorzerlegung.",
        conditions: "n = p_1^{a_1}\\cdots p_k^{a_k}",
        variables: {
            τ: { meaning: "Anzahl der Teiler" },
            n: { meaning: "Positive ganze Zahl" },
            k: { meaning: "Anzahl der Primfaktoren" },
            a_i: { meaning: "Exponent eines Primfaktors" },
        },
    },
    "math.numbertheory.sigma-prime-power": {
        name: "Teilersumme einer Primzahlpotenz",
        description: "Geometrische Summe über die Potenzen einer Primzahl.",
        conditions: "p Primzahl, k \\geq 0 ganzzahlig",
        variables: {
            σ: { meaning: "Teilersumme" },
            p: { meaning: "Primzahl" },
            k: { meaning: "Exponent" },
        },
    },
    "math.numbertheory.pythagorean-triple": {
        name: "Euklids Formel für pythagoreische Tripel",
        description: "Erzeugt primitive rechtwinklige Dreiecke.",
        conditions: "m > n > 0; teilerfremd und verschiedener Parität für primitive Tripel",
        variables: {
            a: { meaning: "Erste Kathete" },
            b: { meaning: "Zweite Kathete" },
            c: { meaning: "Hypotenuse" },
            m: { meaning: "Größerer Parameter" },
            n: { meaning: "Kleinerer Parameter" },
        },
    },
    "math.numbertheory.binomial-divisibility": {
        name: "Binomialkoeffizient durch eine Primzahl teilbar",
        description: "Mittlere Binomialkoeffizienten sind durch die Primzahl teilbar.",
        conditions: "p Primzahl; 0 < k < p",
        variables: {
            p: { meaning: "Primzahl" },
            k: { meaning: "Index" },
        },
    },
    "math.analytic.midpoint": {
        name: "Mittelpunkt einer Strecke",
        description: "Mitte zweier Punkte in der Ebene.",
        conditions: "Euklidische Ebene",
        variables: {
            M: { meaning: "Mittelpunkt" },
            x_1: { meaning: "Erste x-Koordinate" },
            x_2: { meaning: "Zweite x-Koordinate" },
            y_1: { meaning: "Erste y-Koordinate" },
            y_2: { meaning: "Zweite y-Koordinate" },
        },
    },
    "math.analytic.slope": {
        name: "Steigung einer Geraden",
        description: "Steigungsdifferenz zwischen zwei Punkten.",
        conditions: "x_1 \\neq x_2",
        variables: {
            m: { meaning: "Steigung" },
            x_1: { meaning: "Erste x-Koordinate" },
            x_2: { meaning: "Zweite x-Koordinate" },
            y_1: { meaning: "Erste y-Koordinate" },
            y_2: { meaning: "Zweite y-Koordinate" },
        },
    },
    "math.analytic.slope-intercept": {
        name: "Steigung-Achsenabschnitt-Form",
        description: "Gleichung einer nicht vertikalen Geraden.",
        conditions: "Alle reellen x",
        variables: {
            y: { meaning: "Abhängige Koordinate" },
            m: { meaning: "Steigung" },
            x: { meaning: "Unabhängige Koordinate" },
            b: { meaning: "y-Achsenabschnitt" },
        },
    },
    "math.analytic.point-slope": {
        name: "Punkt-Steigungs-Form",
        description: "Gerade durch einen Punkt mit gegebener Steigung.",
        conditions: "Alle reellen x",
        variables: {
            y: { meaning: "Abhängige Koordinate" },
            y_1: { meaning: "y-Koordinate des Punktes" },
            m: { meaning: "Steigung" },
            x: { meaning: "Unabhängige Koordinate" },
            x_1: { meaning: "x-Koordinate des Punktes" },
        },
    },
    "math.analytic.general-line": {
        name: "Allgemeine Geradengleichung",
        description: "Implizite Form einer Geraden in der Ebene.",
        conditions: "A und B nicht beide null",
        variables: {
            A: { meaning: "x-Koeffizient" },
            B: { meaning: "y-Koeffizient" },
            C: { meaning: "Konstante" },
            x: { meaning: "x-Koordinate" },
            y: { meaning: "y-Koordinate" },
        },
    },
    "math.analytic.point-line-distance": {
        name: "Abstand von Punkt und Gerade",
        description: "Senkrechter Abstand zu einer Geraden.",
        conditions: "A und B nicht beide null",
        variables: {
            d: { meaning: "Entfernung" },
            A: { meaning: "x-Koeffizient" },
            B: { meaning: "y-Koeffizient" },
            C: { meaning: "Konstante" },
            x_0: { meaning: "x-Koordinate des Punktes" },
            y_0: { meaning: "y-Koordinate des Punktes" },
        },
    },
    "math.analytic.circle": {
        name: "Kreisgleichung",
        description: "Kreis mit Mittelpunkt (h, k).",
        conditions: "r > 0",
        variables: {
            x: { meaning: "x-Koordinate" },
            h: { meaning: "x-Koordinate des Mittelpunkts" },
            y: { meaning: "y-Koordinate" },
            k: { meaning: "y-Koordinate des Mittelpunkts" },
            r: { meaning: "Radius" },
        },
    },
    "math.analytic.ellipse": {
        name: "Ellipsengleichung",
        description: "Ellipse mit Mittelpunkt im Ursprung.",
        conditions: "a, b > 0",
        variables: {
            x: { meaning: "x-Koordinate" },
            a: { meaning: "Große Halbachse" },
            y: { meaning: "y-Koordinate" },
            b: { meaning: "Kleine Halbachse" },
        },
    },
    "math.analytic.hyperbola": {
        name: "Hyperbelgleichung",
        description: "Hyperbel, die sich entlang der x-Achse öffnet.",
        conditions: "a, b > 0",
        variables: {
            x: { meaning: "x-Koordinate" },
            a: { meaning: "Reelle Halbachse" },
            y: { meaning: "y-Koordinate" },
            b: { meaning: "Konjugierte Halbachse" },
        },
    },
    "math.analytic.parabola": {
        name: "Parabelgleichung",
        description: "Parabel mit Scheitelpunkt (h, k) und Brennparameter p.",
        conditions: "p \\neq 0",
        variables: {
            x: { meaning: "x-Koordinate" },
            h: { meaning: "x-Koordinate des Scheitels" },
            p: { meaning: "Brennparameter" },
            y: { meaning: "y-Koordinate" },
            k: { meaning: "y-Koordinate des Scheitels" },
        },
    },
    "math.analytic.ellipse-eccentricity": {
        name: "Exzentrizität einer Ellipse",
        description: "Formmaß zwischen Kreis und entarteter Ellipse.",
        conditions: "0 < b \\leq a",
        variables: {
            e: { meaning: "Exzentrizität" },
            a: { meaning: "Große Halbachse" },
            b: { meaning: "Kleine Halbachse" },
        },
    },
    "math.analytic.hyperbola-asymptotes": {
        name: "Asymptoten einer Hyperbel",
        description: "Geraden, denen man sich weit vom Zentrum nähert.",
        conditions: "a > 0",
        variables: {
            y: { meaning: "y-Koordinate" },
            a: { meaning: "Reelle Halbachse" },
            b: { meaning: "Konjugierte Halbachse" },
            x: { meaning: "x-Koordinate" },
        },
    },
    "math.analytic.perpendicular-lines": {
        name: "Senkrechte Geraden",
        description: "Produkt der Steigungen senkrechter Geraden.",
        conditions: "Keine der Geraden ist vertikal",
        variables: {
            m_1: { meaning: "Erste Steigung" },
            m_2: { meaning: "Zweite Steigung" },
        },
    },
    "math.analytic.triangle-area-coordinates": {
        name: "Dreiecksfläche aus Koordinaten",
        description: "Schnürsenkelformel für ein Dreieck.",
        conditions: "Nicht kollineare Eckpunkte",
        variables: {
            A: { meaning: "Fläche" },
            x_1: { meaning: "x-Koordinate des ersten Eckpunkts" },
            x_2: { meaning: "x-Koordinate des zweiten Eckpunkts" },
            x_3: { meaning: "x-Koordinate des dritten Eckpunkts" },
            y_1: { meaning: "y-Koordinate des ersten Eckpunkts" },
            y_2: { meaning: "y-Koordinate des zweiten Eckpunkts" },
            y_3: { meaning: "y-Koordinate des dritten Eckpunkts" },
        },
    },
    "math.diffeq.exponential-solution": {
        name: "Exponentialgleichung",
        description: "Die einfachste lineare Gleichung erster Ordnung.",
        conditions: "k konstant",
        variables: {
            y: { meaning: "Zustand" },
            x: { meaning: "Unabhängige Variable" },
            k: { meaning: "Geschwindigkeitskonstante" },
            C: { meaning: "Anfangskonstante" },
        },
    },
    "math.diffeq.characteristic": {
        name: "Charakteristische Gleichung",
        description: "Hilfsgleichung einer linearen DGL zweiter Ordnung.",
        conditions: "a \\neq 0; konstante Koeffizienten",
        variables: {
            a: { meaning: "Koeffizient der zweiten Ableitung" },
            r: { meaning: "Charakteristische Wurzel" },
            b: { meaning: "Koeffizient der ersten Ableitung" },
            c: { meaning: "Funktionskoeffizient" },
        },
    },
    "math.diffeq.damped-oscillator": {
        name: "Gedämpfter harmonischer Oszillator",
        description: "Masse-Feder-System mit Dämpfung.",
        conditions: "m > 0; Striche bezeichnen Zeitableitungen",
        variables: {
            m: { meaning: "Masse" },
            x: { meaning: "Auslenkung" },
            c: { meaning: "Dämpfungskoeffizient" },
            k: { meaning: "Federkonstante" },
        },
    },
    "math.diffeq.harmonic": {
        name: "Harmonischer Oszillator",
        description: "Ungedämpfter Oszillator mit Kreisfrequenz ω.",
        conditions: "\\omega > 0",
        variables: {
            x: { meaning: "Auslenkung" },
            ω: { meaning: "Kreisfrequenz" },
        },
    },
    "math.diffeq.logistic": {
        name: "Logistische Gleichung",
        description: "Populationswachstum mit Kapazitätsgrenze.",
        conditions: "r, K > 0",
        variables: {
            P: { meaning: "Population" },
            t: { meaning: "Zeit" },
            r: { meaning: "Wachstumsrate" },
            K: { meaning: "Kapazitätsgrenze" },
        },
    },
    "math.diffeq.newton-cooling": {
        name: "Newtonsches Abkühlungsgesetz",
        description: "Die Temperatur nähert sich dem Umgebungswert an.",
        conditions: "k > 0",
        variables: {
            T: { meaning: "Temperatur" },
            t: { meaning: "Zeit" },
            k: { meaning: "Abkühlkonstante" },
            T_a: { meaning: "Umgebungstemperatur" },
        },
    },
    "math.diffeq.newton-cooling-solution": {
        name: "Lösung der Abkühlungsgleichung",
        description: "Exponentielle Annäherung an die Umgebungstemperatur.",
        conditions: "k > 0",
        variables: {
            T: { meaning: "Temperatur" },
            t: { meaning: "Zeit" },
            T_a: { meaning: "Umgebungstemperatur" },
            T_0: { meaning: "Anfangstemperatur" },
            k: { meaning: "Abkühlkonstante" },
        },
    },
    "math.diffeq.radioactive-decay": {
        name: "Radioaktiver Zerfall",
        description: "Exponentieller Rückgang einer instabilen Population.",
        conditions: "\\lambda > 0",
        variables: {
            N: { meaning: "Anzahl der Kerne" },
            t: { meaning: "Zeit" },
            N_0: { meaning: "Anfangsanzahl" },
            λ: { meaning: "Zerfallskonstante" },
        },
    },
    "math.diffeq.separation": {
        name: "Trennung der Variablen",
        description: "Zerlegt eine separierbare Gleichung in zwei Integrale.",
        conditions: "g(y) \\neq 0",
        variables: {
            y: { meaning: "Abhängige Variable" },
            x: { meaning: "Unabhängige Variable" },
            f: { meaning: "Funktion von x" },
            g: { meaning: "Funktion von y" },
        },
    },
    "math.diffeq.wronskian": {
        name: "Wronski-Determinante",
        description: "Determinante zur Prüfung der linearen Unabhängigkeit von Lösungen.",
        conditions: "Lösungen differenzierbar",
        variables: {
            W: { meaning: "Wronski-Determinante" },
            y_1: { meaning: "Erste Lösung" },
            y_2: { meaning: "Zweite Lösung" },
        },
    },
    "math.diffeq.integrating-factor": {
        name: "Integrierender Faktor",
        description: "Faktor, der eine lineare DGL exakt macht.",
        conditions: "p stetig",
        variables: {
            μ: { meaning: "Integrierender Faktor" },
            x: { meaning: "Unabhängige Variable" },
            p: { meaning: "Koeffizientenfunktion" },
        },
    },
    "math.diffeq.exact": {
        name: "Exakte Differentialgleichung",
        description: "Integrabilitätsbedingung für eine Potentialfunktion.",
        conditions: "M und N stetig differenzierbar auf einem einfach zusammenhängenden Gebiet",
        variables: {
            M: { meaning: "Erste Komponente" },
            N: { meaning: "Zweite Komponente" },
            x: { meaning: "Erste Variable" },
            y: { meaning: "Zweite Variable" },
        },
    },
    "math.diffeq.heat": {
        name: "Wärmeleitungsgleichung",
        description: "Diffusion von Temperatur oder Konzentration.",
        conditions: "\\alpha > 0",
        variables: {
            u: { meaning: "Feld" },
            t: { meaning: "Zeit" },
            α: { meaning: "Diffusivität" },
            x: { meaning: "Position" },
        },
    },
    "math.diffeq.logistic-solution": {
        name: "Lösung der logistischen Gleichung",
        description: "S-förmige Populationskurve.",
        conditions: "0 < P_0 < K; r > 0",
        variables: {
            P: { meaning: "Population" },
            t: { meaning: "Zeit" },
            K: { meaning: "Kapazitätsgrenze" },
            P_0: { meaning: "Anfangspopulation" },
            r: { meaning: "Wachstumsrate" },
        },
    },
};

export default { locale, formulas };
