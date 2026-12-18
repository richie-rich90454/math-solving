export default {
    "positiveNumber": "{name} doit être un nombre positif.",
    "integer": "{name} doit être un entier.",
    "safeInteger": "{name} doit être un entier sûr (|n| <= 2^53 - 1).",

    "chemistry.dilution.threeValues": "Remplissez exactement trois valeurs parmi C1, V1, C2 et V2.",
    "chemistry.idealGas.threeValues":
        "Remplissez exactement trois valeurs parmi la pression, le volume, la quantité de matière et la température.",
    "chemistry.pohNumber": "Le pOH doit être un nombre.",
    "chemistry.phNumber": "Le pH doit être un nombre.",
    "chemistry.empirical.noMasses": "Saisissez au moins une masse d'élément.",
    "chemistry.empirical.unknownElement": "Élément inconnu « {symbol} ».",
    "chemistry.empirical.positiveMass": "La masse de {symbol} doit être un nombre positif.",
    "chemistry.empirical.noRatio": "Ces masses ne donnent pas un rapport entier simple.",

    "molarMass.empty": "Saisissez une formule chimique.",
    "molarMass.invalidCount": "Nombre invalide « {count} » dans {formula}.",
    "molarMass.unbalanced": "Parenthèses non équilibrées dans {formula}.",
    "molarMass.unknownElement": "Élément inconnu « {symbol} » dans {formula}.",
    "molarMass.unexpected":
        "Caractère inattendu « {char} » dans {formula}. Utilisez des symboles d'éléments, des chiffres et des parenthèses.",
    "molarMass.noElements": "Aucun élément trouvé dans {formula}.",

    "equation.missingArrow": "Écrivez une équation avec « -> » entre les deux membres.",
    "equation.emptySide": "Les deux membres de l'équation doivent contenir au moins une espèce.",
    "equation.trivial":
        "Cette équation ne peut pas être équilibrée : elle n'a que la solution triviale nulle.",
    "equation.multipleBalances":
        "Cette équation a plusieurs équilibrages ; vérifiez que chaque espèce est un composé réel.",
    "equation.unknownSpecies": "« {species} » ne fait pas partie de l'équation.",
    "equation.countElements":
        "Comptez chaque élément des deux côtés et résolvez en nombres entiers.",
    "equation.balancedStep": "Équilibré : {equation}",

    "stoichiometry.bothAmounts": "Donnez soit des moles, soit une masse, pas les deux.",
    "stoichiometry.positiveMoles": "Les moles doivent être un nombre positif.",
    "stoichiometry.positiveMass": "La masse doit être un nombre positif.",
    "stoichiometry.missingAmount": "Donnez soit des moles, soit une masse.",
    "stoichiometry.given": "{species} : {moles} mol (masse molaire {molarMass} g/mol)",
    "stoichiometry.entry":
        "{species} : {moles} mol = {mass} g (rapport {numerator}/{denominator})",

    "unit.zeroDenominator": "Un dénominateur rationnel ne peut pas être nul.",
    "unit.badExpression": "Écrivez une expression comme « 5 km + 300 m in miles ».",
    "unit.unknownUnit": "Unité inconnue « {unit} ».",
    "unit.noQuantity": "Saisissez au moins une quantité.",
    "unit.badNumber": "Impossible de lire le nombre dans « {term} ».",
    "unit.mixedCategories":
        "Impossible de mélanger {first} et {second}. Utilisez des unités d'une même catégorie.",

    "numberTheory.factorRange": "La factorisation première nécessite n >= 2.",
    "numberTheory.modulusPositive": "Le module doit être positif.",
    "numberTheory.exponentNegative": "L'exposant doit être positif ou nul.",
    "numberTheory.modulusAboveOne": "Le module doit être supérieur à 1.",
    "numberTheory.noInverse": "{a} n'a pas d'inverse modulo {modulus} (le pgcd est {gcd}).",
    "numberTheory.crtLists":
        "Les restes et les modules doivent être des listes non vides de même longueur.",
    "numberTheory.crtModulus": "Chaque module doit être supérieur à 1.",
    "numberTheory.crtCoprime": "Les modules doivent être premiers entre eux deux à deux.",
    "numberTheory.crtOverflow":
        "La solution du théorème des restes chinois dépasse la plage des entiers sûrs.",

    "matrix.addDimensions":
        "Impossible d'additionner des matrices de dimensions différentes : {first} et {second}.",
    "matrix.multiplyDimensions":
        "Impossible de multiplier {first} par {second} : les colonnes de a ({columns}) doivent correspondre aux lignes de b ({rows}).",
    "matrix.singular": "Impossible d'inverser une matrice singulière (déterminant nul).",
    "matrix.eigenSymmetric":
        "Les valeurs propres d'une matrice {size}x{size} ne sont prises en charge que pour les matrices symétriques au-delà de 3x3.",
    "matrix.complexEigenvalues":
        "La matrice a des valeurs propres complexes, qui ne sont pas prises en charge.",
    "matrix.notEmpty": "La matrice {name} doit être un tableau de lignes non vide.",
    "matrix.noColumns": "La matrice {name} doit avoir au moins une colonne.",
    "matrix.ragged":
        "La matrice {name} est irrégulière : la ligne {row} a une longueur de {length}, attendu {width}.",
    "matrix.nonFinite": "La matrice {name} contient une valeur non finie à [{row}][{column}].",
    "matrix.notSquare": "Impossible de calculer {operation} d'une matrice non carrée {dimensions}.",

    "geometry.triangleInequality":
        "Ces côtés ne forment pas un triangle (inégalité triangulaire non respectée).",

    "finance.positive": "{name} doit être positif.",
    "finance.rate": "Le taux doit être nul ou positif.",
    "finance.compounds": "Le nombre de capitalisations par an doit être un entier positif.",

    "distributions.probability": "La probabilité p doit être comprise entre 0 et 1.",
    "distributions.nonNegativeN": "n doit être un entier positif ou nul.",
    "distributions.nonNegativeK": "k doit être un entier positif ou nul.",
    "distributions.meanNumber": "La moyenne doit être un nombre.",
    "distributions.standardDeviation": "L'écart type doit être positif.",
    "distributions.lambda": "Lambda doit être positif.",
};
