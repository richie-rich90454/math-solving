export default {
    "positiveNumber": "{name} muss eine positive Zahl sein.",
    "integer": "{name} muss eine ganze Zahl sein.",
    "safeInteger": "{name} muss eine sichere ganze Zahl sein (|n| <= 2^53 - 1).",

    "chemistry.dilution.threeValues": "Füllen Sie genau drei von C1, V1, C2 und V2 aus.",
    "chemistry.idealGas.threeValues":
        "Füllen Sie genau drei von Druck, Volumen, Stoffmenge und Temperatur aus.",
    "chemistry.pohNumber": "pOH muss eine Zahl sein.",
    "chemistry.phNumber": "pH muss eine Zahl sein.",
    "chemistry.empirical.noMasses": "Geben Sie mindestens eine Elementmasse ein.",
    "chemistry.empirical.unknownElement": "Unbekanntes Element „{symbol}“.",
    "chemistry.empirical.positiveMass": "Die Masse von {symbol} muss eine positive Zahl sein.",
    "chemistry.empirical.noRatio": "Diese Massen ergeben kein einfaches ganzzahliges Verhältnis.",

    "molarMass.empty": "Geben Sie eine chemische Formel ein.",
    "molarMass.invalidCount": "Ungültige Anzahl „{count}“ in {formula}.",
    "molarMass.unbalanced": "Unausgeglichene Klammern in {formula}.",
    "molarMass.unknownElement": "Unbekanntes Element „{symbol}“ in {formula}.",
    "molarMass.unexpected":
        "Unerwartetes „{char}“ in {formula}. Verwenden Sie Elementsymbole, Ziffern und Klammern.",
    "molarMass.noElements": "Keine Elemente in {formula} gefunden.",

    "equation.missingArrow": "Schreiben Sie eine Gleichung mit „->“ zwischen beiden Seiten.",
    "equation.emptySide": "Beide Seiten der Gleichung brauchen mindestens eine Spezies.",
    "equation.trivial":
        "Diese Gleichung kann nicht ausgeglichen werden: Sie hat nur die triviale Nulllösung.",
    "equation.multipleBalances":
        "Diese Gleichung hat mehr als einen Ausgleich; prüfen Sie, ob jede Spezies eine echte Verbindung ist.",
    "equation.unknownSpecies": "„{species}“ ist nicht Teil der Gleichung.",
    "equation.countElements":
        "Zählen Sie jedes Element auf beiden Seiten und lösen Sie nach ganzen Zahlen.",
    "equation.balancedStep": "Ausgeglichen: {equation}",

    "stoichiometry.bothAmounts": "Geben Sie entweder Stoffmenge oder Masse an, nicht beides.",
    "stoichiometry.positiveMoles": "Die Stoffmenge muss eine positive Zahl sein.",
    "stoichiometry.positiveMass": "Die Masse muss eine positive Zahl sein.",
    "stoichiometry.missingAmount": "Geben Sie entweder Stoffmenge oder Masse an.",
    "stoichiometry.given": "{species}: {moles} mol (Molmasse {molarMass} g/mol)",
    "stoichiometry.entry":
        "{species}: {moles} mol = {mass} g (Verhältnis {numerator}/{denominator})",

    "unit.zeroDenominator": "Ein rationaler Nenner darf nicht null sein.",
    "unit.badExpression": "Schreiben Sie einen Ausdruck wie „5 km + 300 m in miles“.",
    "unit.unknownUnit": "Unbekannte Einheit „{unit}“.",
    "unit.noQuantity": "Geben Sie mindestens eine Menge ein.",
    "unit.badNumber": "Die Zahl in „{term}“ konnte nicht gelesen werden.",
    "unit.mixedCategories":
        "{first} und {second} können nicht gemischt werden. Verwenden Sie Einheiten einer Kategorie.",

    "numberTheory.factorRange": "Die Primfaktorzerlegung benötigt n >= 2.",
    "numberTheory.modulusPositive": "Der Modul muss positiv sein.",
    "numberTheory.exponentNegative": "Der Exponent muss nicht negativ sein.",
    "numberTheory.modulusAboveOne": "Der Modul muss größer als 1 sein.",
    "numberTheory.noInverse": "{a} hat kein Inverses modulo {modulus} (ggT ist {gcd}).",
    "numberTheory.crtLists":
        "Reste und Moduln müssen nicht leere Listen gleicher Länge sein.",
    "numberTheory.crtModulus": "Jeder Modul muss größer als 1 sein.",
    "numberTheory.crtCoprime": "Die Moduln müssen paarweise teilerfremd sein.",
    "numberTheory.crtOverflow":
        "Die Lösung des chinesischen Restsatzes überschreitet den sicheren Ganzzahlbereich.",

    "matrix.addDimensions":
        "Matrizen unterschiedlicher Dimension können nicht addiert werden: {first} und {second}.",
    "matrix.multiplyDimensions":
        "{first} kann nicht mit {second} multipliziert werden: Die Spalten von a ({columns}) müssen den Zeilen von b ({rows}) entsprechen.",
    "matrix.singular": "Eine singuläre Matrix kann nicht invertiert werden (Determinante ist null).",
    "matrix.eigenSymmetric":
        "Eigenwerte einer {size}x{size}-Matrix werden über 3x3 hinaus nur für symmetrische Matrizen unterstützt.",
    "matrix.complexEigenvalues":
        "Die Matrix hat komplexe Eigenwerte, die nicht unterstützt werden.",
    "matrix.notEmpty": "Matrix {name} muss ein nicht leeres Array von Zeilen sein.",
    "matrix.noColumns": "Matrix {name} muss mindestens eine Spalte haben.",
    "matrix.ragged":
        "Matrix {name} ist unregelmäßig: Zeile {row} hat Länge {length}, erwartet {width}.",
    "matrix.nonFinite": "Matrix {name} enthält einen nicht endlichen Wert bei [{row}][{column}].",
    "matrix.notSquare":
        "{operation} einer nicht quadratischen Matrix {dimensions} kann nicht berechnet werden.",

    "geometry.triangleInequality":
        "Diese Seiten bilden kein Dreieck (Dreiecksungleichung verletzt).",

    "finance.positive": "{name} muss positiv sein.",
    "finance.rate": "Der Zinssatz muss null oder positiv sein.",
    "finance.compounds": "Die Zinsperioden pro Jahr müssen eine positive ganze Zahl sein.",

    "distributions.probability": "Die Wahrscheinlichkeit p muss zwischen 0 und 1 liegen.",
    "distributions.nonNegativeN": "n muss eine nicht negative ganze Zahl sein.",
    "distributions.nonNegativeK": "k muss eine nicht negative ganze Zahl sein.",
    "distributions.meanNumber": "Der Mittelwert muss eine Zahl sein.",
    "distributions.standardDeviation": "Die Standardabweichung muss positiv sein.",
    "distributions.lambda": "Lambda muss positiv sein.",
};
