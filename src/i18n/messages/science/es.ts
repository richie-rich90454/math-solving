export default {
    "positiveNumber": "{name} debe ser un número positivo.",
    "integer": "{name} debe ser un entero.",
    "safeInteger": "{name} debe ser un entero seguro (|n| <= 2^53 - 1).",

    "chemistry.dilution.threeValues": "Complete exactamente tres de C1, V1, C2 y V2.",
    "chemistry.idealGas.threeValues":
        "Complete exactamente tres de presión, volumen, cantidad y temperatura.",
    "chemistry.pohNumber": "El pOH debe ser un número.",
    "chemistry.phNumber": "El pH debe ser un número.",
    "chemistry.empirical.noMasses": "Introduce al menos una masa de elemento.",
    "chemistry.empirical.unknownElement": "Elemento desconocido «{symbol}».",
    "chemistry.empirical.positiveMass": "La masa de {symbol} debe ser un número positivo.",
    "chemistry.empirical.noRatio": "Estas masas no dan una proporción entera simple.",

    "molarMass.empty": "Introduce una fórmula química.",
    "molarMass.invalidCount": "Recuento no válido «{count}» en {formula}.",
    "molarMass.unbalanced": "Paréntesis no equilibrados en {formula}.",
    "molarMass.unknownElement": "Elemento desconocido «{symbol}» en {formula}.",
    "molarMass.unexpected":
        "Carácter inesperado «{char}» en {formula}. Usa símbolos de elementos, dígitos y paréntesis.",
    "molarMass.noElements": "No se encontraron elementos en {formula}.",

    "equation.missingArrow": "Escribe una ecuación con «->» entre los dos lados.",
    "equation.emptySide": "Ambos lados de la ecuación necesitan al menos una especie.",
    "equation.trivial":
        "Esta ecuación no se puede ajustar: solo tiene la solución trivial nula.",
    "equation.multipleBalances":
        "Esta ecuación tiene más de un ajuste; comprueba que cada especie sea un compuesto real.",
    "equation.unknownSpecies": "«{species}» no forma parte de la ecuación.",
    "equation.countElements": "Cuenta cada elemento en ambos lados y resuelve con números enteros.",
    "equation.balancedStep": "Ajustada: {equation}",

    "stoichiometry.bothAmounts": "Da moles o masa, no ambos.",
    "stoichiometry.positiveMoles": "Los moles deben ser un número positivo.",
    "stoichiometry.positiveMass": "La masa debe ser un número positivo.",
    "stoichiometry.missingAmount": "Da moles o masa.",
    "stoichiometry.given": "{species}: {moles} mol (masa molar {molarMass} g/mol)",
    "stoichiometry.entry":
        "{species}: {moles} mol = {mass} g (proporción {numerator}/{denominator})",

    "unit.zeroDenominator": "Un denominador racional no puede ser cero.",
    "unit.badExpression": "Escribe una expresión como «5 km + 300 m in miles».",
    "unit.unknownUnit": "Unidad desconocida «{unit}».",
    "unit.noQuantity": "Introduce al menos una cantidad.",
    "unit.badNumber": "No se pudo leer el número en «{term}».",
    "unit.mixedCategories":
        "No se pueden mezclar {first} y {second}. Usa unidades de una sola categoría.",

    "numberTheory.factorRange": "La factorización prima necesita n >= 2.",
    "numberTheory.modulusPositive": "El módulo debe ser positivo.",
    "numberTheory.exponentNegative": "El exponente debe ser no negativo.",
    "numberTheory.modulusAboveOne": "El módulo debe ser mayor que 1.",
    "numberTheory.noInverse": "{a} no tiene inverso módulo {modulus} (el mcd es {gcd}).",
    "numberTheory.crtLists":
        "Los residuos y los módulos deben ser listas no vacías de la misma longitud.",
    "numberTheory.crtModulus": "Cada módulo debe ser mayor que 1.",
    "numberTheory.crtCoprime": "Los módulos deben ser coprimos por pares.",
    "numberTheory.crtOverflow":
        "La solución del teorema chino del resto supera el rango de enteros seguros.",

    "matrix.addDimensions":
        "No se pueden sumar matrices de dimensiones diferentes: {first} y {second}.",
    "matrix.multiplyDimensions":
        "No se puede multiplicar {first} por {second}: las columnas de a ({columns}) deben coincidir con las filas de b ({rows}).",
    "matrix.singular": "No se puede invertir una matriz singular (determinante cero).",
    "matrix.eigenSymmetric":
        "Los valores propios de una matriz {size}x{size} solo se admiten para matrices simétricas por encima de 3x3.",
    "matrix.complexEigenvalues":
        "La matriz tiene valores propios complejos, que no se admiten.",
    "matrix.notEmpty": "La matriz {name} debe ser un arreglo de filas no vacío.",
    "matrix.noColumns": "La matriz {name} debe tener al menos una columna.",
    "matrix.ragged":
        "La matriz {name} es irregular: la fila {row} tiene longitud {length}, se esperaba {width}.",
    "matrix.nonFinite": "La matriz {name} contiene un valor no finito en [{row}][{column}].",
    "matrix.notSquare": "No se puede calcular {operation} de una matriz no cuadrada {dimensions}.",

    "geometry.triangleInequality":
        "Estos lados no forman un triángulo (falla la desigualdad triangular).",

    "finance.positive": "{name} debe ser positivo.",
    "finance.rate": "La tasa debe ser cero o positiva.",
    "finance.compounds": "Las capitalizaciones por año deben ser un entero positivo.",

    "distributions.probability": "La probabilidad p debe estar entre 0 y 1.",
    "distributions.nonNegativeN": "n debe ser un entero no negativo.",
    "distributions.nonNegativeK": "k debe ser un entero no negativo.",
    "distributions.meanNumber": "La media debe ser un número.",
    "distributions.standardDeviation": "La desviación estándar debe ser positiva.",
    "distributions.lambda": "Lambda debe ser positivo.",
};
