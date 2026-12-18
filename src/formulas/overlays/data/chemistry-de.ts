import type { FormulaOverlay, OverlayLocale } from "../types.js";

const locale: OverlayLocale = "de";

const formulas: Record<string, FormulaOverlay> = {
    "chem.stoich.avogadro": {
        name: "Stoffmenge",
        description: "Stoffmenge aus einer Teilchenzahl.",
        conditions: "N_A ist die Avogadro-Konstante, 6.022×10²³ mol⁻¹",
        variables: {
            n: { meaning: "Stoffmenge" },
            N: { meaning: "Anzahl der Teilchen" },
        },
    },
    "chem.stoich.molar-mass": {
        name: "Stoffmenge aus der Masse",
        description: "Stoffmenge aus Masse und molarer Masse.",
        conditions: "Reine Substanz",
        variables: {
            n: { meaning: "Stoffmenge" },
            m: { meaning: "Masse" },
            M: { meaning: "Molare Masse" },
        },
    },
    "chem.stoich.molarity": {
        name: "Molarität",
        description: "Konzentration in Mol pro Volumen.",
        conditions: "Volumen der Lösung",
        variables: {
            c: { meaning: "Konzentration" },
            n: { meaning: "Stoffmenge" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.stoich.dilution": {
        name: "Verdünnung",
        description: "Erhält die Stoffmenge des Gelösten beim Verdünnen.",
        conditions: "Gleiche Stoffmenge des Gelösten vorher und nachher",
        variables: {
            c: { meaning: "Konzentration" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.stoich.mass-percent": {
        name: "Massenprozent",
        description: "Zusammensetzung nach Masse.",
        conditions: "Homogene Lösung",
        variables: {
            w: { meaning: "Massenanteil" },
            m: { meaning: "Masse" },
        },
    },
    "chem.stoich.percent-yield": {
        name: "Prozentuale Ausbeute",
        description: "Ausbeute einer Reaktion.",
        conditions: "Theoretische Masse aus dem limitierenden Reagenz",
        variables: {
            Y: { meaning: "Prozentuale Ausbeute" },
            m: { meaning: "Masse" },
        },
    },
    "chem.stoich.mole-fraction": {
        name: "Stoffmengenanteil",
        description: "Anteil einer Komponente in einem Gemisch.",
        conditions: "Summe der Stoffmengenanteile gleich 1",
        variables: {
            x: { meaning: "Stoffmengenanteil" },
            n: { meaning: "Stoffmenge" },
            i: { meaning: "Komponentenindex" },
        },
    },
    "chem.stoich.molarity-mass": {
        name: "Molarität aus der Masse",
        description: "Konzentration aus der gelösten Masse.",
        conditions: "Volumen der Lösung",
        variables: {
            c: { meaning: "Konzentration" },
            m: { meaning: "Masse" },
            M: { meaning: "Molare Masse" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.gas.boyle-temperature": {
        name: "Boyle-Temperatur",
        description: "Temperatur, bei der sich ein reales Gas ideal verhält.",
        conditions: "van-der-Waals-Gas; Kompressibilitätsfaktor strebt gegen 1",
        variables: {
            T: { meaning: "Boyle-Temperatur" },
            a: { meaning: "Anziehungsparameter" },
            R: { meaning: "Gaskonstante" },
            b: { meaning: "Molares Ausschlussvolumen" },
        },
    },
    "chem.gas.joule-thomson": {
        name: "Joule-Thomson-Koeffizient",
        description: "Temperaturänderung bei isenthalper Expansion.",
        conditions: "Isenthalpe Drosselung",
        variables: {
            μ: { meaning: "Joule-Thomson-Koeffizient" },
            T: { meaning: "Temperatur" },
            P: { meaning: "Druck" },
            H: { meaning: "Enthalpie" },
        },
    },
    "chem.gas.knudsen-number": {
        name: "Knudsen-Zahl",
        description: "Mittlere freie Weglänge relativ zu einer charakteristischen Länge.",
        conditions: "Dynamik verdünnter Gase",
        variables: {
            Kn: { meaning: "Knudsen-Zahl" },
            λ: { meaning: "Mittlere freie Weglänge" },
            L: { meaning: "Charakteristische Länge" },
        },
    },
    "chem.gas.collision-frequency": {
        name: "Stoßfrequenz",
        description: "Stöße pro Molekül und Zeiteinheit.",
        conditions: "Hartkugelgas",
        variables: {
            z: { meaning: "Stoßfrequenz" },
            d: { meaning: "Stoßdurchmesser" },
            v: { meaning: "Mittlere Geschwindigkeit" },
            N: { meaning: "Anzahl der Moleküle" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.gas.mass-to-mole-fraction": {
        name: "Stoffmengenanteil aus dem Massenanteil",
        description: "Rechnet Massenanteile in Stoffmengenanteile um.",
        conditions: "Gemisch bekannter Zusammensetzung",
        variables: {
            x: { meaning: "Stoffmengenanteil" },
            w: { meaning: "Massenanteil" },
            M: { meaning: "Molare Masse" },
            i: { meaning: "Komponentenindex" },
        },
    },
    "chem.gas.dalton": {
        name: "Daltonsches Gesetz der Partialdrücke",
        description: "Gesamtdruck eines nicht reagierenden Gemischs.",
        conditions: "Ideales Gasgemisch",
        variables: {
            P: { meaning: "Partialdruck" },
            i: { meaning: "Komponentenindex" },
        },
    },
    "chem.gas.graham": {
        name: "Grahamsches Gesetz der Diffusion",
        description: "Verhältnis der Effusionsraten zweier Gase.",
        conditions: "Gleiche Temperatur und gleicher Druck",
        variables: {
            r: { meaning: "Effusionsrate" },
            M: { meaning: "Molare Masse" },
        },
    },
    "chem.gas.molar-volume": {
        name: "Molvolumen",
        description: "Volumen pro Mol.",
        conditions: "Ideales Gas bei gegebenen Bedingungen",
        variables: {
            V: { meaning: "Volumen" },
            n: { meaning: "Stoffmenge" },
        },
    },
    "chem.thermo.trouton": {
        name: "Troutonsche Regel",
        description: "Die Verdampfungsentropie ist nahezu konstant.",
        conditions: "Viele nicht assoziierte Flüssigkeiten",
        variables: {
            H: { meaning: "Verdampfungsenthalpie" },
            T: { meaning: "Siedepunkt bei Normaldruck" },
        },
    },
    "chem.thermo.enthalpy": {
        name: "Reaktionsenthalpie",
        description: "Enthalpieänderung einer Reaktion.",
        conditions: "Konstanter Druck",
        variables: {
            H: { meaning: "Enthalpie" },
        },
    },
    "chem.thermo.hess": {
        name: "Hesssches Gesetz",
        description: "Die Enthalpie ist wegunabhängig.",
        conditions: "Standardbildungsenthalpien",
        variables: {
            H: { meaning: "Enthalpie" },
        },
    },
    "chem.thermo.bond-energy": {
        name: "Enthalpie aus Bindungsenergien",
        description: "Abgeschätzte Enthalpieänderung aus Bindungsenergien.",
        conditions: "Mittlere Bindungsenergien; Gasphase",
        variables: {
            H: { meaning: "Enthalpie" },
            D: { meaning: "Bindungsdissoziationsenergie" },
        },
    },
    "chem.thermo.gibbs": {
        name: "Gibbs-Energie",
        description: "Spontaneität bei konstantem T und P.",
        conditions: "Konstante Temperatur und konstanter Druck",
        variables: {
            G: { meaning: "Gibbs-Energie" },
            H: { meaning: "Enthalpie" },
            T: { meaning: "Temperatur" },
            S: { meaning: "Entropie" },
        },
    },
    "chem.thermo.gibbs-k": {
        name: "Gibbs-Energie und Gleichgewicht",
        description: "Verknüpft die freie Energie mit der Gleichgewichtskonstante.",
        conditions: "Freie Standardenergie",
        variables: {
            G: { meaning: "Gibbs-Energie" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
            K: { meaning: "Gleichgewichtskonstante" },
        },
    },
    "chem.thermo.gibbs-emf": {
        name: "Gibbs-Energie und Zellspannung",
        description: "Freie Energie aus einer elektrochemischen Zelle.",
        conditions: "Reversible Zelle",
        variables: {
            G: { meaning: "Gibbs-Energie" },
            n: { meaning: "Übertragene Elektronen" },
            F: { meaning: "Faraday-Konstante" },
            E: { meaning: "Zellpotential" },
        },
    },
    "chem.thermo.calorimetry": {
        name: "Kalorimetrie",
        description: "Wärme aus der Wärmekapazität eines Kalorimeters.",
        conditions: "Konstante Wärmekapazität",
        variables: {
            q: { meaning: "Wärme" },
            C: { meaning: "Wärmekapazität" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.thermo.entropy": {
        name: "Entropieänderung",
        description: "Entropie für einen reversiblen Prozess.",
        conditions: "Reversibel; T in Kelvin",
        variables: {
            S: { meaning: "Entropie" },
            q: { meaning: "Wärme" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.eq.constant": {
        name: "Gleichgewichtskonstante",
        description: "Verhältnis der Aktivitäten von Produkten und Edukten.",
        conditions: "Für aA + bB ⇌ cC + dD im Gleichgewicht",
        variables: {
            K: { meaning: "Gleichgewichtskonstante" },
            A: { meaning: "Edukt A" },
            B: { meaning: "Edukt B" },
            C: { meaning: "Produkt C" },
            D: { meaning: "Produkt D" },
            a: { meaning: "Stöchiometrischer Koeffizient" },
            b: { meaning: "Stöchiometrischer Koeffizient" },
            c: { meaning: "Stöchiometrischer Koeffizient" },
            d: { meaning: "Stöchiometrischer Koeffizient" },
        },
    },
    "chem.eq.kp-kc": {
        name: "Kp und Kc",
        description: "Verknüpft die Druck- und die Konzentrations-Gleichgewichtskonstante.",
        conditions: "Ideales Gasverhalten",
        variables: {
            K: { meaning: "Gleichgewichtskonstante" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
            n: { meaning: "Änderung der Gasstoffmenge" },
        },
    },
    "chem.eq.ph": {
        name: "pH",
        description: "Negativer Logarithmus der Wasserstoffionenaktivität.",
        conditions: "Wässrige Lösung bei 25 °C",
        variables: {
            H: { meaning: "Wasserstoffionenkonzentration" },
        },
    },
    "chem.eq.poh": {
        name: "pOH",
        description: "Negativer Logarithmus der Hydroxidaktivität.",
        conditions: "Wässrige Lösung bei 25 °C",
        variables: {
            O: { meaning: "Hydroxidkonzentration" },
            H: { meaning: "Wasserstoffatom in OH" },
        },
    },
    "chem.eq.ka": {
        name: "Säuredissoziationskonstante",
        description: "Stärke einer schwachen Säure.",
        conditions: "Verdünnte wässrige Lösung",
        variables: {
            K: { meaning: "Säurekonstante" },
            H: { meaning: "Wasserstoffionenkonzentration" },
            A: { meaning: "Konzentration der korrespondierenden Base" },
        },
    },
    "chem.eq.kb": {
        name: "Basedissoziationskonstante",
        description: "Stärke einer schwachen Base.",
        conditions: "Verdünnte wässrige Lösung",
        variables: {
            K: { meaning: "Basenkonstante" },
            B: { meaning: "Basenkonzentration" },
            H: { meaning: "Wasserstoff in BH⁺" },
            O: { meaning: "Hydroxidkonzentration" },
        },
    },
    "chem.eq.henderson": {
        name: "Henderson-Hasselbalch",
        description: "pH-Wert einer Pufferlösung.",
        conditions: "Schwache Säure und ihre korrespondierende Base",
        variables: {
            H: { meaning: "Aktivität der Wasserstoffionen" },
            K: { meaning: "Säurekonstante" },
            A: { meaning: "Konzentration der korrespondierenden Base" },
        },
    },
    "chem.eq.kw": {
        name: "Wasserautoionisation",
        description: "Ionenprodukt des Wassers.",
        conditions: "Reines Wasser; K_w = 10⁻¹⁴ bei 25 °C",
        variables: {
            K: { meaning: "Ionenproduktkonstante" },
            H: { meaning: "Wasserstoffionenkonzentration" },
            O: { meaning: "Hydroxidkonzentration" },
        },
    },
    "chem.eq.ksp": {
        name: "Löslichkeitsprodukt",
        description: "Gleichgewicht eines schwer löslichen Salzes.",
        conditions: "Gesättigte Lösung von A_aB_b",
        variables: {
            K: { meaning: "Löslichkeitsprodukt" },
            A: { meaning: "Kationenkonzentration" },
            B: { meaning: "Anionenkonzentration" },
            a: { meaning: "Stöchiometrischer Koeffizient" },
            b: { meaning: "Stöchiometrischer Koeffizient" },
        },
    },
    "chem.sol.molality": {
        name: "Molalität",
        description: "Stoffmenge des Gelösten pro Kilogramm Lösungsmittel.",
        conditions: "Masse des Lösungsmittels in Kilogramm",
        variables: {
            m: { meaning: "Molalität" },
            n: { meaning: "Stoffmenge" },
        },
    },
    "chem.sol.raoult": {
        name: "Raoultsches Gesetz",
        description: "Dampfdruck einer Lösung.",
        conditions: "Ideale Lösung; P° ist der Dampfdruck des reinen Stoffes",
        variables: {
            P: { meaning: "Partialdruck" },
            x: { meaning: "Stoffmengenanteil" },
        },
    },
    "chem.sol.osmotic": {
        name: "Osmotischer Druck",
        description: "Druck über eine semipermeable Membran.",
        conditions: "Verdünnte Lösung; T in Kelvin",
        variables: {
            π: { meaning: "Osmotischer Druck" },
            M: { meaning: "Molarität" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.sol.freezing": {
        name: "Gefrierpunktserniedrigung",
        description: "Erniedrigung des Gefrierpunkts.",
        conditions: "Verdünnte ideale Lösung",
        variables: {
            T: { meaning: "Temperaturänderung" },
            K: { meaning: "Kryoskopische Konstante" },
            m: { meaning: "Molalität" },
        },
    },
    "chem.sol.boiling": {
        name: "Siedepunktserhöhung",
        description: "Erhöhung des Siedepunkts.",
        conditions: "Verdünnte ideale Lösung",
        variables: {
            T: { meaning: "Temperaturänderung" },
            K: { meaning: "Ebullioskopische Konstante" },
            m: { meaning: "Molalität" },
        },
    },
    "chem.sol.ppm": {
        name: "Millionenteile",
        description: "Spurenkonzentration nach Masse.",
        conditions: "Massenverhältnis; verdünnte Lösung",
        variables: {
            m: { meaning: "Masse" },
        },
    },
    "chem.kin.rate-law": {
        name: "Geschwindigkeitsgesetz",
        description: "Reaktionsgeschwindigkeit aus den Konzentrationen.",
        conditions: "Elementare oder empirische Reaktionsordnungen",
        variables: {
            r: { meaning: "Geschwindigkeit" },
            k: { meaning: "Geschwindigkeitskonstante" },
            A: { meaning: "Konzentration von Edukt A" },
            B: { meaning: "Konzentration von Edukt B" },
            m: { meaning: "Ordnung bezüglich A" },
            n: { meaning: "Ordnung bezüglich B" },
        },
    },
    "chem.kin.half-first": {
        name: "Halbwertszeit (erste Ordnung)",
        description: "Halbwertszeit einer Reaktion erster Ordnung.",
        conditions: "Kinetik erster Ordnung",
        variables: {
            t: { meaning: "Halbwertszeit" },
            k: { meaning: "Geschwindigkeitskonstante" },
        },
    },
    "chem.kin.half-zero": {
        name: "Halbwertszeit (nullte Ordnung)",
        description: "Halbwertszeit einer Reaktion nullter Ordnung.",
        conditions: "Kinetik nullter Ordnung",
        variables: {
            t: { meaning: "Halbwertszeit" },
            A: { meaning: "Anfangskonzentration" },
            k: { meaning: "Geschwindigkeitskonstante" },
        },
    },
    "chem.kin.half-second": {
        name: "Halbwertszeit (zweite Ordnung)",
        description: "Halbwertszeit einer Reaktion zweiter Ordnung.",
        conditions: "Kinetik zweiter Ordnung",
        variables: {
            t: { meaning: "Halbwertszeit" },
            k: { meaning: "Geschwindigkeitskonstante" },
            A: { meaning: "Anfangskonzentration" },
        },
    },
    "chem.kin.arrhenius": {
        name: "Arrhenius-Gleichung",
        description: "Temperaturabhängigkeit der Geschwindigkeitskonstante.",
        conditions: "T in Kelvin",
        variables: {
            k: { meaning: "Geschwindigkeitskonstante" },
            A: { meaning: "Präexponentieller Faktor" },
            E: { meaning: "Aktivierungsenergie" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.kin.integrated-first": {
        name: "Integriertes Zeitgesetz erster Ordnung",
        description: "Konzentration über die Zeit bei erster Ordnung.",
        conditions: "Kinetik erster Ordnung",
        variables: {
            A: { meaning: "Konzentration" },
            k: { meaning: "Geschwindigkeitskonstante" },
            t: { meaning: "Zeit" },
        },
    },
    "chem.electro.nernst": {
        name: "Nernst-Gleichung",
        description: "Zellpotential abseits der Standardbedingungen.",
        conditions: "Reversible elektrochemische Zelle",
        variables: {
            E: { meaning: "Zellpotential" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
            n: { meaning: "Übertragene Elektronen" },
            F: { meaning: "Faraday-Konstante" },
            Q: { meaning: "Reaktionsquotient" },
        },
    },
    "chem.electro.faraday-mass": {
        name: "Faradaysches Gesetz der Elektrolyse",
        description: "Durch eine elektrische Ladung abgeschiedene Masse.",
        conditions: "Quantitative Elektrolyse",
        variables: {
            m: { meaning: "Masse" },
            Q: { meaning: "Ladung" },
            M: { meaning: "Molare Masse" },
            n: { meaning: "Elektronen pro Ion" },
            F: { meaning: "Faraday-Konstante" },
        },
    },
    "chem.stoich.ppb": {
        name: "Milliardenteile",
        description: "Spurenmassenanteil in Milliardenteilen.",
        conditions: "Verdünnte homogene Lösung",
        variables: {
            m: { meaning: "Masse" },
        },
    },
    "chem.stoich.mass-concentration": {
        name: "Massenkonzentration",
        description: "Masse des Gelösten pro Volumeneinheit der Lösung.",
        conditions: "Homogene Lösung",
        variables: {
            c: { meaning: "Massenkonzentration" },
            m: { meaning: "Masse" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.stoich.volume-percent": {
        name: "Volumenprozent",
        description: "Zusammensetzung nach Volumen.",
        conditions: "Flüssigkeits- oder Gasgemisch",
        variables: {
            φ: { meaning: "Volumenanteil" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.stoich.normality": {
        name: "Normalität",
        description: "Äquivalente des Gelösten pro Volumeneinheit.",
        conditions: "Äquivalentkonzentration",
        variables: {
            N: { meaning: "Normalität" },
            n: { meaning: "Anzahl der Äquivalente" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.stoich.equivalents": {
        name: "Anzahl der Äquivalente",
        description: "Äquivalente aus Masse und Äquivalentmasse.",
        conditions: "Titrimetrische Analyse",
        variables: {
            n: { meaning: "Anzahl der Äquivalente" },
            m: { meaning: "Masse" },
            E: { meaning: "Äquivalentmasse" },
        },
    },
    "chem.stoich.solute-mass": {
        name: "Masse des Gelösten",
        description: "Masse des Gelösten aus dem Massenanteil.",
        conditions: "Homogene Lösung",
        variables: {
            m: { meaning: "Masse" },
            w: { meaning: "Massenanteil" },
        },
    },
    "chem.stoich.mixing": {
        name: "Mischen zweier Lösungen",
        description: "Konzentration nach dem Vereinigen zweier Lösungen desselben Stoffes.",
        conditions: "Keine Reaktion zwischen den gelösten Stoffen; additive Volumina",
        variables: {
            c: { meaning: "Konzentration" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.stoich.titration": {
        name: "Titrationsbeziehung",
        description: "Verknüpft das dosierte Titrationsvolumen mit der Stoffmenge des Analyten.",
        conditions: "Vollständige Umsetzung am Äquivalenzpunkt",
        variables: {
            n: { meaning: "Stoffmenge an Analyt oder Titrator" },
            c: { meaning: "Konzentration" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.stoich.molarity-from-percent": {
        name: "Molarität aus dem Massenprozent",
        description: "Molarität aus Dichte und Massenanteil.",
        conditions: "Dichte und Zusammensetzung der Lösung bekannt",
        variables: {
            c: { meaning: "Molarität" },
            ρ: { meaning: "Dichte" },
            w: { meaning: "Massenanteil" },
            M: { meaning: "Molare Masse" },
        },
    },
    "chem.stoich.mole-fraction-molality": {
        name: "Stoffmengenanteil aus der Molalität",
        description: "Stoffmengenanteil des Gelösten bei gegebener Molalität.",
        conditions: "Binäre Lösung",
        variables: {
            x: { meaning: "Stoffmengenanteil des Gelösten" },
            m: { meaning: "Molalität" },
            M: { meaning: "Molare Masse des Lösungsmittels" },
        },
    },
    "chem.stoich.molality-from-fraction": {
        name: "Molalität aus dem Stoffmengenanteil",
        description: "Molalität aus dem Stoffmengenanteil des Gelösten.",
        conditions: "Binäre Lösung",
        variables: {
            m: { meaning: "Molalität" },
            x: { meaning: "Stoffmengenanteil" },
            M: { meaning: "Molare Masse des Lösungsmittels" },
        },
    },
    "chem.stoich.molarity-from-molality": {
        name: "Molarität aus der Molalität",
        description: "Rechnet Molalität über die Lösungsdichte in Molarität um.",
        conditions: "Dichte der Lösung bekannt",
        variables: {
            c: { meaning: "Molarität" },
            ρ: { meaning: "Dichte der Lösung" },
            m: { meaning: "Molalität" },
            M: { meaning: "Molare Masse des Gelösten" },
        },
    },
    "chem.stoich.henry": {
        name: "Henrysches Gesetz",
        description: "Gaslöslichkeit proportional zum Stoffmengenanteil.",
        conditions: "Verdünnte Lösung; niedriger Druck",
        variables: {
            p: { meaning: "Partialdruck des gelösten Stoffes" },
            K: { meaning: "Henry-Konstante" },
            x: { meaning: "Stoffmengenanteil in der Flüssigkeit" },
        },
    },
    "chem.stoich.partial-volume": {
        name: "Gesetz von Amagat",
        description: "Partialvolumen einer Komponente in einem Gasgemisch.",
        conditions: "Ideales Gasgemisch",
        variables: {
            V: { meaning: "Partialvolumen" },
            x: { meaning: "Stoffmengenanteil" },
            i: { meaning: "Komponentenindex" },
        },
    },
    "chem.stoich.gas-density-molar": {
        name: "Gasdichte aus der molaren Masse",
        description: "Dichte aus molarer Masse und Molvolumen.",
        conditions: "Beliebiges Gas bei bekanntem Molvolumen",
        variables: {
            ρ: { meaning: "Dichte" },
            M: { meaning: "Molare Masse" },
            V: { meaning: "Molvolumen" },
        },
    },
    "chem.stoich.gas-density-ideal": {
        name: "Dichte eines idealen Gases",
        description: "Dichte eines idealen Gases aus Druck und Temperatur.",
        conditions: "Ideales Gasverhalten",
        variables: {
            ρ: { meaning: "Dichte" },
            P: { meaning: "Druck" },
            M: { meaning: "Molare Masse" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.stoich.solvent-mass": {
        name: "Masse des Lösungsmittels",
        description: "Masse des Lösungsmittels als Differenz.",
        conditions: "Binäre Lösung",
        variables: {
            m: { meaning: "Masse" },
        },
    },
    "chem.stoich.solution-density": {
        name: "Dichte einer Lösung",
        description: "Masse der Lösung pro Volumeneinheit.",
        conditions: "Homogene Lösung",
        variables: {
            ρ: { meaning: "Dichte" },
            m: { meaning: "Masse der Lösung" },
            V: { meaning: "Volumen der Lösung" },
        },
    },
    "chem.stoich.osmolarity": {
        name: "Osmolarität",
        description: "Konzentration osmotisch wirksamer Teilchen.",
        conditions: "Verdünnte Lösung; vollständige Dissoziation angenommen",
        variables: {
            "c_{osm}": { meaning: "Osmolarität" },
            i: { meaning: "van't-Hoff-Faktor" },
            c: { meaning: "Molarität" },
        },
    },
    "chem.gas.vdw-second-virial": {
        name: "Zweiter Virialkoeffizient (van der Waals)",
        description: "Niederdruckkorrektur aus den van-der-Waals-Parametern.",
        conditions: "van-der-Waals-Gas",
        variables: {
            B: { meaning: "Zweiter Virialkoeffizient" },
            b: { meaning: "Molares Ausschlussvolumen" },
            a: { meaning: "Anziehungsparameter" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.gas.critical-constants": {
        name: "Beziehung der kritischen Konstanten",
        description: "Verknüpft die drei kritischen Konstanten.",
        conditions: "Am kritischen Punkt",
        variables: {
            P: { meaning: "Kritischer Druck" },
            V: { meaning: "Kritisches Molvolumen" },
            Z: { meaning: "Kritischer Kompressibilitätsfaktor" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Kritische Temperatur" },
        },
    },
    "chem.gas.critical-pressure": {
        name: "Kritischer Druck (van der Waals)",
        description: "Kritischer Druck aus den van-der-Waals-Parametern.",
        conditions: "van-der-Waals-Gas",
        variables: {
            P: { meaning: "Kritischer Druck" },
            a: { meaning: "Anziehungsparameter" },
            b: { meaning: "Molares Ausschlussvolumen" },
        },
    },
    "chem.gas.critical-volume": {
        name: "Kritisches Molvolumen (van der Waals)",
        description: "Kritisches Molvolumen aus dem Eigenvolumen.",
        conditions: "van-der-Waals-Gas",
        variables: {
            V: { meaning: "Kritisches Molvolumen" },
            b: { meaning: "Molares Ausschlussvolumen" },
        },
    },
    "chem.gas.critical-temperature": {
        name: "Kritische Temperatur (van der Waals)",
        description: "Kritische Temperatur aus den van-der-Waals-Parametern.",
        conditions: "van-der-Waals-Gas",
        variables: {
            T: { meaning: "Kritische Temperatur" },
            a: { meaning: "Anziehungsparameter" },
            R: { meaning: "Gaskonstante" },
            b: { meaning: "Molares Ausschlussvolumen" },
        },
    },
    "chem.gas.critical-z": {
        name: "Kritischer Kompressibilitätsfaktor (van der Waals)",
        description: "Universeller kritischer Kompressibilitätsfaktor des van-der-Waals-Gases.",
        conditions: "van-der-Waals-Gas",
        variables: {
            Z: { meaning: "Kritischer Kompressibilitätsfaktor" },
        },
    },
    "chem.gas.reduced-equation": {
        name: "Reduzierte Zustandsgleichung",
        description: "van-der-Waals-Gleichung in reduzierten Variablen.",
        conditions:
            "Korrespondierende Zustände; r bezeichnet die Division durch den kritischen Wert",
        variables: {
            P: { meaning: "Reduzierter Druck" },
            V: { meaning: "Reduziertes Volumen" },
            T: { meaning: "Reduzierte Temperatur" },
        },
    },
    "chem.gas.virial": {
        name: "Virial-Zustandsgleichung",
        description: "Kompressibilitätsfaktor als Reihe in Potenzen des Molvolumens.",
        conditions: "Mäßiger Druck; nach dem dritten Virialkoeffizienten abgebrochen",
        variables: {
            Z: { meaning: "Kompressibilitätsfaktor" },
            B: { meaning: "Zweiter Virialkoeffizient" },
            C: { meaning: "Dritter Virialkoeffizient" },
            V: { meaning: "Molvolumen" },
        },
    },
    "chem.gas.thermal-wavelength": {
        name: "Thermische De-Broglie-Wellenlänge",
        description: "Quantenlängenskala eines Moleküls bei der Temperatur T.",
        conditions: "Nichtrelativistisches ideales Gas",
        variables: {
            λ: { meaning: "Thermische Wellenlänge" },
            h: { meaning: "Planck-Konstante" },
            m: { meaning: "Molekülmasse" },
            k: { meaning: "Boltzmann-Konstante" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.gas.most-probable-speed": {
        name: "Wahrscheinlichste Geschwindigkeit",
        description: "Maximum der Geschwindigkeitsverteilung.",
        conditions: "Maxwell-Boltzmann-Verteilung",
        variables: {
            v: { meaning: "Wahrscheinlichste Geschwindigkeit" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
            M: { meaning: "Molare Masse" },
        },
    },
    "chem.gas.maxwell-boltzmann": {
        name: "Maxwell-Boltzmann-Verteilung",
        description: "Wahrscheinlichkeitsdichte der Molekülgeschwindigkeit.",
        conditions: "Ideales Gas im thermischen Gleichgewicht",
        variables: {
            f: { meaning: "Wahrscheinlichkeitsdichte" },
            v: { meaning: "Geschwindigkeit" },
            M: { meaning: "Molare Masse" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.gas.mean-free-path": {
        name: "Mittlere freie Weglänge",
        description: "Mittlerer Abstand zwischen Molekülstößen.",
        conditions: "Hartkugelgas",
        variables: {
            λ: { meaning: "Mittlere freie Weglänge" },
            k: { meaning: "Boltzmann-Konstante" },
            T: { meaning: "Temperatur" },
            d: { meaning: "Stoßdurchmesser" },
            P: { meaning: "Druck" },
        },
    },
    "chem.gas.knudsen-effusion": {
        name: "Knudsen-Effusionsrate",
        description: "Teilcheneffusionsrate durch eine kleine Öffnung.",
        conditions: "Öffnung klein gegenüber der mittleren freien Weglänge",
        variables: {
            N: { meaning: "Anzahl der effundierten Teilchen" },
            t: { meaning: "Zeit" },
            P: { meaning: "Druck" },
            A: { meaning: "Öffnungsfläche" },
            m: { meaning: "Molekülmasse" },
            k: { meaning: "Boltzmann-Konstante" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.gas.barometric": {
        name: "Barometrische Höhenformel",
        description: "Druckverlauf mit der Höhe.",
        conditions: "Isotherme Atmosphäre; ideales Gas",
        variables: {
            P: { meaning: "Druck in der Höhe h" },
            P_0: { meaning: "Druck auf Meereshöhe" },
            M: { meaning: "Molare Masse der Luft" },
            g: { meaning: "Fallbeschleunigung" },
            h: { meaning: "Höhe" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.gas.adiabatic-process": {
        name: "Adiabatischer Prozess",
        description: "Reversible adiabatische Expansion eines idealen Gases.",
        conditions: "Reversibel; kein Wärmeaustausch",
        variables: {
            P: { meaning: "Druck" },
            V: { meaning: "Volumen" },
            γ: { meaning: "Verhältnis der Wärmekapazitäten" },
        },
    },
    "chem.thermo.entropy-isobaric": {
        name: "Entropieänderung bei konstantem Druck",
        description: "Entropieänderung beim Erwärmen bei konstantem Druck.",
        conditions: "Konstantes C_p; keine Phasenumwandlung",
        variables: {
            S: { meaning: "Entropie" },
            n: { meaning: "Stoffmenge" },
            C: { meaning: "Molare Wärmekapazität bei konstantem Druck" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.gas.adiabatic-work": {
        name: "Adiabatische Arbeit",
        description: "Arbeit in einem reversiblen adiabatischen Prozess.",
        conditions: "Ideales Gas; reversibel adiabatischer Weg",
        variables: {
            W: { meaning: "Arbeit" },
            n: { meaning: "Stoffmenge" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
            γ: { meaning: "Verhältnis der Wärmekapazitäten" },
        },
    },
    "chem.gas.mixture-molar-mass": {
        name: "Molare Masse eines Gemischs",
        description: "Stoffmengenanteil-gewichtetes Mittel der molaren Massen der Komponenten.",
        conditions: "Gasgemisch",
        variables: {
            M: { meaning: "Molare Masse" },
            x: { meaning: "Stoffmengenanteil" },
            i: { meaning: "Komponentenindex" },
        },
    },
    "chem.gas.partial-pressure": {
        name: "Partialdruck",
        description: "Partialdruck einer Komponente aus ihrem Stoffmengenanteil.",
        conditions: "Ideales Gasgemisch",
        variables: {
            P: { meaning: "Partialdruck" },
            x: { meaning: "Stoffmengenanteil" },
            i: { meaning: "Komponentenindex" },
        },
    },
    "chem.gas.mean-kinetic-energy": {
        name: "Mittlere Translationsenergie",
        description: "Mittlere kinetische Energie pro Molekül.",
        conditions: "Ideales Gas; drei Translationsfreiheitsgrade",
        variables: {
            E: { meaning: "Mittlere kinetische Energie" },
            k: { meaning: "Boltzmann-Konstante" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.gas.wet-gas": {
        name: "Druck eines über Wasser aufgefangenen Gases",
        description: "Korrigiert den gemessenen Druck um den Wasserdampf.",
        conditions: "Mit Wasserdampf gesättigtes Gas",
        variables: {
            P: { meaning: "Druck" },
        },
    },
    "chem.thermo.first-law": {
        name: "Erster Hauptsatz (chemische Form)",
        description: "Änderung der inneren Energie aus Wärme und Arbeit.",
        conditions: "Geschlossenes System; Vorzeichenkonvention mit am System verrichteter Arbeit",
        variables: {
            U: { meaning: "Innere Energie" },
            q: { meaning: "Wärme" },
            w: { meaning: "Arbeit" },
        },
    },
    "chem.thermo.enthalpy-change": {
        name: "Enthalpieänderung bei Gasstoffmengen",
        description: "Verknüpft die Reaktionsenthalpie mit der inneren Energie.",
        conditions: "Konstante Temperatur und konstanter Druck",
        variables: {
            H: { meaning: "Enthalpie" },
            U: { meaning: "Innere Energie" },
            n: { meaning: "Änderung der Gasstoffmenge" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.thermo.pv-work": {
        name: "Druck-Volumen-Arbeit",
        description: "Expansionsarbeit gegen einen konstanten Außendruck.",
        conditions: "Irreversibler Prozess bei konstantem Außendruck",
        variables: {
            w: { meaning: "Arbeit" },
            P: { meaning: "Außendruck" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.thermo.reversible-work": {
        name: "Reversible Arbeit",
        description: "Arbeit bei einer reversiblen Volumenänderung.",
        conditions: "Reversibler Weg",
        variables: {
            w: { meaning: "Arbeit" },
            P: { meaning: "Druck" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.thermo.kirchhoff": {
        name: "Kirchhoffsches Gesetz",
        description: "Temperaturabhängigkeit der Reaktionsenthalpie.",
        conditions: "Keine Phasenumwandlung zwischen T₁ und T₂",
        variables: {
            H: { meaning: "Enthalpie" },
            T: { meaning: "Temperatur" },
            C: { meaning: "Änderung der Wärmekapazität" },
        },
    },
    "chem.thermo.phase-entropy": {
        name: "Entropie einer Phasenumwandlung",
        description: "Entropieänderung bei einem reversiblen Übergang.",
        conditions: "Gleichgewichts-Phasenumwandlung",
        variables: {
            S: { meaning: "Entropie" },
            H: { meaning: "Enthalpie" },
            T: { meaning: "Übergangstemperatur" },
        },
    },
    "chem.thermo.entropy-gas": {
        name: "Entropieänderung bei der Expansion eines idealen Gases",
        description: "Entropieänderung bei isothermer Expansion.",
        conditions: "Ideales Gas; isotherm",
        variables: {
            S: { meaning: "Entropie" },
            n: { meaning: "Stoffmenge" },
            R: { meaning: "Gaskonstante" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.thermo.entropy-mixing": {
        name: "Mischungsentropie",
        description: "Entropiegewinn beim Mischen idealer Komponenten.",
        conditions: "Ideales Gemisch",
        variables: {
            S: { meaning: "Entropie" },
            n: { meaning: "Gesamtstoffmenge" },
            R: { meaning: "Gaskonstante" },
            x: { meaning: "Stoffmengenanteil" },
            i: { meaning: "Komponentenindex" },
        },
    },
    "chem.thermo.chemical-potential": {
        name: "Chemisches Potential",
        description: "Partielle molare Gibbs-Energie der Komponente i.",
        conditions: "Konstante T, P und Mengen der übrigen Komponenten",
        variables: {
            μ: { meaning: "Chemisches Potential" },
            G: { meaning: "Gibbs-Energie" },
            n: { meaning: "Stoffmenge" },
            T: { meaning: "Temperatur" },
            P: { meaning: "Druck" },
        },
    },
    "chem.thermo.gibbs-helmholtz": {
        name: "Gibbs-Helmholtz-Gleichung",
        description: "Temperaturabhängigkeit der Gibbs-Energie.",
        conditions: "Konstanter Druck",
        variables: {
            G: { meaning: "Gibbs-Energie" },
            T: { meaning: "Temperatur" },
            H: { meaning: "Enthalpie" },
            P: { meaning: "Druck" },
        },
    },
    "chem.thermo.maxwell-relation": {
        name: "Maxwell-Beziehung",
        description: "Identität der gemischten Ableitungen aus der Helmholtz-Energie.",
        conditions: "Geschlossenes, einfaches kompressibles System",
        variables: {
            S: { meaning: "Entropie" },
            V: { meaning: "Volumen" },
            T: { meaning: "Temperatur" },
            P: { meaning: "Druck" },
        },
    },
    "chem.thermo.clausius-clapeyron": {
        name: "Clausius-Clapeyron-Gleichung",
        description: "Dampfdruck in Abhängigkeit von der Temperatur.",
        conditions: "Konstante Verdampfungsenthalpie; ideales Gas",
        variables: {
            P: { meaning: "Dampfdruck" },
            H: { meaning: "Verdampfungsenthalpie" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.thermo.vant-hoff": {
        name: "van't-Hoff-Gleichung",
        description: "Temperaturabhängigkeit der Gleichgewichtskonstante.",
        conditions: "Standardenthalpie als konstant angenommen",
        variables: {
            K: { meaning: "Gleichgewichtskonstante" },
            T: { meaning: "Temperatur" },
            H: { meaning: "Standard-Reaktionsenthalpie" },
            R: { meaning: "Gaskonstante" },
        },
    },
    "chem.thermo.gibbs-nonstandard": {
        name: "Gibbs-Energie bei beliebiger Zusammensetzung",
        description: "Reaktions-Gibbs-Energie abseits der Standardbedingungen.",
        conditions: "Konstante Temperatur und konstanter Druck",
        variables: {
            G: { meaning: "Reaktions-Gibbs-Energie" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
            Q: { meaning: "Reaktionsquotient" },
        },
    },
    "chem.thermo.entropy-reaction": {
        name: "Standard-Reaktionsentropie",
        description: "Entropieänderung aus Standardmolentropien.",
        conditions: "Standardbedingungen; tabellierte Entropien",
        variables: {
            S: { meaning: "Standardmolentropie" },
        },
    },
    "chem.thermo.mayer": {
        name: "Mayer-Beziehung",
        description: "Differenz der molaren Wärmekapazitäten eines idealen Gases.",
        conditions: "Ideales Gas",
        variables: {
            C: { meaning: "Wärmekapazität" },
            n: { meaning: "Stoffmenge" },
            R: { meaning: "Gaskonstante" },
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
    "chem.thermo.enthalpy-ideal": {
        name: "Enthalpieänderung eines idealen Gases",
        description: "Enthalpie aus der Temperaturänderung.",
        conditions: "Ideales Gas; konstantes C_p",
        variables: {
            H: { meaning: "Enthalpie" },
            n: { meaning: "Stoffmenge" },
            C: { meaning: "Molare Wärmekapazität bei konstantem Druck" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.thermo.adiabatic-tv": {
        name: "Adiabatische Temperatur-Volumen-Beziehung",
        description: "Temperaturänderung in einem reversiblen adiabatischen Prozess.",
        conditions: "Ideales Gas; reversibel adiabatisch",
        variables: {
            T: { meaning: "Temperatur" },
            V: { meaning: "Volumen" },
            γ: { meaning: "Verhältnis der Wärmekapazitäten" },
        },
    },
    "chem.thermo.universe-entropy": {
        name: "Entropie des Universums",
        description: "Zweiter Hauptsatz als Gesamtentropieänderung.",
        conditions: "Spontaner Prozess hat positive Gesamtentropie",
        variables: {
            S: { meaning: "Entropie" },
        },
    },
    "chem.thermo.fuel-cell-efficiency": {
        name: "Brennstoffzellen-Wirkungsgrad",
        description: "Maximale elektrische Arbeit pro Verbrennungswärme.",
        conditions: "Reversible elektrochemische Umwandlung",
        variables: {
            η: { meaning: "Wirkungsgrad" },
            G: { meaning: "Reaktions-Gibbs-Energie" },
            H: { meaning: "Reaktionsenthalpie" },
        },
    },
    "chem.thermo.cop": {
        name: "Leistungszahl",
        description: "Kühlleistung pro Arbeitseinheit eines Kühlschranks.",
        conditions: "Reversibler Kühlschrank oder Wärmepumpe",
        variables: {
            Q: { meaning: "Dem kalten Reservoir entzogene Wärme" },
            W: { meaning: "Zugeführte Arbeit" },
        },
    },
    "chem.thermo.born-haber": {
        name: "Born-Haber-Kreisprozess",
        description: "Bildungsenthalpie in Ionenschritte zerlegt.",
        conditions: "Bildung eines Ionengitters; alle Terme pro Mol Formeleinheit",
        variables: {
            H: { meaning: "Enthalpie" },
            I: { meaning: "Ionisierungsenergie" },
            D: { meaning: "Bindungsdissoziationsenergie" },
            E: { meaning: "Elektronenaffinität" },
            U: { meaning: "Gitterenergie" },
        },
    },
    "chem.thermo.lattice-born-lande": {
        name: "Born-Landé-Gleichung",
        description: "Gitterenergie eines Ionenkristalls.",
        conditions: "Elektrostatisches Modell; Abstoßungsexponent n",
        variables: {
            U: { meaning: "Gitterenergie" },
            N: { meaning: "Avogadro-Konstante" },
            M: { meaning: "Madelung-Konstante" },
            z: { meaning: "Ladungszahl" },
            e: { meaning: "Elementarladung" },
            ε: { meaning: "Vakuumpermittivität" },
            r: { meaning: "Ionenabstand" },
            n: { meaning: "Born-Exponent" },
        },
    },
    "chem.thermo.dulong-petit": {
        name: "Gesetz von Dulong-Petit",
        description: "Molare Wärmekapazität eines Festkörpers bei hoher Temperatur.",
        conditions: "Klassischer Grenzfall; hohe Temperatur",
        variables: {
            C: { meaning: "Molare Wärmekapazität bei konstantem Volumen" },
            R: { meaning: "Gaskonstante" },
        },
    },
    "chem.thermo.debye-heat-capacity": {
        name: "Debye-Wärmekapazität",
        description: "Wärmekapazität eines Festkörpers bei tiefer Temperatur.",
        conditions: "T viel kleiner als die Debye-Temperatur",
        variables: {
            C: { meaning: "Wärmekapazität" },
            n: { meaning: "Stoffmenge" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
            Θ: { meaning: "Debye-Temperatur" },
        },
    },
    "chem.kin.integrated-zero": {
        name: "Integriertes Zeitgesetz nullter Ordnung",
        description: "Konzentration über die Zeit bei nullter Ordnung.",
        conditions: "Kinetik nullter Ordnung",
        variables: {
            A: { meaning: "Konzentration" },
            k: { meaning: "Geschwindigkeitskonstante" },
            t: { meaning: "Zeit" },
        },
    },
    "chem.kin.integrated-second": {
        name: "Integriertes Zeitgesetz zweiter Ordnung",
        description: "Konzentration über die Zeit bei zweiter Ordnung.",
        conditions: "Zweite Ordnung in einem einzigen Edukt",
        variables: {
            A: { meaning: "Konzentration" },
            k: { meaning: "Geschwindigkeitskonstante" },
            t: { meaning: "Zeit" },
        },
    },
    "chem.kin.arrhenius-two-point": {
        name: "Arrhenius-Gleichung (zwei Punkte)",
        description: "Geschwindigkeitskonstanten bei zwei Temperaturen.",
        conditions: "Konstante Aktivierungsenergie",
        variables: {
            k: { meaning: "Geschwindigkeitskonstante" },
            E: { meaning: "Aktivierungsenergie" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
        },
    },
    "chem.kin.rate-stoichiometric": {
        name: "Reaktionsgeschwindigkeit aus der Konzentration",
        description: "Durch den Verbrauch eines Edukts definierte Geschwindigkeit.",
        conditions: "Geschlossenes Reaktionsvolumen",
        variables: {
            r: { meaning: "Reaktionsgeschwindigkeit" },
            a: { meaning: "Stöchiometrischer Koeffizient" },
            A: { meaning: "Konzentration des Edukts" },
            t: { meaning: "Zeit" },
        },
    },
    "chem.kin.steady-state": {
        name: "Zwischenprodukt im stationären Zustand",
        description: "Konzentration eines reaktiven Zwischenprodukts.",
        conditions: "Quasistationäre Näherung für I",
        variables: {
            I: { meaning: "Zwischenproduktkonzentration" },
            k: { meaning: "Geschwindigkeitskonstante" },
            S: { meaning: "Substratkonzentration" },
        },
    },
    "chem.kin.michaelis-menten": {
        name: "Michaelis-Menten-Gleichung",
        description: "Geschwindigkeit einer enzymatischen Reaktion.",
        conditions: "Ein Substrat; schnelles Gleichgewicht",
        variables: {
            v: { meaning: "Reaktionsgeschwindigkeit" },
            V: { meaning: "Maximalgeschwindigkeit" },
            S: { meaning: "Substratkonzentration" },
            K: { meaning: "Michaelis-Konstante" },
        },
    },
    "chem.kin.lineweaver-burk": {
        name: "Lineweaver-Burk-Diagramm",
        description: "Reziproke Form der Michaelis-Menten-Gleichung.",
        conditions: "Enzymkinetik mit einem Substrat",
        variables: {
            v: { meaning: "Reaktionsgeschwindigkeit" },
            K: { meaning: "Michaelis-Konstante" },
            V: { meaning: "Maximalgeschwindigkeit" },
            S: { meaning: "Substratkonzentration" },
        },
    },
    "chem.kin.relaxation-time": {
        name: "Relaxationszeit",
        description: "Relaxation eines schnellen Gleichgewichts.",
        conditions: "Kleine Störung des Gleichgewichts",
        variables: {
            τ: { meaning: "Relaxationszeit" },
            k: { meaning: "Geschwindigkeitskonstante der Hin- oder Rückreaktion" },
        },
    },
    "chem.kin.eyring": {
        name: "Eyring-Gleichung",
        description: "Geschwindigkeitskonstante nach der Theorie des Übergangszustands.",
        conditions: "Theorie des Übergangszustands; Transmissionskoeffizient 1",
        variables: {
            k: { meaning: "Geschwindigkeitskonstante" },
            T: { meaning: "Temperatur" },
            h: { meaning: "Planck-Konstante" },
            G: { meaning: "Gibbs-Aktivierungsenergie" },
            R: { meaning: "Gaskonstante" },
        },
    },
    "chem.kin.eyring-hs": {
        name: "Eyring-Aktivierungsparameter",
        description: "Geschwindigkeitskonstante aus Aktivierungsenthalpie und -entropie.",
        conditions: "Theorie des Übergangszustands",
        variables: {
            k: { meaning: "Geschwindigkeitskonstante" },
            T: { meaning: "Temperatur" },
            h: { meaning: "Planck-Konstante" },
            S: { meaning: "Aktivierungsentropie" },
            R: { meaning: "Gaskonstante" },
            H: { meaning: "Aktivierungsenthalpie" },
        },
    },
    "chem.kin.smoluchowski": {
        name: "Diffusionskontrollierte Geschwindigkeitskonstante",
        description: "Durch Diffusion gesetzte Obergrenze.",
        conditions: "Schnelle Reaktion; kugelförmige Reaktanden",
        variables: {
            k: { meaning: "Diffusionskontrollierte Geschwindigkeitskonstante" },
            R: { meaning: "Reaktionsabstand" },
            D: { meaning: "Diffusionskoeffizient" },
            N: { meaning: "Avogadro-Konstante" },
        },
    },
    "chem.kin.stokes-einstein": {
        name: "Stokes-Einstein-Beziehung",
        description: "Diffusionskoeffizient eines kugelförmigen Teilchens.",
        conditions: "Verdünnte Suspension; Haftrandbedingung",
        variables: {
            D: { meaning: "Diffusionskoeffizient" },
            T: { meaning: "Temperatur" },
            η: { meaning: "Dynamische Viskosität" },
            r: { meaning: "Teilchenradius" },
        },
    },
    "chem.kin.conversion": {
        name: "Umsatzgrad",
        description: "Anteil des umgesetzten Edukts.",
        conditions: "Einziges Edukt",
        variables: {
            X: { meaning: "Umsatz" },
            A: { meaning: "Konzentration" },
        },
    },
    "chem.kin.mean-lifetime": {
        name: "Mittlere Lebensdauer (erste Ordnung)",
        description: "Mittlere Lebensdauer eines zerfallenden Teilchens.",
        conditions: "Zerfall erster Ordnung",
        variables: {
            τ: { meaning: "Mittlere Lebensdauer" },
            k: { meaning: "Geschwindigkeitskonstante" },
        },
    },
    "chem.kin.equilibrium-rate": {
        name: "Gleichgewicht aus Geschwindigkeitskonstanten",
        description: "Gleichgewichtskonstante aus Hin- und Rückreaktionsgeschwindigkeit.",
        conditions: "Elementare Hin- und Rückreaktionen",
        variables: {
            K: { meaning: "Gleichgewichtskonstante" },
            k: { meaning: "Geschwindigkeitskonstante der Hin- oder Rückreaktion" },
        },
    },
    "chem.kin.appearance": {
        name: "Bildungsgeschwindigkeit eines Produkts",
        description: "Bildungsgeschwindigkeit eines Produkts aus seiner Konzentrationsänderung.",
        conditions: "Geschlossenes Reaktionsvolumen",
        variables: {
            r: { meaning: "Bildungsgeschwindigkeit" },
            b: { meaning: "Stöchiometrischer Koeffizient" },
            B: { meaning: "Konzentration des Produkts" },
            t: { meaning: "Zeit" },
        },
    },
    "chem.eq.conjugate": {
        name: "Beziehung zwischen korrespondierender Säure und Base",
        description: "Säure- und korrespondierende Basekonstante sind miteinander verknüpft.",
        conditions: "Wässrige Lösung; korrespondierendes Paar",
        variables: {
            K: { meaning: "Gleichgewichtskonstante" },
        },
    },
    "chem.eq.pka": {
        name: "pKa",
        description: "Negativer Logarithmus der Säurekonstante.",
        conditions: "Verdünnte wässrige Lösung",
        variables: {
            K: { meaning: "Säurekonstante" },
        },
    },
    "chem.eq.ph-poh": {
        name: "pH und pOH",
        description: "Summe von pH und pOH gleich pKw.",
        conditions: "Wässrige Lösung bei beliebiger Temperatur",
        variables: {
            pH: { meaning: "pH-Wert" },
            pOH: { meaning: "pOH-Wert" },
            K: { meaning: "Ionenprodukt des Wassers" },
        },
    },
    "chem.eq.weak-acid-ph": {
        name: "pH-Wert einer schwachen Säure",
        description: "Näherungsweiser pH-Wert einer einprotonigen schwachen Säure.",
        conditions: "Ka viel kleiner als c; Wasserautoionisation vernachlässigt",
        variables: {
            pH: { meaning: "pH-Wert" },
            K: { meaning: "Säurekonstante" },
            c: { meaning: "Analytische Konzentration" },
        },
    },
    "chem.eq.weak-base-poh": {
        name: "pOH-Wert einer schwachen Base",
        description: "Näherungsweiser pOH-Wert einer schwachen Base.",
        conditions: "Kb viel kleiner als c",
        variables: {
            pOH: { meaning: "pOH-Wert" },
            K: { meaning: "Basenkonstante" },
            c: { meaning: "Analytische Konzentration" },
        },
    },
    "chem.eq.ostwald-dilution": {
        name: "Ostwaldsches Verdünnungsgesetz",
        description: "Säurekonstante aus dem Dissoziationsgrad.",
        conditions: "Schwacher Elektrolyt",
        variables: {
            K: { meaning: "Säurekonstante" },
            α: { meaning: "Dissoziationsgrad" },
            c: { meaning: "Analytische Konzentration" },
        },
    },
    "chem.eq.degree-dissociation": {
        name: "Dissoziationsgrad",
        description: "Dissoziationsanteil einer schwachen Säure.",
        conditions: "Schwache Säure; kleines α",
        variables: {
            α: { meaning: "Dissoziationsgrad" },
            K: { meaning: "Säurekonstante" },
            c: { meaning: "Analytische Konzentration" },
        },
    },
    "chem.eq.percent-ionization": {
        name: "Prozentuale Ionisierung",
        description: "Ionisierter Anteil in Prozent.",
        conditions: "Einprotonige Säure",
        variables: {
            α: { meaning: "Prozentuale Ionisierung" },
            H: { meaning: "Wasserstoffionenkonzentration" },
            c: { meaning: "Anfangskonzentration" },
        },
    },
    "chem.eq.amphiprotic": {
        name: "pH-Wert einer amphiprotischen Spezies",
        description: "pHi eines amphiprotischen Salzes.",
        conditions: "Konzentrationen groß gegenüber Ka",
        variables: {
            pH: { meaning: "pH-Wert" },
            K: { meaning: "Stufenweise Säurekonstanten" },
        },
    },
    "chem.eq.salt-weak-acid": {
        name: "pH-Wert eines Salzes einer schwachen Säure",
        description: "Hydrolyse der korrespondierenden Base.",
        conditions: "Wässrige Lösung bei 25 °C",
        variables: {
            pH: { meaning: "pH-Wert" },
            K: { meaning: "Säurekonstante der korrespondierenden Säure" },
            c: { meaning: "Salzkonzentration" },
        },
    },
    "chem.eq.hydrolysis": {
        name: "Hydrolysegrad",
        description: "Hydrolyseanteil eines Salzes.",
        conditions: "Salz aus schwacher Säure und starker Base",
        variables: {
            h: { meaning: "Hydrolysegrad" },
            K: { meaning: "Gleichgewichtskonstante" },
            c: { meaning: "Salzkonzentration" },
        },
    },
    "chem.eq.molar-solubility": {
        name: "Molare Löslichkeit eines AB2-Salzes",
        description: "Löslichkeit aus dem Löslichkeitsprodukt.",
        conditions: "Gesättigte Lösung von AB₂",
        variables: {
            s: { meaning: "Molare Löslichkeit" },
            K: { meaning: "Löslichkeitsprodukt" },
        },
    },
    "chem.eq.ionic-strength": {
        name: "Ionenstärke",
        description: "Maß für das elektrische Feld in einer Lösung.",
        conditions: "Elektrolytlösung",
        variables: {
            I: { meaning: "Ionenstärke" },
            c: { meaning: "Konzentration" },
            z: { meaning: "Ladungszahl" },
            i: { meaning: "Ionenindex" },
        },
    },
    "chem.eq.debye-huckel": {
        name: "Grenzgesetz von Debye-Hückel",
        description: "Mittlerer Aktivitätskoeffizient bei niedriger Konzentration.",
        conditions: "Sehr verdünnter Elektrolyt; 25 °C",
        variables: {
            γ: { meaning: "Mittlerer Aktivitätskoeffizient" },
            A: { meaning: "Debye-Hückel-Konstante" },
            z: { meaning: "Ladungszahl" },
            I: { meaning: "Ionenstärke" },
        },
    },
    "chem.eq.activity": {
        name: "Aktivität",
        description: "Effektive Konzentration einer Spezies.",
        conditions: "Reale Lösung",
        variables: {
            a: { meaning: "Aktivität" },
            γ: { meaning: "Aktivitätskoeffizient" },
            c: { meaning: "Konzentration" },
        },
    },
    "chem.eq.mean-activity": {
        name: "Mittlere Ionenaktivität",
        description: "Mittlere Aktivität eines Elektrolyten.",
        conditions: "Starker Elektrolyt",
        variables: {
            a: { meaning: "Mittlere Aktivität" },
            γ: { meaning: "Mittlerer Aktivitätskoeffizient" },
            m: { meaning: "Mittlere Molalität" },
        },
    },
    "chem.eq.kp-expression": {
        name: "Kp aus Partialdrücken",
        description: "Gleichgewichtskonstante in Druckform.",
        conditions: "Für aA + bB ⇌ cC + dD im Gleichgewicht",
        variables: {
            K: { meaning: "Gleichgewichtskonstante" },
            P: { meaning: "Partialdruck" },
            A: { meaning: "Edukt A" },
            B: { meaning: "Edukt B" },
            C: { meaning: "Produkt C" },
            D: { meaning: "Produkt D" },
            a: { meaning: "Stöchiometrischer Koeffizient" },
            b: { meaning: "Stöchiometrischer Koeffizient" },
            c: { meaning: "Stöchiometrischer Koeffizient" },
            d: { meaning: "Stöchiometrischer Koeffizient" },
        },
    },
    "chem.eq.buffer-capacity": {
        name: "Pufferkapazität",
        description: "Widerstand eines Puffers gegen pH-Änderungen.",
        conditions: "Pufferbereich",
        variables: {
            β: { meaning: "Pufferkapazität" },
            n: { meaning: "Zugesetzte Menge an starker Säure oder Base" },
            pH: { meaning: "pH-Wert" },
        },
    },
    "chem.electro.cell-potential": {
        name: "Standardzellpotential",
        description: "Zellspannung aus Standardelektrodenpotentialen.",
        conditions: "Standardbedingungen; galvanische Zelle",
        variables: {
            E: { meaning: "Standardelektrodenpotential" },
        },
    },
    "chem.electro.emf-k": {
        name: "Standard-EMK und Gleichgewichtskonstante",
        description: "Verknüpft das Zellpotential mit der Gleichgewichtskonstante.",
        conditions: "Reversible Zelle im Gleichgewicht",
        variables: {
            E: { meaning: "Standardzellpotential" },
            R: { meaning: "Gaskonstante" },
            T: { meaning: "Temperatur" },
            n: { meaning: "Übertragene Elektronen" },
            F: { meaning: "Faraday-Konstante" },
            K: { meaning: "Gleichgewichtskonstante" },
        },
    },
    "chem.electro.nernst-25": {
        name: "Nernst-Gleichung bei 25 °C",
        description: "Praktische Form der Nernst-Gleichung.",
        conditions: "25 °C; reversible Zelle",
        variables: {
            E: { meaning: "Zellpotential" },
            n: { meaning: "Übertragene Elektronen" },
            Q: { meaning: "Reaktionsquotient" },
        },
    },
    "chem.electro.charge-current": {
        name: "Ladung aus Stromstärke",
        description: "Bei konstanter Stromstärke übertragene Ladung.",
        conditions: "Konstante Stromstärke",
        variables: {
            Q: { meaning: "Ladung" },
            I: { meaning: "Stromstärke" },
            t: { meaning: "Zeit" },
        },
    },
    "chem.electro.charge-moles": {
        name: "Ladung und Elektronen",
        description: "Pro Mol Elektronen übertragene Ladung.",
        conditions: "Quantitative Elektrolyse",
        variables: {
            Q: { meaning: "Ladung" },
            n: { meaning: "Stoffmenge an Elektronen" },
            F: { meaning: "Faraday-Konstante" },
        },
    },
    "chem.electro.electrolysis-time": {
        name: "Elektrolysedauer",
        description: "Zeit, um bei konstanter Stromstärke eine gegebene Ladung zu übertragen.",
        conditions: "Konstante Stromstärke; 100 % Stromausbeute",
        variables: {
            t: { meaning: "Zeit" },
            n: { meaning: "Stoffmenge an Elektronen" },
            F: { meaning: "Faraday-Konstante" },
            I: { meaning: "Stromstärke" },
        },
    },
    "chem.electro.electric-work": {
        name: "Elektrische Arbeit",
        description: "Von einer elektrochemischen Zelle verrichtete Arbeit.",
        conditions: "Reversible Zelle",
        variables: {
            W: { meaning: "Elektrische Arbeit" },
            n: { meaning: "Übertragene Elektronen" },
            F: { meaning: "Faraday-Konstante" },
            E: { meaning: "Zellpotential" },
        },
    },
    "chem.electro.ionic-conductivity": {
        name: "Leitfähigkeit aus Ionenbeweglichkeiten",
        description: "Summierte Beiträge aller Ionen.",
        conditions: "Verdünnter Elektrolyt; vollständige Dissoziation",
        variables: {
            κ: { meaning: "Leitfähigkeit" },
            z: { meaning: "Ladungszahl" },
            u: { meaning: "Ionenbeweglichkeit" },
            F: { meaning: "Faraday-Konstante" },
            c: { meaning: "Konzentration" },
            i: { meaning: "Ionenindex" },
        },
    },
    "chem.electro.conductivity": {
        name: "Leitfähigkeit",
        description: "Auf die Zellgeometrie normierter Leitwert.",
        conditions: "Homogenes Feld; vollständig dissoziierter Elektrolyt",
        variables: {
            κ: { meaning: "Leitfähigkeit" },
            G: { meaning: "Leitwert" },
            l: { meaning: "Abstand zwischen den Elektroden" },
            A: { meaning: "Elektrodenfläche" },
        },
    },
    "chem.electro.molar-conductivity": {
        name: "Molare Leitfähigkeit",
        description: "Leitfähigkeit pro Konzentrationseinheit.",
        conditions: "Elektrolytlösung",
        variables: {
            Λ: { meaning: "Molare Leitfähigkeit" },
            κ: { meaning: "Leitfähigkeit" },
            c: { meaning: "Konzentration" },
        },
    },
    "chem.electro.degree-dissociation-conductivity": {
        name: "Dissoziationsgrad aus der Leitfähigkeit",
        description: "Dissoziationsanteil eines schwachen Elektrolyten.",
        conditions: "Schwacher Elektrolyt; Grenzleitfähigkeit bekannt",
        variables: {
            α: { meaning: "Dissoziationsgrad" },
            Λ: { meaning: "Molare Leitfähigkeit" },
        },
    },
    "chem.electro.kohlrausch": {
        name: "Kohlrauschsches Gesetz",
        description: "Grenzleitfähigkeit aus Ionenwerten.",
        conditions: "Unendliche Verdünnung",
        variables: {
            Λ: { meaning: "Grenzleitfähigkeit" },
            ν: { meaning: "Anzahl der Ionen pro Formeleinheit" },
            λ: { meaning: "Grenz-Ionenleitfähigkeit" },
        },
    },
    "chem.electro.transport-number": {
        name: "Überführungszahl",
        description: "Anteil des vom Kation getragenen Stroms.",
        conditions: "Binärer Elektrolyt",
        variables: {
            t: { meaning: "Überführungszahl" },
            λ: { meaning: "Ionenleitfähigkeit" },
        },
    },
    "chem.electro.ionic-mobility": {
        name: "Ionenbeweglichkeit",
        description: "Driftgeschwindigkeit pro Einheit der elektrischen Feldstärke.",
        conditions: "Linearer Bereich; verdünnte Lösung",
        variables: {
            u: { meaning: "Ionenbeweglichkeit" },
            v: { meaning: "Driftgeschwindigkeit" },
            E: { meaning: "Elektrische Feldstärke" },
        },
    },
    "chem.electro.power": {
        name: "Elektrische Leistung",
        description: "Von einer Zelle abgegebene Leistung.",
        conditions: "Konstante Stromstärke und Spannung",
        variables: {
            P: { meaning: "Leistung" },
            I: { meaning: "Stromstärke" },
            E: { meaning: "Zellpotential" },
        },
    },
    "chem.electro.equivalent": {
        name: "Elektrochemisches Äquivalent",
        description: "Abgeschiedene Masse pro Ladungseinheit.",
        conditions: "Quantitative Elektrolyse",
        variables: {
            k: { meaning: "Elektrochemisches Äquivalent" },
            M: { meaning: "Molare Masse" },
            n: { meaning: "Elektronen pro Ion" },
            F: { meaning: "Faraday-Konstante" },
        },
    },
    "chem.electro.faraday-efficiency": {
        name: "Faraday-Ausbeute",
        description: "Anteil der Ladung, der das gewünschte Produkt erzeugt.",
        conditions: "Konkurrierende Elektrodenreaktionen möglich",
        variables: {
            η: { meaning: "Faraday-Ausbeute" },
            m: { meaning: "Masse" },
        },
    },
    "chem.quant.planck-einstein": {
        name: "Planck-Einstein-Beziehung",
        description: "Photonenenergie aus der Frequenz.",
        conditions: "Einzelnes Photon",
        variables: {
            E: { meaning: "Energie" },
            h: { meaning: "Planck-Konstante" },
            ν: { meaning: "Frequenz" },
        },
    },
    "chem.spec.molar-refraction": {
        name: "Molare Refraktion",
        description: "Molare Refraktion nach Lorentz-Lorenz.",
        conditions: "Isotropes Medium; Natrium-D-Linie",
        variables: {
            R: { meaning: "Molare Refraktion" },
            n: { meaning: "Brechungsindex" },
            M: { meaning: "Molare Masse" },
            ρ: { meaning: "Dichte" },
        },
    },
    "chem.quant.hellmann-feynman": {
        name: "Hellmann-Feynman-Theorem",
        description: "Ableitung der Energie nach einem Parameter.",
        conditions: "Exakte normierte Eigenfunktion",
        variables: {
            E: { meaning: "Energie" },
            λ: { meaning: "Störparameter" },
            ψ: { meaning: "Wellenfunktion" },
            H: { meaning: "Hamiltonoperator" },
        },
    },
    "chem.quant.heisenberg": {
        name: "Heisenbergsche Unschärferelation",
        description: "Untere Schranke für die Streuung von Ort und Impuls.",
        conditions: "Beliebiger Quantenzustand",
        variables: {
            x: { meaning: "Position" },
            p: { meaning: "Impuls" },
        },
    },
    "chem.quant.hydrogen-degeneracy": {
        name: "Entartung der Wasserstoffniveaus",
        description: "Anzahl der Orbitale in der Schale n einschließlich Spin.",
        conditions: "Wasserstoffähnliches Atom; kein äußeres Feld",
        variables: {
            g: { meaning: "Entartung" },
            n: { meaning: "Hauptquantenzahl" },
        },
    },
    "chem.quant.harmonic-oscillator": {
        name: "Harmonischer Oszillator",
        description: "Schwingungsenergieniveaus.",
        conditions: "Parabelförmiges Potential",
        variables: {
            E: { meaning: "Energie" },
            n: { meaning: "Schwingungsquantenzahl" },
            ω: { meaning: "Kreisfrequenz" },
        },
    },
    "chem.quant.rydberg": {
        name: "Rydberg-Formel",
        description: "Emissionswellenlängen des Wasserstoffs.",
        conditions: "Wasserstoffähnliches Atom; n₂ > n₁",
        variables: {
            λ: { meaning: "Wellenlänge" },
            R: { meaning: "Rydberg-Konstante" },
            n: { meaning: "Hauptquantenzahl" },
        },
    },
    "chem.quant.bohr-radius": {
        name: "Bohr-Radius",
        description: "Wahrscheinlichster Elektronenradius im Wasserstoff.",
        conditions: "Wasserstoffatom; nichtrelativistisch",
        variables: {
            a: { meaning: "Bohr-Radius" },
            ε: { meaning: "Vakuumpermittivität" },
            m: { meaning: "Elektronenmasse" },
            e: { meaning: "Elementarladung" },
        },
    },
    "chem.quant.rotational-levels": {
        name: "Niveaus des starren Rotators",
        description: "Rotationsenergieniveaus eines zweiatomigen Moleküls.",
        conditions: "Starrer Rotator",
        variables: {
            E: { meaning: "Energie" },
            I: { meaning: "Trägheitsmoment" },
            J: { meaning: "Rotationsquantenzahl" },
        },
    },
    "chem.quant.angular-momentum": {
        name: "Bahndrehimpuls",
        description: "Quadrat des Betrags des Bahndrehimpulses.",
        conditions: "Zentralpotential",
        variables: {
            L: { meaning: "Drehimpuls" },
            l: { meaning: "Drehimpulsquantenzahl" },
        },
    },
    "chem.quant.angular-z": {
        name: "z-Komponente des Drehimpulses",
        description: "Projektion des Drehimpulses auf z.",
        conditions: "Zentralpotential; quantisierte Projektion",
        variables: {
            L: { meaning: "Drehimpuls" },
            m: { meaning: "Magnetquantenzahl" },
        },
    },
    "chem.quant.kinetic-operator": {
        name: "Operator der kinetischen Energie",
        description: "Quantenoperator der kinetischen Energie.",
        conditions: "Ortsdarstellung",
        variables: {
            T: { meaning: "Operator der kinetischen Energie" },
            m: { meaning: "Teilchenmasse" },
        },
    },
    "chem.quant.ehrenfest": {
        name: "Ehrenfest-Theorem",
        description: "Zeitliche Entwicklung eines Erwartungswerts.",
        conditions: "Observable ohne explizite Zeitabhängigkeit",
        variables: {
            A: { meaning: "Observable" },
            t: { meaning: "Zeit" },
            H: { meaning: "Hamiltonoperator" },
        },
    },
    "chem.quant.expectation": {
        name: "Erwartungswert",
        description: "Mittelwert bei der Messung der Observablen A.",
        conditions: "Normierter Zustand",
        variables: {
            A: { meaning: "Observable" },
            ψ: { meaning: "Normierte Wellenfunktion" },
        },
    },
    "chem.quant.normalization": {
        name: "Normierung der Wellenfunktion",
        description: "Gesamtwahrscheinlichkeit gleich eins.",
        conditions: "Gebundener Zustand",
        variables: {
            ψ: { meaning: "Wellenfunktion" },
            τ: { meaning: "Volumenelement" },
        },
    },
    "chem.quant.lcao": {
        name: "LCAO-Molekülorbital",
        description: "Molekülorbital aus Atomorbitalen.",
        conditions: "Zwei Basisfunktionen",
        variables: {
            ψ: { meaning: "Molekülorbital" },
            c: { meaning: "Koeffizient" },
            φ: { meaning: "Atomorbital" },
        },
    },
    "chem.quant.variational": {
        name: "Variationsprinzip",
        description: "Die Testenergie ist eine obere Schranke für den Grundzustand.",
        conditions: "Beliebige normierte Testwellenfunktion",
        variables: {
            E: { meaning: "Energie" },
        },
    },
    "chem.quant.slater-determinant": {
        name: "Slater-Determinante",
        description: "Antisymmetrische Mehrelektronenwellenfunktion.",
        conditions: "Fermionen; orthonormale Spinorbitale",
        variables: {
            Ψ: { meaning: "Mehrelektronenwellenfunktion" },
            N: { meaning: "Anzahl der Elektronen" },
            χ: { meaning: "Spinorbital" },
            x: { meaning: "Elektronenkoordinaten" },
        },
    },
    "chem.quant.tunneling": {
        name: "Tunnelwahrscheinlichkeit",
        description: "Transmission durch eine rechteckige Barriere.",
        conditions: "WKB-Näherung; dicke Barriere",
        variables: {
            T: { meaning: "Transmissionswahrscheinlichkeit" },
            κ: { meaning: "Zerfallskonstante in der Barriere" },
            L: { meaning: "Barrierenbreite" },
        },
    },
    "chem.quant.photoelectric": {
        name: "Photoelektrischer Effekt",
        description: "Kinetische Energie eines ausgelösten Elektrons.",
        conditions: "Einzelnes Photon; Metalloberfläche",
        variables: {
            E: { meaning: "Maximale kinetische Energie" },
            h: { meaning: "Planck-Konstante" },
            ν: { meaning: "Photonenfrequenz" },
            Φ: { meaning: "Austrittsarbeit" },
        },
    },
    "chem.quant.einstein-a-coefficient": {
        name: "Einstein-Koeffizient A",
        description: "Spontane Emission aus dem Koeffizienten der stimulierten Emission.",
        conditions: "Isotropes Strahlungsfeld",
        variables: {
            A: { meaning: "Koeffizient der spontanen Emission" },
            h: { meaning: "Planck-Konstante" },
            ν: { meaning: "Übergangsfrequenz" },
            c: { meaning: "Lichtgeschwindigkeit" },
            B: { meaning: "Koeffizient der stimulierten Emission" },
        },
    },
    "chem.spec.beer-lambert": {
        name: "Beer-Lambert-Gesetz",
        description: "Extinktion proportional zu Konzentration und Schichtdicke.",
        conditions: "Verdünnte Lösung; monochromatisches Licht",
        variables: {
            A: { meaning: "Extinktion" },
            ε: { meaning: "Molarer Absorptionskoeffizient" },
            c: { meaning: "Konzentration" },
            l: { meaning: "Schichtdicke" },
        },
    },
    "chem.spec.transmittance": {
        name: "Transmissionsgrad",
        description: "Anteil des durchgelassenen Lichts.",
        conditions: "Beer-Lambert-Bereich",
        variables: {
            T: { meaning: "Transmissionsgrad" },
            A: { meaning: "Extinktion" },
        },
    },
    "chem.spec.absorbance": {
        name: "Extinktion aus der Intensität",
        description: "Extinktion aus einfallender und durchgelassener Intensität.",
        conditions: "Vernachlässigbare Streuung",
        variables: {
            A: { meaning: "Extinktion" },
            I: { meaning: "Durchgelassene Intensität" },
            I_0: { meaning: "Einfallende Intensität" },
        },
    },
    "chem.spec.wavenumber": {
        name: "Wellenzahl",
        description: "Kehrwert der Wellenlänge.",
        conditions: "Beliebige Strahlung",
        variables: {
            ν: { meaning: "Wellenzahl" },
            λ: { meaning: "Wellenlänge" },
        },
    },
    "chem.spec.frequency-wavelength": {
        name: "Frequenz und Wellenlänge",
        description: "Frequenz elektromagnetischer Strahlung.",
        conditions: "Vakuum oder Luft",
        variables: {
            ν: { meaning: "Frequenz" },
            c: { meaning: "Lichtgeschwindigkeit" },
            λ: { meaning: "Wellenlänge" },
        },
    },
    "chem.spec.energy-wavenumber": {
        name: "Energie aus der Wellenzahl",
        description: "Photonenenergie ausgedrückt durch die Wellenzahl.",
        conditions: "Einzelnes Photon",
        variables: {
            E: { meaning: "Energie" },
            h: { meaning: "Planck-Konstante" },
            c: { meaning: "Lichtgeschwindigkeit" },
            ν: { meaning: "Wellenzahl" },
        },
    },
    "chem.spec.rotational-constant": {
        name: "Rotationskonstante",
        description: "Rotationskonstante eines zweiatomigen Moleküls.",
        conditions: "Starrer Rotator",
        variables: {
            B: { meaning: "Rotationskonstante" },
            h: { meaning: "Planck-Konstante" },
            I: { meaning: "Trägheitsmoment" },
            c: { meaning: "Lichtgeschwindigkeit" },
        },
    },
    "chem.spec.rotational-spacing": {
        name: "Abstand der Rotationslinien",
        description: "Abstand der Mikrowellen-Rotationslinien.",
        conditions: "Starrer Rotator; Mikrowellenbereich",
        variables: {
            ν: { meaning: "Wellenzahl" },
            B: { meaning: "Rotationskonstante" },
        },
    },
    "chem.spec.vibrational-frequency": {
        name: "Schwingungsfrequenz",
        description: "Grundschwingung eines zweiatomigen Moleküls.",
        conditions: "Harmonischer Oszillator",
        variables: {
            ν: { meaning: "Schwingungswellenzahl" },
            c: { meaning: "Lichtgeschwindigkeit" },
            k: { meaning: "Kraftkonstante" },
            μ: { meaning: "Reduzierte Masse" },
        },
    },
    "chem.quant.translational-partition": {
        name: "Translatorische Zustandssumme",
        description: "Translatorische Zustände eines Teilchens im Volumen V.",
        conditions: "Ideales Gas; Hochtemperaturgrenzfall",
        variables: {
            q: { meaning: "Zustandssumme" },
            m: { meaning: "Teilchenmasse" },
            k: { meaning: "Boltzmann-Konstante" },
            T: { meaning: "Temperatur" },
            h: { meaning: "Planck-Konstante" },
            V: { meaning: "Volumen" },
        },
    },
    "chem.spec.nmr-shift": {
        name: "NMR-chemische Verschiebung",
        description: "Chemische Verschiebung in Millionstel.",
        conditions: "Referenzverbindung wie TMS",
        variables: {
            δ: { meaning: "Chemische Verschiebung" },
            ν: { meaning: "Resonanzfrequenz" },
        },
    },
    "chem.spec.larmor": {
        name: "Larmor-Frequenz",
        description: "Präzessionsfrequenz in einem Magnetfeld.",
        conditions: "Isolierter Kern",
        variables: {
            ν: { meaning: "Larmor-Frequenz" },
            γ: { meaning: "Gyromagnetisches Verhältnis" },
            B: { meaning: "Magnetische Flussdichte" },
        },
    },
    "chem.spec.nmr-energy": {
        name: "NMR-Übergangsenergie",
        description: "Energieaufspaltung zwischen Kernspin-Zuständen.",
        conditions: "Kern mit Spin ½",
        variables: {
            E: { meaning: "Energie" },
            γ: { meaning: "Gyromagnetisches Verhältnis" },
            B: { meaning: "Magnetische Flussdichte" },
        },
    },
    "chem.spec.raman-shift": {
        name: "Raman-Verschiebung",
        description: "Wellenzahldifferenz bei der Raman-Streuung.",
        conditions: "Stokes- oder Anti-Stokes-Linien",
        variables: {
            ν: { meaning: "Wellenzahl" },
        },
    },
    "chem.spec.resolving-power": {
        name: "Auflösungsvermögen",
        description: "Fähigkeit, benachbarte Massen zu trennen.",
        conditions: "Massenspektrometrie",
        variables: {
            R: { meaning: "Auflösungsvermögen" },
            m: { meaning: "Masse-zu-Ladung-Verhältnis" },
        },
    },
    "chem.spec.quantum-yield": {
        name: "Fluoreszenzquantenausbeute",
        description: "Emittierte Photonen pro absorbiertem Photon.",
        conditions: "Stationäre Anregung; kein Quenching",
        variables: {
            Φ: { meaning: "Quantenausbeute" },
            k: { meaning: "Geschwindigkeitskonstante" },
        },
    },
    "chem.spec.stern-volmer": {
        name: "Stern-Volmer-Gleichung",
        description: "Fluoreszenzlöschung durch einen Quencher.",
        conditions: "Dynamisches Quenching; einzelner Fluorophor",
        variables: {
            I: { meaning: "Fluoreszenzintensität" },
            K: { meaning: "Stern-Volmer-Konstante" },
            Q: { meaning: "Quencherkonzentration" },
        },
    },
    "chem.spec.anharmonic-oscillator": {
        name: "Anharmonischer Oszillator",
        description: "Schwingungsniveaus vom Morse-Typ.",
        conditions: "Zweiatomiges Molekül; Morse-Potential",
        variables: {
            E: { meaning: "Energie" },
            ω: { meaning: "Kreisfrequenz" },
            v: { meaning: "Schwingungsquantenzahl" },
            x: { meaning: "Anharmonizitätskonstante" },
        },
    },
    "chem.org.alkane-combustion": {
        name: "Vollständige Verbrennung eines Alkans",
        description: "Ausgeglichene Verbrennung eines gesättigten Kohlenwasserstoffs.",
        conditions: "Vollständige Verbrennung; Sauerstoffüberschuss",
        variables: {
            n: { meaning: "Anzahl der Kohlenstoffatome" },
        },
    },
    "chem.org.combustion-general": {
        name: "Verbrennung eines Kohlenwasserstoffs",
        description: "Allgemeine ausgeglichene Verbrennungsgleichung.",
        conditions: "Vollständige Verbrennung",
        variables: {
            x: { meaning: "Anzahl der Kohlenstoffatome" },
            y: { meaning: "Anzahl der Wasserstoffatome" },
        },
    },
    "chem.org.alcohol-combustion": {
        name: "Verbrennung eines primären Alkohols",
        description: "Ausgeglichene Verbrennung eines gesättigten Alkohols.",
        conditions: "Vollständige Verbrennung",
        variables: {
            n: { meaning: "Anzahl der Kohlenstoffatome" },
        },
    },
    "chem.org.esterification": {
        name: "Fischer-Veresterung",
        description: "Säurekatalysierte Esterbildung.",
        conditions: "Säurekatalysator; Gleichgewichtsreaktion",
        variables: {
            R: { meaning: "Alkyl- oder Acylgruppe" },
        },
    },
    "chem.org.saponification": {
        name: "Verseifung",
        description: "Basische Hydrolyse eines Esters.",
        conditions: "Wässrige Base; irreversibel",
        variables: {
            R: { meaning: "Alkyl- oder Acylgruppe" },
        },
    },
    "chem.org.hydrogenation": {
        name: "Hydrierung eines Alkens",
        description: "Anlagerung von Wasserstoff an eine Doppelbindung.",
        conditions: "Metallkatalysator; syn-Addition",
        variables: {
            n: { meaning: "Anzahl der Kohlenstoffatome" },
        },
    },
    "chem.org.halogenation": {
        name: "Radikalische Halogenierung eines Alkans",
        description: "Substitution von Wasserstoff durch ein Halogen.",
        conditions: "Ultraviolettes Licht; Radikalkette",
        variables: {
            R: { meaning: "Alkylgruppe" },
            X: { meaning: "Halogenatom" },
        },
    },
    "chem.org.alcohol-oxidation": {
        name: "Oxidation eines primären Alkohols",
        description: "Bildung eines Aldehyds.",
        conditions: "Mildes Oxidationsmittel; Aldehyd isoliert",
        variables: {
            R: { meaning: "Alkylgruppe" },
        },
    },
    "chem.org.aldehyde-oxidation": {
        name: "Oxidation eines Aldehyds",
        description: "Bildung einer Carbonsäure.",
        conditions: "Starkes Oxidationsmittel; wässrige Säure",
        variables: {
            R: { meaning: "Alkylgruppe" },
        },
    },
    "chem.org.nitration": {
        name: "Nitrierung eines Arens",
        description: "Elektrophile aromatische Substitution.",
        conditions: "Nitriersäure; Nitroniumion als Elektrophil",
        variables: {
            Ar: { meaning: "Arylgruppe" },
        },
    },
    "chem.org.friedel-crafts": {
        name: "Friedel-Crafts-Alkylierung",
        description: "Alkylierung eines aromatischen Rings.",
        conditions: "Lewis-Säure-Katalysator; Carbokation-Zwischenstufe",
        variables: {
            Ar: { meaning: "Arylgruppe" },
            R: { meaning: "Alkylgruppe" },
        },
    },
    "chem.org.grignard": {
        name: "Grignard-Addition an einen Aldehyd",
        description: "Bildung einer Kohlenstoff-Kohlenstoff-Bindung.",
        conditions: "Wasserfreier Ether; anschließende saure Aufarbeitung",
        variables: {
            R: { meaning: "Alkylgruppe" },
            X: { meaning: "Halogenatom" },
        },
    },
    "chem.org.hydrohalogenation": {
        name: "Hydrohalogenierung eines Alkens",
        description: "Anlagerung von Halogenwasserstoff.",
        conditions: "Markownikow-Regiochemie",
        variables: {
            n: { meaning: "Anzahl der Kohlenstoffatome" },
            X: { meaning: "Halogenatom" },
        },
    },
    "chem.org.dehydration": {
        name: "Dehydratisierung eines Alkohols",
        description: "Wasserabspaltung unter Bildung eines Alkens.",
        conditions: "Starke Säure; Wärme",
        variables: {
            n: { meaning: "Anzahl der Kohlenstoffatome" },
        },
    },
    "chem.org.neutralization": {
        name: "Neutralisation einer mehrprotonigen Säure",
        description: "Vollständige Säure-Base-Reaktion.",
        conditions: "Starke Base; vollständige Neutralisation",
        variables: {
            n: { meaning: "Anzahl saurer Protonen" },
            A: { meaning: "Säureanion" },
        },
    },
    "chem.org.amine-formation": {
        name: "Bildung eines Amins aus einem Halogenid",
        description: "Nukleophile Substitution durch Ammoniak.",
        conditions: "Ammoniaküberschuss; S_N2",
        variables: {
            R: { meaning: "Alkylgruppe" },
            X: { meaning: "Halogenatom" },
        },
    },
    "chem.org.nitrile-hydrolysis": {
        name: "Hydrolyse eines Nitrils",
        description: "Nitril zu Carbonsäure.",
        conditions: "Saure oder basische Hydrolyse; Wärme",
        variables: {
            R: { meaning: "Alkylgruppe" },
        },
    },
    "chem.org.polymerization": {
        name: "Additionspolymerisation von Ethen",
        description: "Bildung von Polyethylen.",
        conditions: "Radikalischer oder koordinativer Initiator",
        variables: {
            n: { meaning: "Polymerisationsgrad" },
        },
    },
    "chem.org.cracking": {
        name: "Thermisches Cracken",
        description: "Spaltung eines langen Alkans in kürzere.",
        conditions: "Hohe Temperatur; Radikalmechanismus",
        variables: {
            n: { meaning: "Kohlenstoffatome im Edukt" },
            m: { meaning: "Kohlenstoffatome im Alkanprodukt" },
        },
    },
    "chem.nuc.alpha-decay": {
        name: "Alphazerfall",
        description: "Aussendung eines Alphateilchens.",
        conditions: "Schweres Nuklid; Erhaltung von A und Z",
        variables: {
            A: { meaning: "Massenzahl" },
            Z: { meaning: "Ordnungszahl" },
            α: { meaning: "Alphateilchen" },
        },
    },
    "chem.nuc.beta-minus": {
        name: "Beta-Minus-Zerfall",
        description: "Ein Neutron wandelt sich in ein Proton um.",
        conditions: "Neutronenreiches Nuklid",
        variables: {
            A: { meaning: "Massenzahl" },
            Z: { meaning: "Ordnungszahl" },
            ν: { meaning: "Elektron-Antineutrino" },
        },
    },
    "chem.nuc.beta-plus": {
        name: "Beta-Plus-Zerfall",
        description: "Ein Proton wandelt sich in ein Neutron um.",
        conditions: "Protonenreiches Nuklid; erfordert Q > 1.022 MeV",
        variables: {
            A: { meaning: "Massenzahl" },
            Z: { meaning: "Ordnungszahl" },
            ν: { meaning: "Elektron-Neutrino" },
        },
    },
    "chem.nuc.gamma-decay": {
        name: "Gammazerfall",
        description: "Abregung eines angeregten Kerns.",
        conditions: "Angeregter Zustand; A und Z unverändert",
        variables: {
            A: { meaning: "Massenzahl" },
            Z: { meaning: "Ordnungszahl" },
            γ: { meaning: "Gammaphoton" },
        },
    },
    "chem.nuc.electron-capture": {
        name: "Elektroneneinfang",
        description: "Rumpfelektron vom Kern eingefangen.",
        conditions: "Konkurriert mit dem Beta-Plus-Zerfall",
        variables: {
            A: { meaning: "Massenzahl" },
            Z: { meaning: "Ordnungszahl" },
            ν: { meaning: "Elektron-Neutrino" },
        },
    },
    "chem.nuc.alpha-energy": {
        name: "Kinetische Energie des Alphateilchens",
        description: "Kinetische Energie des emittierten Alphateilchens.",
        conditions: "Zweikörperzerfall; Mutternuklid in Ruhe",
        variables: {
            E: { meaning: "Kinetische Energie des Alphateilchens" },
            Q: { meaning: "Q-Wert des Zerfalls" },
            A: { meaning: "Massenzahl des Mutternuklids" },
        },
    },
    "chem.nuc.radioactive-power": {
        name: "Radioaktive Leistung",
        description: "Von einer Quelle pro Zeiteinheit freigesetzte Energie.",
        conditions: "Aktivität und Zerfallsenergie konstant",
        variables: {
            P: { meaning: "Leistung" },
            A: { meaning: "Aktivität" },
            E: { meaning: "Energie pro Zerfall" },
        },
    },
    "chem.nuc.mass-defect": {
        name: "Massendefekt",
        description: "Massendifferenz zwischen Nukleonen und Kern.",
        conditions: "Isolierter Kern; Bindungsenergie vernachlässigt",
        variables: {
            m: { meaning: "Nukleonenmasse" },
            Z: { meaning: "Anzahl der Protonen" },
            N: { meaning: "Anzahl der Neutronen" },
            M: { meaning: "Kernmasse" },
        },
    },
    "chem.nuc.binding-energy": {
        name: "Kernbindungsenergie",
        description: "Bindungsenergie pro Nukleon aus dem Massendefekt.",
        conditions: "Kern in Ruhe",
        variables: {
            E: { meaning: "Bindungsenergie" },
            A: { meaning: "Massenzahl" },
            m: { meaning: "Massendefekt" },
            c: { meaning: "Lichtgeschwindigkeit" },
        },
    },
    "chem.nuc.q-value": {
        name: "Q-Wert einer Kernreaktion",
        description: "In einer Kernreaktion freigesetzte Energie.",
        conditions: "Ruhemassen; Q > 0 für exotherme Reaktionen",
        variables: {
            Q: { meaning: "Q-Wert" },
            m: { meaning: "Masse" },
            c: { meaning: "Lichtgeschwindigkeit" },
        },
    },
    "chem.nuc.pair-production-threshold": {
        name: "Paarbildungsschwelle",
        description: "Minimale Photonenenergie zur Erzeugung eines Elektron-Positron-Paars.",
        conditions: "Photon im Feld eines schweren Kerns; 1.022 MeV",
        variables: {
            E: { meaning: "Schwellenenergie" },
            m: { meaning: "Elektronenmasse" },
            c: { meaning: "Lichtgeschwindigkeit" },
        },
    },
    "chem.nuc.gamma-attenuation": {
        name: "Gammaschwächung",
        description: "Intensität von Gammastrahlung beim Durchgang durch Materie.",
        conditions: "Schmalbündelgeometrie",
        variables: {
            I: { meaning: "Durchgelassene Intensität" },
            μ: { meaning: "Linearer Schwächungskoeffizient" },
            x: { meaning: "Absorberdicke" },
        },
    },
    "chem.nuc.half-value-layer": {
        name: "Halbwertsschicht",
        description: "Dicke, die die Strahlungsintensität halbiert.",
        conditions: "Schmalbündelgeometrie",
        variables: {
            x: { meaning: "Halbwertsschichtdicke" },
            μ: { meaning: "Linearer Schwächungskoeffizient" },
        },
    },
    "chem.nuc.equivalent-dose": {
        name: "Äquivalentdosis",
        description: "Biologische Dosisgewichtung nach Strahlungsart.",
        conditions: "Strahlenschutz",
        variables: {
            H: { meaning: "Äquivalentdosis" },
            D: { meaning: "Energiedosis" },
            w: { meaning: "Strahlungswichtungsfaktor" },
            R: { meaning: "Strahlungsart" },
        },
    },
    "chem.nuc.fusion-dt": {
        name: "Deuterium-Tritium-Fusion",
        description: "Wichtigste Fusionsreaktion in Tokamaks.",
        conditions: "Q = 17.6 MeV; Plasmabedingungen erforderlich",
        variables: {
            E: { meaning: "Freigesetzte Energie" },
        },
    },
    "chem.nuc.effective-half-life": {
        name: "Effektive Halbwertszeit",
        description: "Kombiniert physikalischen Zerfall und biologische Ausscheidung.",
        conditions: "Elimination erster Ordnung",
        variables: {
            t: { meaning: "Halbwertszeit" },
        },
    },
    "chem.nuc.specific-activity": {
        name: "Spezifische Aktivität",
        description: "Aktivität pro Masseneinheit eines Radionuklids.",
        conditions: "Trägerfreies Radionuklid",
        variables: {
            a: { meaning: "Spezifische Aktivität" },
            λ: { meaning: "Zerfallskonstante" },
            N: { meaning: "Avogadro-Konstante" },
            M: { meaning: "Molare Masse" },
        },
    },
};

export default { locale, formulas };
