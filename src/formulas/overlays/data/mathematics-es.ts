import type { FormulaOverlay, OverlayLocale } from "../types.js";

const locale: OverlayLocale = "es";

const formulas: Record<string, FormulaOverlay> = {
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
    "math.algebra.binomial-square": {
        name: "Cuadrado de un binomio",
        description: "Desarrollo de una suma al cuadrado.",
        conditions: "Válido en cualquier anillo conmutativo",
        variables: {
            a: { meaning: "Primer término" },
            b: { meaning: "Segundo término" },
        },
    },
    "math.algebra.difference-squares": {
        name: "Diferencia de cuadrados",
        description: "Factorización de una diferencia de dos cuadrados.",
        conditions: "Válido en cualquier anillo conmutativo",
        variables: {
            a: { meaning: "Primer término" },
            b: { meaning: "Segundo término" },
        },
    },
    "math.algebra.cube-sum": {
        name: "Cubo de una suma",
        description: "Desarrollo de una suma al cubo.",
        conditions: "Válido en cualquier anillo conmutativo",
        variables: {
            a: { meaning: "Primer término" },
            b: { meaning: "Segundo término" },
        },
    },
    "math.algebra.log-product": {
        name: "Logaritmo de un producto",
        description: "Un producto se convierte en suma de logaritmos.",
        conditions: "b > 0, b \\neq 1, x > 0, y > 0",
        variables: {
            b: { meaning: "Base" },
            x: { meaning: "Primer factor" },
            y: { meaning: "Segundo factor" },
        },
    },
    "math.algebra.log-quotient": {
        name: "Logaritmo de un cociente",
        description: "Un cociente se convierte en diferencia de logaritmos.",
        conditions: "b > 0, b \\neq 1, x > 0, y > 0",
        variables: {
            b: { meaning: "Base" },
            x: { meaning: "Numerador" },
            y: { meaning: "Denominador" },
        },
    },
    "math.algebra.log-power": {
        name: "Logaritmo de una potencia",
        description: "Un exponente pasa delante del logaritmo.",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "Base" },
            x: { meaning: "Argumento" },
            n: { meaning: "Exponente" },
        },
    },
    "math.algebra.change-of-base": {
        name: "Cambio de base del logaritmo",
        description: "Convierte un logaritmo a otra base.",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "Base original" },
            x: { meaning: "Argumento" },
        },
    },
    "math.algebra.arithmetic-sequence": {
        name: "Sucesión aritmética",
        description: "Término n-ésimo de una progresión aritmética.",
        conditions: "n \\geq 1 entero",
        variables: {
            a: { meaning: "Primer término" },
            d: { meaning: "Diferencia común" },
            n: { meaning: "Índice del término" },
        },
    },
    "math.algebra.geometric-sequence": {
        name: "Sucesión geométrica",
        description: "Término n-ésimo de una progresión geométrica.",
        conditions: "n \\geq 1 entero",
        variables: {
            a: { meaning: "Primer término" },
            r: { meaning: "Razón" },
            n: { meaning: "Índice del término" },
        },
    },
    "math.algebra.arithmetic-series": {
        name: "Suma de una sucesión aritmética",
        description: "Suma de los n primeros términos de una progresión aritmética.",
        conditions: "n \\geq 1 entero",
        variables: {
            S: { meaning: "Suma" },
            n: { meaning: "Número de términos" },
            a: { meaning: "Primer término" },
            d: { meaning: "Diferencia común" },
        },
    },
    "math.algebra.geometric-series": {
        name: "Serie geométrica finita",
        description: "Suma de los n primeros términos de una progresión geométrica.",
        conditions: "r \\neq 1",
        variables: {
            S: { meaning: "Suma" },
            a: { meaning: "Primer término" },
            r: { meaning: "Razón" },
            n: { meaning: "Número de términos" },
        },
    },
    "math.algebra.exponent-rules": {
        name: "Producto de potencias",
        description: "Multiplicar potencias de la misma base suma los exponentes.",
        conditions: "a \\neq 0 cuando los exponentes son negativos",
        variables: {
            a: { meaning: "Base" },
            m: { meaning: "Primer exponente" },
            n: { meaning: "Segundo exponente" },
        },
    },
    "math.algebra.linear-equation": {
        name: "Ecuación lineal",
        description: "Solución de una ecuación lineal con una incógnita.",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "Coeficiente" },
            b: { meaning: "Constante" },
            x: { meaning: "Incógnita" },
        },
    },
    "math.algebra.absolute-inequality": {
        name: "Desigualdad con valor absoluto",
        description: "Divide una desigualdad con valor absoluto en una doble desigualdad.",
        conditions: "a \\geq 0",
        variables: {
            x: { meaning: "Incógnita" },
            a: { meaning: "Cota" },
        },
    },
    "math.geometry.circle-area": {
        name: "Área de un círculo",
        description: "Área encerrada por un círculo.",
        conditions: "Plano euclidiano",
        variables: {
            A: { meaning: "Área" },
            r: { meaning: "Radio" },
        },
    },
    "math.geometry.circumference": {
        name: "Circunferencia",
        description: "Perímetro de un círculo.",
        conditions: "Plano euclidiano",
        variables: {
            C: { meaning: "Circunferencia" },
            r: { meaning: "Radio" },
        },
    },
    "math.geometry.triangle-area": {
        name: "Área de un triángulo (base y altura)",
        description: "Área de un triángulo a partir de una base y la altura correspondiente.",
        conditions: "b y h medidos perpendicularmente",
        variables: {
            A: { meaning: "Área" },
            b: { meaning: "Base" },
            h: { meaning: "Altura" },
        },
    },
    "math.geometry.heron": {
        name: "Fórmula de Herón",
        description: "Área de un triángulo a partir de sus tres lados.",
        conditions: "a, b, c cumplen la desigualdad triangular; s = (a+b+c)/2",
        variables: {
            A: { meaning: "Área" },
            s: { meaning: "Semiperímetro" },
            a: { meaning: "Lado a" },
            b: { meaning: "Lado b" },
            c: { meaning: "Lado c" },
        },
    },
    "math.geometry.pythagoras": {
        name: "Teorema de Pitágoras",
        description: "Relación entre los lados de un triángulo rectángulo.",
        conditions: "Triángulo rectángulo en un plano euclidiano",
        variables: {
            a: { meaning: "Cateto a" },
            b: { meaning: "Cateto b" },
            c: { meaning: "Hipotenusa" },
        },
    },
    "math.geometry.rectangle-area": {
        name: "Área de un rectángulo",
        description: "Área de un rectángulo a partir de sus lados.",
        conditions: "Plano euclidiano",
        variables: {
            A: { meaning: "Área" },
            l: { meaning: "Longitud" },
            w: { meaning: "Anchura" },
        },
    },
    "math.geometry.trapezoid-area": {
        name: "Área de un trapecio",
        description: "Área de un trapecio con lados paralelos a y b.",
        conditions: "a y b paralelos",
        variables: {
            A: { meaning: "Área" },
            a: { meaning: "Primer lado paralelo" },
            b: { meaning: "Segundo lado paralelo" },
            h: { meaning: "Altura" },
        },
    },
    "math.geometry.sphere-volume": {
        name: "Volumen de una esfera",
        description: "Volumen encerrado por una esfera.",
        conditions: "Espacio euclidiano",
        variables: {
            V: { meaning: "Volumen" },
            r: { meaning: "Radio" },
        },
    },
    "math.geometry.sphere-surface": {
        name: "Área de una esfera",
        description: "Área de la superficie de una esfera.",
        conditions: "Espacio euclidiano",
        variables: {
            S: { meaning: "Área de la superficie" },
            r: { meaning: "Radio" },
        },
    },
    "math.geometry.cylinder-volume": {
        name: "Volumen de un cilindro",
        description: "Volumen de un cilindro circular recto.",
        conditions: "Cilindro circular recto",
        variables: {
            V: { meaning: "Volumen" },
            r: { meaning: "Radio" },
            h: { meaning: "Altura" },
        },
    },
    "math.geometry.cone-volume": {
        name: "Volumen de un cono",
        description: "Volumen de un cono circular recto.",
        conditions: "Cono circular recto",
        variables: {
            V: { meaning: "Volumen" },
            r: { meaning: "Radio de la base" },
            h: { meaning: "Altura" },
        },
    },
    "math.geometry.sector-area": {
        name: "Área de un sector circular",
        description: "Área de un sector con ángulo central en radianes.",
        conditions: "θ medido en radianes",
        variables: {
            A: { meaning: "Área" },
            r: { meaning: "Radio" },
            θ: { meaning: "Ángulo central" },
        },
    },
    "math.geometry.ellipse-area": {
        name: "Área de una elipse",
        description: "Área encerrada por una elipse.",
        conditions: "a \\geq b > 0",
        variables: {
            A: { meaning: "Área" },
            a: { meaning: "Semieje mayor" },
            b: { meaning: "Semieje menor" },
        },
    },
    "math.geometry.regular-polygon": {
        name: "Área de un polígono regular",
        description: "Área de un n-gono regular de lado s.",
        conditions: "n \\geq 3 entero",
        variables: {
            A: { meaning: "Área" },
            n: { meaning: "Número de lados" },
            s: { meaning: "Longitud del lado" },
        },
    },
    "math.geometry.distance": {
        name: "Distancia entre dos puntos",
        description: "Distancia euclidiana en el plano.",
        conditions: "Plano euclidiano",
        variables: {
            d: { meaning: "Distancia" },
            x: { meaning: "Coordenada horizontal" },
            y: { meaning: "Coordenada vertical" },
        },
    },
    "math.trig.pythagorean-identity": {
        name: "Identidad pitagórica",
        description: "Relación fundamental entre seno y coseno.",
        conditions: "Todos los ángulos reales",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.law-of-sines": {
        name: "Ley de los senos",
        description:
            "Los lados de un triángulo son proporcionales a los senos de los ángulos opuestos.",
        conditions: "Cualquier triángulo",
        variables: {
            a: { meaning: "Lado opuesto al ángulo A" },
            A: { meaning: "Ángulo A" },
            b: { meaning: "Lado opuesto a B" },
            B: { meaning: "Ángulo B" },
            c: { meaning: "Lado opuesto a C" },
            C: { meaning: "Ángulo C" },
        },
    },
    "math.trig.law-of-cosines": {
        name: "Ley de los cosenos",
        description: "Generaliza el teorema de Pitágoras a cualquier triángulo.",
        conditions: "Cualquier triángulo",
        variables: {
            c: { meaning: "Lado opuesto a C" },
            a: { meaning: "Lado a" },
            b: { meaning: "Lado b" },
            C: { meaning: "Ángulo incluido" },
        },
    },
    "math.trig.tangent-identity": {
        name: "Identidad de la tangente",
        description: "Tangente como cociente de seno y coseno.",
        conditions: "\\cos\\theta \\neq 0",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.double-angle-sine": {
        name: "Ángulo doble (seno)",
        description: "Seno del doble de un ángulo.",
        conditions: "Todos los ángulos reales",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.double-angle-cosine": {
        name: "Ángulo doble (coseno)",
        description: "Coseno del doble de un ángulo.",
        conditions: "Todos los ángulos reales",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.half-angle": {
        name: "Ángulo mitad (seno)",
        description: "Seno de la mitad de un ángulo.",
        conditions: "Rama principal, \\theta \\in [0, 2\\pi]",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.sum-sine": {
        name: "Adición de ángulos (seno)",
        description: "Seno de una suma de ángulos.",
        conditions: "Todos los ángulos reales",
        variables: {
            α: { meaning: "Primer ángulo" },
            β: { meaning: "Segundo ángulo" },
        },
    },
    "math.trig.triangle-area-sine": {
        name: "Área de un triángulo con seno",
        description: "Área de un triángulo a partir de dos lados y el ángulo incluido.",
        conditions: "C es el ángulo entre a y b",
        variables: {
            A: { meaning: "Área" },
            a: { meaning: "Lado a" },
            b: { meaning: "Lado b" },
            C: { meaning: "Ángulo incluido" },
        },
    },
    "math.trig.euler": {
        name: "Fórmula de Euler",
        description: "Conecta las exponenciales complejas con la trigonometría.",
        conditions: "Todos los ángulos reales",
        variables: {
            θ: { meaning: "Ángulo" },
            i: { meaning: "Unidad imaginaria" },
        },
    },
    "math.calculus.power-rule": {
        name: "Regla de la potencia",
        description: "Derivada de una potencia.",
        conditions: "x en el dominio de x^n",
        variables: {
            x: { meaning: "Variable" },
            n: { meaning: "Exponente" },
        },
    },
    "math.calculus.product-rule": {
        name: "Regla del producto",
        description: "Derivada de un producto.",
        conditions: "u y v derivables",
        variables: {
            u: { meaning: "Primer factor" },
            v: { meaning: "Segundo factor" },
        },
    },
    "math.calculus.quotient-rule": {
        name: "Regla del cociente",
        description: "Derivada de un cociente.",
        conditions: "v \\neq 0; u y v derivables",
        variables: {
            u: { meaning: "Numerador" },
            v: { meaning: "Denominador" },
        },
    },
    "math.calculus.chain-rule": {
        name: "Regla de la cadena",
        description: "Derivada de una función compuesta.",
        conditions: "y derivable respecto de u y u respecto de x",
        variables: {
            y: { meaning: "Valor de la función exterior" },
            x: { meaning: "Entrada" },
            u: { meaning: "Valor de la función interior" },
        },
    },
    "math.calculus.sin-derivative": {
        name: "Derivada del seno",
        description: "Derivada de la función seno.",
        conditions: "x en radianes",
        variables: {
            x: { meaning: "Ángulo" },
        },
    },
    "math.calculus.exp-derivative": {
        name: "Derivada de la exponencial",
        description: "La exponencial es su propia derivada.",
        conditions: "Todo x real",
        variables: {
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.ln-derivative": {
        name: "Derivada del logaritmo",
        description: "Derivada del logaritmo natural.",
        conditions: "x > 0",
        variables: {
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.integral-power": {
        name: "Regla de la potencia para integrales",
        description: "Primitiva de una potencia.",
        conditions: "n \\neq -1",
        variables: {
            x: { meaning: "Variable" },
            n: { meaning: "Exponente" },
            C: { meaning: "Constante de integración" },
        },
    },
    "math.calculus.integration-by-parts": {
        name: "Integración por partes",
        description: "Invierte la regla del producto.",
        conditions: "u y v continuamente derivables",
        variables: {
            u: { meaning: "Primera función" },
            v: { meaning: "Segunda función" },
        },
    },
    "math.calculus.fundamental-theorem": {
        name: "Teorema fundamental del cálculo",
        description: "Integral definida a partir de una antiderivada.",
        conditions: "f continua en [a, b]; F' = f",
        variables: {
            a: { meaning: "Límite inferior" },
            b: { meaning: "Límite superior" },
            f: { meaning: "Integrando" },
            F: { meaning: "Primitiva" },
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.taylor": {
        name: "Serie de Taylor",
        description: "Desarrollo de una función suave alrededor de un punto.",
        conditions: "f infinitamente derivable cerca de a",
        variables: {
            f: { meaning: "Función" },
            x: { meaning: "Punto de evaluación" },
            n: { meaning: "Índice de suma" },
            a: { meaning: "Punto de desarrollo" },
        },
    },
    "math.calculus.limit-derivative": {
        name: "Definición de derivada por límite",
        description: "Derivada como límite de cocientes incrementales.",
        conditions: "El límite existe",
        variables: {
            f: { meaning: "Función" },
            x: { meaning: "Punto" },
            h: { meaning: "Incremento" },
        },
    },
    "math.calculus.lhopital": {
        name: "Regla de L'Hôpital",
        description: "Evalúa cocientes indeterminados.",
        conditions: "Forma 0/0 o \\infty/\\infty; g'(x) \\neq 0 cerca de c",
        variables: {
            x: { meaning: "Variable" },
            c: { meaning: "Punto límite" },
            f: { meaning: "Numerador" },
            g: { meaning: "Denominador" },
        },
    },
    "math.calculus.volume-revolution": {
        name: "Volumen de un sólido de revolución",
        description: "Método de discos alrededor del eje x.",
        conditions: "f continua y no negativa en [a, b]",
        variables: {
            V: { meaning: "Volumen" },
            a: { meaning: "Límite inferior" },
            b: { meaning: "Límite superior" },
            f: { meaning: "Radio del perfil" },
            x: { meaning: "Posición" },
        },
    },
    "math.calculus.partial-derivative": {
        name: "Derivada parcial",
        description: "Derivada respecto de una variable.",
        conditions: "El límite existe",
        variables: {
            f: { meaning: "Función de dos variables" },
            x: { meaning: "Primera variable" },
            y: { meaning: "Segunda variable" },
            h: { meaning: "Incremento" },
        },
    },
    "math.series.geometric-infinite": {
        name: "Serie geométrica infinita",
        description: "Suma de una serie geométrica infinita.",
        conditions: "|r| < 1",
        variables: {
            a: { meaning: "Primer término" },
            r: { meaning: "Razón" },
            n: { meaning: "Índice" },
        },
    },
    "math.series.sum-integers": {
        name: "Suma de los n primeros enteros",
        description: "Fórmula de los números triangulares.",
        conditions: "n \\geq 1 entero",
        variables: {
            k: { meaning: "Índice" },
            n: { meaning: "Límite superior" },
        },
    },
    "math.series.sum-squares": {
        name: "Suma de los n primeros cuadrados",
        description: "Forma cerrada de una suma de cuadrados.",
        conditions: "n \\geq 1 entero",
        variables: {
            k: { meaning: "Índice" },
            n: { meaning: "Límite superior" },
        },
    },
    "math.series.sum-cubes": {
        name: "Suma de los n primeros cubos",
        description: "Una suma de cubos es el cuadrado de un número triangular.",
        conditions: "n \\geq 1 entero",
        variables: {
            k: { meaning: "Índice" },
            n: { meaning: "Límite superior" },
        },
    },
    "math.series.binomial-theorem": {
        name: "Teorema del binomio",
        description: "Desarrollo de una potencia de binomio.",
        conditions: "n entero no negativo",
        variables: {
            x: { meaning: "Primer término" },
            y: { meaning: "Segundo término" },
            n: { meaning: "Potencia entera no negativa" },
            k: { meaning: "Índice de suma" },
        },
    },
    "math.series.exp": {
        name: "Serie exponencial",
        description: "Serie de Maclaurin de la exponencial.",
        conditions: "Todo x real",
        variables: {
            x: { meaning: "Exponente" },
            n: { meaning: "Índice" },
        },
    },
    "math.series.sin": {
        name: "Serie del seno",
        description: "Serie de Maclaurin del seno.",
        conditions: "Todo x real",
        variables: {
            x: { meaning: "Ángulo" },
            n: { meaning: "Índice" },
        },
    },
    "math.series.cos": {
        name: "Serie del coseno",
        description: "Serie de Maclaurin del coseno.",
        conditions: "Todo x real",
        variables: {
            x: { meaning: "Ángulo" },
            n: { meaning: "Índice" },
        },
    },
    "math.series.basel": {
        name: "Problema de Basilea",
        description: "Valor de la serie p para p = 2.",
        conditions: "Converge absolutamente",
        variables: {
            n: { meaning: "Índice" },
        },
    },
    "math.series.harmonic": {
        name: "Serie armónica",
        description: "Sumas parciales de la serie armónica.",
        conditions: "La serie armónica infinita diverge",
        variables: {
            H: { meaning: "Número armónico" },
            n: { meaning: "Número de términos" },
            k: { meaning: "Índice" },
        },
    },
    "math.probability.complement": {
        name: "Regla del complemento",
        description: "Probabilidad de que un evento no ocurra.",
        conditions: "A evento medible",
        variables: {
            P: { meaning: "Probabilidad" },
            A: { meaning: "Evento" },
        },
    },
    "math.probability.addition": {
        name: "Regla de la suma",
        description: "Probabilidad de una unión de eventos.",
        conditions: "Cualquier evento",
        variables: {
            A: { meaning: "Primer evento" },
            B: { meaning: "Segundo evento" },
        },
    },
    "math.probability.conditional": {
        name: "Probabilidad condicional",
        description: "Probabilidad de A dado B.",
        conditions: "P(B) > 0",
        variables: {
            A: { meaning: "Evento A" },
            B: { meaning: "Evento condicionante" },
        },
    },
    "math.probability.multiplication": {
        name: "Regla de la multiplicación",
        description: "Probabilidad de un evento conjunto.",
        conditions: "P(B) > 0",
        variables: {
            A: { meaning: "Primer evento" },
            B: { meaning: "Segundo evento" },
        },
    },
    "math.probability.bayes": {
        name: "Teorema de Bayes",
        description: "Actualiza una probabilidad a priori con evidencia.",
        conditions: "P(B) > 0",
        variables: {
            A: { meaning: "Hipótesis" },
            B: { meaning: "Evidencia" },
        },
    },
    "math.probability.total": {
        name: "Ley de la probabilidad total",
        description: "Probabilidad marginal a partir de una partición.",
        conditions: "Los eventos A_i son disjuntos y exhaustivos",
        variables: {
            B: { meaning: "Evento" },
            A: { meaning: "Evento de la partición" },
            i: { meaning: "Índice de la partición" },
        },
    },
    "math.probability.binomial": {
        name: "Distribución binomial",
        description: "Probabilidad de k éxitos en n ensayos independientes.",
        conditions: "0 \\leq p \\leq 1; k = 0, 1, \\ldots, n",
        variables: {
            X: { meaning: "Variable aleatoria" },
            k: { meaning: "Número de éxitos" },
            n: { meaning: "Número de ensayos" },
            p: { meaning: "Probabilidad de éxito" },
        },
    },
    "math.probability.poisson": {
        name: "Distribución de Poisson",
        description: "Probabilidad de k eventos en un intervalo fijo.",
        conditions: "\\lambda > 0; k \\geq 0 entero",
        variables: {
            X: { meaning: "Variable aleatoria" },
            k: { meaning: "Número de eventos" },
            λ: { meaning: "Tasa media" },
        },
    },
    "math.probability.expected-value": {
        name: "Valor esperado (discreto)",
        description: "Promedio ponderado por probabilidades de una variable discreta.",
        conditions: "\\sum_i p_i = 1",
        variables: {
            E: { meaning: "Valor esperado" },
            X: { meaning: "Variable aleatoria" },
            x: { meaning: "Valor del resultado" },
            p: { meaning: "Probabilidad del resultado" },
            i: { meaning: "Índice del resultado" },
        },
    },
    "math.probability.variance": {
        name: "Varianza",
        description: "Desviación cuadrática esperada respecto de la media.",
        conditions: "Segundo momento finito",
        variables: {
            X: { meaning: "Variable aleatoria" },
            E: { meaning: "Valor esperado" },
            μ: { meaning: "Media" },
        },
    },
    "math.probability.uniform": {
        name: "Densidad uniforme continua",
        description: "Densidad de una variable uniforme en un intervalo.",
        conditions: "a < b y a \\leq x \\leq b",
        variables: {
            f: { meaning: "Densidad" },
            x: { meaning: "Valor" },
            a: { meaning: "Cota inferior" },
            b: { meaning: "Cota superior" },
        },
    },
    "math.probability.exponential": {
        name: "Densidad exponencial",
        description: "Densidad del tiempo de espera de un proceso de Poisson.",
        conditions: "\\lambda > 0, x \\geq 0",
        variables: {
            f: { meaning: "Densidad" },
            x: { meaning: "Tiempo" },
            λ: { meaning: "Tasa" },
        },
    },
    "math.probability.normal": {
        name: "Densidad normal",
        description: "Densidad de probabilidad de la distribución gaussiana.",
        conditions: "\\sigma > 0",
        variables: {
            f: { meaning: "Densidad" },
            x: { meaning: "Valor" },
            σ: { meaning: "Desviación estándar" },
            μ: { meaning: "Media" },
        },
    },
    "math.probability.combinations": {
        name: "Combinaciones",
        description: "Número de subconjuntos de k elementos de un conjunto de n.",
        conditions: "0 \\leq k \\leq n enteros",
        variables: {
            n: { meaning: "Número total de elementos" },
            k: { meaning: "Elementos elegidos" },
        },
    },
    "math.probability.permutations": {
        name: "Permutaciones",
        description: "Número de selecciones ordenadas de k entre n elementos.",
        conditions: "0 \\leq k \\leq n enteros",
        variables: {
            P: { meaning: "Número de permutaciones" },
            n: { meaning: "Número total de elementos" },
            k: { meaning: "Elementos elegidos" },
        },
    },
    "math.algebra.square-difference": {
        name: "Cuadrado de una diferencia",
        description: "Desarrollo de una diferencia al cuadrado.",
        conditions: "Válido en cualquier anillo conmutativo",
        variables: {
            a: { meaning: "Primer término" },
            b: { meaning: "Segundo término" },
        },
    },
    "math.algebra.sum-cubes": {
        name: "Suma de cubos",
        description: "Factorización de una suma de dos cubos.",
        conditions: "Válido en cualquier anillo conmutativo",
        variables: {
            a: { meaning: "Primer término" },
            b: { meaning: "Segundo término" },
        },
    },
    "math.algebra.difference-cubes": {
        name: "Diferencia de cubos",
        description: "Factorización de una diferencia de dos cubos.",
        conditions: "Válido en cualquier anillo conmutativo",
        variables: {
            a: { meaning: "Primer término" },
            b: { meaning: "Segundo término" },
        },
    },
    "math.algebra.power-difference": {
        name: "Diferencia de potencias",
        description: "Factorización de una diferencia de potencias iguales.",
        conditions: "n entero positivo",
        variables: {
            a: { meaning: "Primera base" },
            b: { meaning: "Segunda base" },
            n: { meaning: "Exponente" },
        },
    },
    "math.algebra.cubic-identity": {
        name: "Identidad cúbica",
        description: "Identidad cúbica simetrizada usada en factorización.",
        conditions: "Válido en cualquier anillo conmutativo",
        variables: {
            a: { meaning: "Primer término" },
            b: { meaning: "Segundo término" },
            c: { meaning: "Tercer término" },
        },
    },
    "math.algebra.vieta-quadratic": {
        name: "Fórmulas de Viète (cuadrática)",
        description: "Suma y producto de las raíces de una ecuación cuadrática.",
        conditions: "a \\neq 0; x_1 y x_2 son raíces de ax^2 + bx + c = 0",
        variables: {
            x_1: { meaning: "Primera raíz" },
            x_2: { meaning: "Segunda raíz" },
            a: { meaning: "Coeficiente principal" },
            b: { meaning: "Coeficiente lineal" },
            c: { meaning: "Término independiente" },
        },
    },
    "math.algebra.quotient-powers": {
        name: "Cociente de potencias",
        description: "Dividir potencias de la misma base resta los exponentes.",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "Base" },
            m: { meaning: "Exponente del numerador" },
            n: { meaning: "Exponente del denominador" },
        },
    },
    "math.algebra.power-of-power": {
        name: "Potencia de una potencia",
        description: "Una potencia elevada a otra potencia multiplica los exponentes.",
        conditions: "a \\neq 0 cuando los exponentes son negativos",
        variables: {
            a: { meaning: "Base" },
            m: { meaning: "Exponente interior" },
            n: { meaning: "Exponente exterior" },
        },
    },
    "math.algebra.power-of-product": {
        name: "Potencia de un producto",
        description: "Un producto elevado a una potencia se distribuye sobre los factores.",
        conditions: "Válido para exponentes enteros; los reales exigen a, b > 0",
        variables: {
            a: { meaning: "Primer factor" },
            b: { meaning: "Segundo factor" },
            n: { meaning: "Exponente" },
        },
    },
    "math.algebra.negative-exponent": {
        name: "Exponente negativo",
        description: "Un exponente negativo designa una potencia recíproca.",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "Base" },
            n: { meaning: "Exponente" },
        },
    },
    "math.algebra.rational-exponent": {
        name: "Exponente racional",
        description: "Un exponente racional es un radical.",
        conditions: "n \\neq 0; a \\geq 0 cuando n es par",
        variables: {
            a: { meaning: "Base" },
            m: { meaning: "Numerador" },
            n: { meaning: "Denominador" },
        },
    },
    "math.algebra.complex-fraction": {
        name: "División de fracciones complejas",
        description: "Dividir por una fracción equivale a multiplicar por su recíproco.",
        conditions: "b, c, d \\neq 0",
        variables: {
            a: { meaning: "Numerador de la fracción superior" },
            b: { meaning: "Denominador de la fracción superior" },
            c: { meaning: "Numerador de la fracción inferior" },
            d: { meaning: "Denominador de la fracción inferior" },
        },
    },
    "math.algebra.binomial-product": {
        name: "Producto de binomios",
        description: "Desarrolla un producto de dos factores lineales.",
        conditions: "Válido en cualquier anillo conmutativo",
        variables: {
            x: { meaning: "Término común" },
            a: { meaning: "Primera constante" },
            b: { meaning: "Segunda constante" },
        },
    },
    "math.algebra.cube-difference": {
        name: "Cubo de una diferencia",
        description: "Desarrollo de una diferencia al cubo.",
        conditions: "Válido en cualquier anillo conmutativo",
        variables: {
            a: { meaning: "Primer término" },
            b: { meaning: "Segundo término" },
        },
    },
    "math.algebra.reciprocal-sum": {
        name: "Suma de recíprocos",
        description: "Suma dos términos recíprocos.",
        conditions: "a, b \\neq 0",
        variables: {
            a: { meaning: "Primer denominador" },
            b: { meaning: "Segundo denominador" },
        },
    },
    "math.algebra.sqrt-product": {
        name: "Raíz cuadrada de un producto",
        description: "Para factores no negativos, la raíz cuadrada es multiplicativa.",
        conditions: "a \\geq 0, b \\geq 0",
        variables: {
            a: { meaning: "Primer factor" },
            b: { meaning: "Segundo factor" },
        },
    },
    "math.algebra.sqrt-quotient": {
        name: "Raíz cuadrada de un cociente",
        description: "La raíz cuadrada se distribuye sobre un cociente.",
        conditions: "a \\geq 0, b > 0",
        variables: {
            a: { meaning: "Numerador" },
            b: { meaning: "Denominador" },
        },
    },
    "math.algebra.rationalize": {
        name: "Racionalización de un denominador",
        description: "Elimina una raíz cuadrada del denominador.",
        conditions: "a > 0",
        variables: {
            a: { meaning: "Radicando" },
        },
    },
    "math.algebra.abs-product": {
        name: "Valor absoluto de un producto",
        description: "El valor absoluto es multiplicativo.",
        conditions: "Todo a y b reales",
        variables: {
            a: { meaning: "Primer factor" },
            b: { meaning: "Segundo factor" },
        },
    },
    "math.algebra.completing-square": {
        name: "Completar el cuadrado",
        description: "Reescribe un binomio cuadrático como un cuadrado desplazado.",
        conditions: "Todo b real",
        variables: {
            x: { meaning: "Variable" },
            b: { meaning: "Coeficiente lineal" },
        },
    },
    "math.algebra.vertex-form": {
        name: "Forma vértice de una parábola",
        description: "Parábola con vértice en (h, k).",
        conditions: "a \\neq 0",
        variables: {
            y: { meaning: "Salida" },
            a: { meaning: "Escala vertical" },
            x: { meaning: "Entrada" },
            h: { meaning: "Coordenada x del vértice" },
            k: { meaning: "Coordenada y del vértice" },
        },
    },
    "math.algebra.axis-symmetry": {
        name: "Eje de simetría",
        description: "Eje de simetría vertical de una parábola.",
        conditions: "a \\neq 0",
        variables: {
            x: { meaning: "Posición del eje" },
            b: { meaning: "Coeficiente lineal" },
            a: { meaning: "Coeficiente principal" },
        },
    },
    "math.algebra.remainder-theorem": {
        name: "Teorema del resto",
        description: "División de un polinomio por un factor lineal.",
        conditions: "p polinomio con coeficientes reales",
        variables: {
            p: { meaning: "Polinomio" },
            x: { meaning: "Variable" },
            a: { meaning: "Raíz del divisor" },
            q: { meaning: "Polinomio cociente" },
        },
    },
    "math.algebra.factor-theorem": {
        name: "Teorema del factor",
        description: "Una raíz corresponde a un factor lineal.",
        conditions: "p polinomio en x",
        variables: {
            p: { meaning: "Polinomio" },
            a: { meaning: "Raíz candidata" },
            x: { meaning: "Variable" },
        },
    },
    "math.algebra.rational-root": {
        name: "Teorema de las raíces racionales",
        description: "Raíces racionales posibles de un polinomio entero.",
        conditions: "p y q enteros coprimos; polinomio con coeficientes enteros",
        variables: {
            x: { meaning: "Raíz candidata" },
            p: { meaning: "Numerador" },
            q: { meaning: "Denominador" },
            a_0: { meaning: "Término independiente" },
            a_n: { meaning: "Coeficiente principal" },
        },
    },
    "math.algebra.fta": {
        name: "Teorema fundamental del álgebra",
        description:
            "Todo polinomio no constante se factoriza en factores lineales sobre los números complejos.",
        conditions: "n \\geq 1; raíces contadas con multiplicidad",
        variables: {
            p: { meaning: "Polinomio" },
            x: { meaning: "Variable" },
            a_n: { meaning: "Coeficiente principal" },
            n: { meaning: "Grado" },
            i: { meaning: "Índice de la raíz" },
            r_i: { meaning: "Raíz" },
        },
    },
    "math.algebra.vieta-sum": {
        name: "Fórmula de Viète (suma de raíces)",
        description: "Suma de las raíces de un polinomio de grado n.",
        conditions: "a_n \\neq 0",
        variables: {
            i: { meaning: "Índice de la raíz" },
            n: { meaning: "Grado" },
            x_i: { meaning: "Raíz" },
            "a_{n-1}": { meaning: "Segundo coeficiente principal" },
            a_n: { meaning: "Coeficiente principal" },
        },
    },
    "math.algebra.vieta-product": {
        name: "Fórmula de Viète (producto de raíces)",
        description: "Producto de las raíces de un polinomio de grado n.",
        conditions: "a_n \\neq 0",
        variables: {
            i: { meaning: "Índice de la raíz" },
            n: { meaning: "Grado" },
            x_i: { meaning: "Raíz" },
            a_0: { meaning: "Término independiente" },
            a_n: { meaning: "Coeficiente principal" },
        },
    },
    "math.algebra.zero-exponent": {
        name: "Exponente cero",
        description: "Cualquier base no nula elevada a cero vale uno.",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "Base" },
        },
    },
    "math.algebra.sqrt-square": {
        name: "Raíz cuadrada de un cuadrado",
        description: "La raíz cuadrada principal devuelve un valor absoluto.",
        conditions: "Todo a real",
        variables: {
            a: { meaning: "Número real" },
        },
    },
    "math.log.identity-zero": {
        name: "Logaritmo de uno",
        description: "El logaritmo de uno es nulo en cualquier base.",
        conditions: "b > 0, b \\neq 1",
        variables: {
            b: { meaning: "Base" },
        },
    },
    "math.log.base": {
        name: "Logaritmo de la base",
        description: "El logaritmo de un número en su propia base vale uno.",
        conditions: "b > 0, b \\neq 1",
        variables: {
            b: { meaning: "Base" },
        },
    },
    "math.log.inverse-power": {
        name: "Logaritmo de una potencia de la base",
        description: "El logaritmo invierte la exponenciación de la misma base.",
        conditions: "b > 0, b \\neq 1",
        variables: {
            b: { meaning: "Base" },
            x: { meaning: "Exponente" },
        },
    },
    "math.log.exponential-inverse": {
        name: "Exponencial de un logaritmo",
        description: "La exponenciación invierte el logaritmo de la misma base.",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "Base" },
            x: { meaning: "Argumento" },
        },
    },
    "math.log.reciprocal-base": {
        name: "Logaritmo recíproco",
        description: "Intercambiar base y argumento invierte el logaritmo.",
        conditions: "x > 0, x \\neq 1, y > 0, y \\neq 1",
        variables: {
            x: { meaning: "Primera base" },
            y: { meaning: "Segunda base" },
        },
    },
    "math.log.reciprocal-argument": {
        name: "Logaritmo de un recíproco",
        description: "Un argumento recíproco cambia el signo.",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "Base" },
            x: { meaning: "Argumento" },
        },
    },
    "math.log.root": {
        name: "Logaritmo de una raíz",
        description: "Una raíz se convierte en una división del logaritmo.",
        conditions: "b > 0, b \\neq 1, x > 0, n \\neq 0",
        variables: {
            b: { meaning: "Base" },
            n: { meaning: "Índice de la raíz" },
            x: { meaning: "Argumento" },
        },
    },
    "math.log.e-ln": {
        name: "Exponencial del logaritmo natural",
        description: "La exponencial invierte el logaritmo natural.",
        conditions: "x > 0",
        variables: {
            x: { meaning: "Argumento" },
        },
    },
    "math.log.ln-exp": {
        name: "Logaritmo natural de una exponencial",
        description: "El logaritmo natural invierte la exponencial.",
        conditions: "Todo x real",
        variables: {
            x: { meaning: "Exponente" },
        },
    },
    "math.log.power-base": {
        name: "Logaritmo con base potencia",
        description: "Una potencia en la base divide el logaritmo.",
        conditions: "b > 0, b \\neq 1, x > 0, n \\neq 0",
        variables: {
            b: { meaning: "Base" },
            n: { meaning: "Exponente de la base" },
            x: { meaning: "Argumento" },
        },
    },
    "math.log.product-one": {
        name: "Identidad del producto de logaritmos",
        description: "Logaritmos de bases recíprocas multiplican a uno.",
        conditions: "a > 0, a \\neq 1, b > 0, b \\neq 1",
        variables: {
            b: { meaning: "Primera base" },
            a: { meaning: "Segunda base" },
        },
    },
    "math.log.reciprocal-base-base": {
        name: "Logaritmo con base recíproca",
        description: "Invertir la base cambia el signo.",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "Base" },
            x: { meaning: "Argumento" },
        },
    },
    "math.log.integral": {
        name: "Definición integral del logaritmo",
        description: "El logaritmo natural como área bajo una hipérbola.",
        conditions: "x > 0",
        variables: {
            x: { meaning: "Límite superior" },
            t: { meaning: "Variable de integración" },
        },
    },
    "math.log.e-limit": {
        name: "Número de Euler como límite",
        description: "La base del logaritmo natural como límite.",
        conditions: "n \\to \\infty",
        variables: {
            n: { meaning: "Índice" },
        },
    },
    "math.ineq.triangle-abs": {
        name: "Desigualdad triangular (valores absolutos)",
        description: "El valor absoluto de una suma está acotado por la suma de valores absolutos.",
        conditions: "Todo a y b reales",
        variables: {
            a: { meaning: "Primer número real" },
            b: { meaning: "Segundo número real" },
        },
    },
    "math.ineq.reverse-triangle": {
        name: "Desigualdad triangular inversa",
        description: "Cota inferior para la diferencia absoluta.",
        conditions: "Todo a y b reales",
        variables: {
            a: { meaning: "Primer número real" },
            b: { meaning: "Segundo número real" },
        },
    },
    "math.ineq.am-gm": {
        name: "Desigualdad AM-GM (dos términos)",
        description: "La media aritmética domina a la media geométrica.",
        conditions: "a, b \\geq 0; igualdad si y solo si a = b",
        variables: {
            a: { meaning: "Primer número no negativo" },
            b: { meaning: "Segundo número no negativo" },
        },
    },
    "math.ineq.am-gm-n": {
        name: "Desigualdad AM-GM (n términos)",
        description: "Cota de la media aritmética para finitos números no negativos.",
        conditions: "a_i \\geq 0, n \\geq 1 entero",
        variables: {
            n: { meaning: "Número de términos" },
            i: { meaning: "Índice" },
            a_i: { meaning: "Término" },
        },
    },
    "math.ineq.cauchy-schwarz": {
        name: "Desigualdad de Cauchy-Schwarz",
        description: "Acota el cuadrado de un producto escalar.",
        conditions: "Sucesiones reales; igualdad si y solo si proporcionales",
        variables: {
            i: { meaning: "Índice" },
            n: { meaning: "Número de términos" },
            a_i: { meaning: "Primer término de la sucesión" },
            b_i: { meaning: "Segundo término de la sucesión" },
        },
    },
    "math.ineq.abs-less": {
        name: "Valor absoluto menor que",
        description: "Convierte una cota en valor absoluto en una doble desigualdad.",
        conditions: "a > 0",
        variables: {
            x: { meaning: "Número real" },
            a: { meaning: "Cota" },
        },
    },
    "math.ineq.abs-greater": {
        name: "Valor absoluto mayor que",
        description: "Separa una cota inferior en valor absoluto en dos semirrectas.",
        conditions: "a \\geq 0",
        variables: {
            x: { meaning: "Número real" },
            a: { meaning: "Cota" },
        },
    },
    "math.ineq.markov": {
        name: "Desigualdad de Markov",
        description: "Acota la cola de una variable aleatoria no negativa.",
        conditions: "X no negativa; a > 0",
        variables: {
            P: { meaning: "Probabilidad" },
            X: { meaning: "Variable aleatoria" },
            a: { meaning: "Umbral" },
            E: { meaning: "Valor esperado" },
        },
    },
    "math.ineq.chebyshev": {
        name: "Desigualdad de Chebyshev",
        description: "Acota las desviaciones de la media en desviaciones típicas.",
        conditions: "k > 0; varianza finita",
        variables: {
            P: { meaning: "Probabilidad" },
            X: { meaning: "Variable aleatoria" },
            μ: { meaning: "Media" },
            σ: { meaning: "Desviación estándar" },
            k: { meaning: "Factor de desviación" },
        },
    },
    "math.ineq.bernoulli": {
        name: "Desigualdad de Bernoulli",
        description: "Cota inferior lineal para potencias de uno más x.",
        conditions: "x \\geq -1, n \\geq 1 entero",
        variables: {
            x: { meaning: "Número real" },
            n: { meaning: "Exponente entero" },
        },
    },
    "math.ineq.jensen-convex": {
        name: "Desigualdad de Jensen",
        description: "Una función convexa queda bajo la cuerda en el punto medio.",
        conditions: "f convexa en un intervalo que contiene x e y",
        variables: {
            f: { meaning: "Función convexa" },
            x: { meaning: "Primer punto" },
            y: { meaning: "Segundo punto" },
        },
    },
    "math.ineq.reciprocal-sum": {
        name: "Desigualdad de la suma de recíprocos",
        description: "Un cociente positivo más su recíproco es al menos dos.",
        conditions: "x, y > 0",
        variables: {
            x: { meaning: "Primer número positivo" },
            y: { meaning: "Segundo número positivo" },
        },
    },
    "math.ineq.vector-triangle": {
        name: "Desigualdad triangular (vectores)",
        description: "La norma de una suma está acotada por la suma de normas.",
        conditions: "Espacio vectorial normado",
        variables: {
            u: { meaning: "Primer vector" },
            v: { meaning: "Segundo vector" },
        },
    },
    "math.ineq.exponential": {
        name: "Desigualdad exponencial",
        description: "La exponencial domina a su recta tangente en el origen.",
        conditions: "Todo x real",
        variables: {
            x: { meaning: "Exponente real" },
        },
    },
    "math.geometry.square-area": {
        name: "Área de un cuadrado",
        description: "Área de un cuadrado a partir de su lado.",
        conditions: "Plano euclidiano",
        variables: {
            A: { meaning: "Área" },
            s: { meaning: "Longitud del lado" },
        },
    },
    "math.geometry.square-perimeter": {
        name: "Perímetro de un cuadrado",
        description: "Perímetro de un cuadrado a partir de su lado.",
        conditions: "Plano euclidiano",
        variables: {
            P: { meaning: "Perímetro" },
            s: { meaning: "Longitud del lado" },
        },
    },
    "math.geometry.rectangle-perimeter": {
        name: "Perímetro de un rectángulo",
        description: "Perímetro de un rectángulo.",
        conditions: "Plano euclidiano",
        variables: {
            P: { meaning: "Perímetro" },
            l: { meaning: "Longitud" },
            w: { meaning: "Anchura" },
        },
    },
    "math.geometry.triangle-perimeter": {
        name: "Perímetro de un triángulo",
        description: "Perímetro de un triángulo a partir de sus lados.",
        conditions: "a, b, c cumplen la desigualdad triangular",
        variables: {
            P: { meaning: "Perímetro" },
            a: { meaning: "Lado a" },
            b: { meaning: "Lado b" },
            c: { meaning: "Lado c" },
        },
    },
    "math.geometry.parallelogram-area": {
        name: "Área de un paralelogramo",
        description: "Área a partir de una base y la altura correspondiente.",
        conditions: "b y h medidos perpendicularmente",
        variables: {
            A: { meaning: "Área" },
            b: { meaning: "Base" },
            h: { meaning: "Altura" },
        },
    },
    "math.geometry.rhombus-area": {
        name: "Área de un rombo",
        description: "Área a partir de las dos diagonales.",
        conditions: "Diagonales perpendiculares",
        variables: {
            A: { meaning: "Área" },
            d_1: { meaning: "Primera diagonal" },
            d_2: { meaning: "Segunda diagonal" },
        },
    },
    "math.geometry.kite-area": {
        name: "Área de un deltoide",
        description: "Área a partir de las dos diagonales perpendiculares.",
        conditions: "Diagonales perpendiculares",
        variables: {
            A: { meaning: "Área" },
            p: { meaning: "Primera diagonal" },
            q: { meaning: "Segunda diagonal" },
        },
    },
    "math.geometry.equilateral-triangle-area": {
        name: "Área de un triángulo equilátero",
        description: "Área de un triángulo equilátero a partir de su lado.",
        conditions: "Plano euclidiano",
        variables: {
            A: { meaning: "Área" },
            a: { meaning: "Longitud del lado" },
        },
    },
    "math.geometry.triangle-inradius": {
        name: "Inradio de un triángulo",
        description: "Área en función del inradio y el semiperímetro.",
        conditions: "r es el radio de la circunferencia inscrita; s = (a+b+c)/2",
        variables: {
            A: { meaning: "Área" },
            r: { meaning: "Radio de la circunferencia inscrita" },
            s: { meaning: "Semiperímetro" },
        },
    },
    "math.geometry.triangle-circumradius": {
        name: "Circunradio de un triángulo",
        description: "Circunradio a partir de los lados y el área.",
        conditions: "Triángulo no degenerado",
        variables: {
            R: { meaning: "Radio de la circunferencia circunscrita" },
            a: { meaning: "Lado a" },
            b: { meaning: "Lado b" },
            c: { meaning: "Lado c" },
            A: { meaning: "Área" },
        },
    },
    "math.geometry.triangle-median": {
        name: "Longitud de una mediana",
        description: "Mediana al lado a a partir de los otros dos lados.",
        conditions: "Triángulo de lados a, b, c",
        variables: {
            m_a: { meaning: "Mediana relativa al lado a" },
            a: { meaning: "Lado a" },
            b: { meaning: "Lado b" },
            c: { meaning: "Lado c" },
        },
    },
    "math.geometry.angle-bisector": {
        name: "Longitud de una bisectriz",
        description: "Bisectriz interior del ángulo opuesto al lado a.",
        conditions: "Triángulo de lados a, b, c",
        variables: {
            l_a: { meaning: "Longitud de la bisectriz" },
            a: { meaning: "Lado a" },
            b: { meaning: "Lado b" },
            c: { meaning: "Lado c" },
        },
    },
    "math.geometry.cube-volume": {
        name: "Volumen de un cubo",
        description: "Volumen de un cubo a partir de su arista.",
        conditions: "Espacio euclidiano",
        variables: {
            V: { meaning: "Volumen" },
            a: { meaning: "Longitud de la arista" },
        },
    },
    "math.geometry.cube-surface": {
        name: "Área de un cubo",
        description: "Área de un cubo a partir de su arista.",
        conditions: "Espacio euclidiano",
        variables: {
            S: { meaning: "Área de la superficie" },
            a: { meaning: "Longitud de la arista" },
        },
    },
    "math.geometry.box-volume": {
        name: "Volumen de un ortoedro",
        description: "Volumen de un paralelepípedo rectángulo.",
        conditions: "Espacio euclidiano",
        variables: {
            V: { meaning: "Volumen" },
            l: { meaning: "Longitud" },
            w: { meaning: "Anchura" },
            h: { meaning: "Altura" },
        },
    },
    "math.geometry.pyramid-volume": {
        name: "Volumen de una pirámide",
        description: "Un tercio del área de la base por la altura.",
        conditions: "Cualquier pirámide o cono",
        variables: {
            V: { meaning: "Volumen" },
            B: { meaning: "Área de la base" },
            h: { meaning: "Altura" },
        },
    },
    "math.geometry.tetrahedron-volume": {
        name: "Volumen de un tetraedro regular",
        description: "Volumen de un tetraedro regular a partir de su arista.",
        conditions: "Espacio euclidiano",
        variables: {
            V: { meaning: "Volumen" },
            a: { meaning: "Longitud de la arista" },
        },
    },
    "math.geometry.torus-volume": {
        name: "Volumen de un toro",
        description: "Volumen de un toro de radios mayor y menor.",
        conditions: "r < R",
        variables: {
            V: { meaning: "Volumen" },
            R: { meaning: "Radio mayor" },
            r: { meaning: "Radio menor" },
        },
    },
    "math.geometry.torus-surface": {
        name: "Área de un toro",
        description: "Área de un toro.",
        conditions: "r < R",
        variables: {
            S: { meaning: "Área de la superficie" },
            R: { meaning: "Radio mayor" },
            r: { meaning: "Radio menor" },
        },
    },
    "math.geometry.chord": {
        name: "Longitud de una cuerda de un círculo",
        description: "Cuerda a partir del radio y la distancia al centro.",
        conditions: "0 \\leq d < r",
        variables: {
            c: { meaning: "Longitud de la cuerda" },
            r: { meaning: "Radio" },
            d: { meaning: "Distancia al centro" },
        },
    },
    "math.geometry.arc-length": {
        name: "Longitud de arco",
        description: "Longitud de un arco de círculo con ángulo central en radianes.",
        conditions: "θ medido en radianes",
        variables: {
            s: { meaning: "Longitud de arco" },
            r: { meaning: "Radio" },
            θ: { meaning: "Ángulo central" },
        },
    },
    "math.geometry.segment-area": {
        name: "Área de un segmento circular",
        description: "Área entre una cuerda y su arco.",
        conditions: "0 \\leq \\theta \\leq 2\\pi",
        variables: {
            A: { meaning: "Área" },
            r: { meaning: "Radio" },
            θ: { meaning: "Ángulo central" },
        },
    },
    "math.geometry.cone-lateral": {
        name: "Superficie lateral de un cono",
        description: "Área lateral a partir del radio y la generatriz.",
        conditions: "Cono circular recto",
        variables: {
            S: { meaning: "Área lateral" },
            r: { meaning: "Radio de la base" },
            l: { meaning: "Generatriz" },
        },
    },
    "math.geometry.cylinder-lateral": {
        name: "Superficie lateral de un cilindro",
        description: "Área lateral de un cilindro circular recto.",
        conditions: "Cilindro circular recto",
        variables: {
            S: { meaning: "Área lateral" },
            r: { meaning: "Radio" },
            h: { meaning: "Altura" },
        },
    },
    "math.geometry.cylinder-total": {
        name: "Superficie total de un cilindro",
        description: "Área lateral más las dos bases circulares.",
        conditions: "Cilindro circular recto",
        variables: {
            S: { meaning: "Área de la superficie" },
            r: { meaning: "Radio" },
            h: { meaning: "Altura" },
        },
    },
    "math.geometry.frustum-volume": {
        name: "Volumen de un tronco de cono",
        description: "Volumen de un tronco de cono.",
        conditions: "Tronco de cono circular recto",
        variables: {
            V: { meaning: "Volumen" },
            h: { meaning: "Altura" },
            R: { meaning: "Radio inferior" },
            r: { meaning: "Radio superior" },
        },
    },
    "math.geometry.annulus-area": {
        name: "Área de un anillo",
        description: "Área entre dos círculos concéntricos.",
        conditions: "R > r",
        variables: {
            A: { meaning: "Área" },
            R: { meaning: "Radio exterior" },
            r: { meaning: "Radio interior" },
        },
    },
    "math.geometry.polygon-perimeter": {
        name: "Perímetro de un polígono regular",
        description: "Perímetro a partir del número de lados y la longitud del lado.",
        conditions: "n \\geq 3 entero",
        variables: {
            P: { meaning: "Perímetro" },
            n: { meaning: "Número de lados" },
            s: { meaning: "Longitud del lado" },
        },
    },
    "math.geometry.polygon-apothem": {
        name: "Apotema de un polígono regular",
        description: "Distancia del centro a un lado.",
        conditions: "n \\geq 3 entero",
        variables: {
            a: { meaning: "Apotema" },
            s: { meaning: "Longitud del lado" },
            n: { meaning: "Número de lados" },
        },
    },
    "math.geometry.polygon-angle-sum": {
        name: "Suma de ángulos interiores de un polígono",
        description: "Suma de ángulos interiores en radianes.",
        conditions: "n \\geq 3 entero",
        variables: {
            S: { meaning: "Suma de ángulos" },
            n: { meaning: "Número de lados" },
        },
    },
    "math.geometry.polygon-exterior": {
        name: "Ángulo exterior de un polígono regular",
        description: "Ángulo exterior de un n-gono regular.",
        conditions: "n \\geq 3 entero",
        variables: {
            θ: { meaning: "Ángulo exterior" },
            n: { meaning: "Número de lados" },
        },
    },
    "math.geometry.euler-polyhedron": {
        name: "Fórmula de Euler para poliedros",
        description: "Números de vértices, aristas y caras de un poliedro convexo.",
        conditions: "Poliedro convexo",
        variables: {
            V: { meaning: "Número de vértices" },
            E: { meaning: "Número de aristas" },
            F: { meaning: "Número de caras" },
        },
    },
    "math.geometry.right-triangle-inradius": {
        name: "Inradio de un triángulo rectángulo",
        description: "Inradio a partir de los catetos y la hipotenusa.",
        conditions: "Triángulo rectángulo de catetos a, b e hipotenusa c",
        variables: {
            r: { meaning: "Radio de la circunferencia inscrita" },
            a: { meaning: "Cateto a" },
            b: { meaning: "Cateto b" },
            c: { meaning: "Hipotenusa" },
        },
    },
    "math.geometry.ellipse-perimeter": {
        name: "Perímetro de una elipse (Ramanujan)",
        description: "Aproximación de Ramanujan de segundo orden.",
        conditions: "a \\geq b > 0; aproximación",
        variables: {
            P: { meaning: "Perímetro" },
            a: { meaning: "Semieje mayor" },
            b: { meaning: "Semieje menor" },
        },
    },
    "math.geometry.hemisphere-volume": {
        name: "Volumen de un hemisferio",
        description: "La mitad del volumen de una esfera.",
        conditions: "Espacio euclidiano",
        variables: {
            V: { meaning: "Volumen" },
            r: { meaning: "Radio" },
        },
    },
    "math.geometry.hemisphere-surface": {
        name: "Área de un hemisferio",
        description: "Superficie curva más la base plana.",
        conditions: "Hemisferio sólido",
        variables: {
            S: { meaning: "Área de la superficie" },
            r: { meaning: "Radio" },
        },
    },
    "math.trig.sum-cosine": {
        name: "Adición de ángulos (coseno)",
        description: "Coseno de una suma de ángulos.",
        conditions: "Todos los ángulos reales",
        variables: {
            α: { meaning: "Primer ángulo" },
            β: { meaning: "Segundo ángulo" },
        },
    },
    "math.trig.sum-tangent": {
        name: "Adición de ángulos (tangente)",
        description: "Tangente de una suma de ángulos.",
        conditions: "1 - \\tan\\alpha\\tan\\beta \\neq 0",
        variables: {
            α: { meaning: "Primer ángulo" },
            β: { meaning: "Segundo ángulo" },
        },
    },
    "math.trig.difference-sine": {
        name: "Diferencia de ángulos (seno)",
        description: "Seno de una diferencia de ángulos.",
        conditions: "Todos los ángulos reales",
        variables: {
            α: { meaning: "Primer ángulo" },
            β: { meaning: "Segundo ángulo" },
        },
    },
    "math.trig.difference-cosine": {
        name: "Diferencia de ángulos (coseno)",
        description: "Coseno de una diferencia de ángulos.",
        conditions: "Todos los ángulos reales",
        variables: {
            α: { meaning: "Primer ángulo" },
            β: { meaning: "Segundo ángulo" },
        },
    },
    "math.trig.sum-to-product-sin": {
        name: "Suma a producto (seno)",
        description: "Convierte una suma de senos en producto.",
        conditions: "Todos los ángulos reales",
        variables: {
            α: { meaning: "Primer ángulo" },
            β: { meaning: "Segundo ángulo" },
        },
    },
    "math.trig.sum-to-product-cos": {
        name: "Suma a producto (coseno)",
        description: "Convierte una suma de cosenos en producto.",
        conditions: "Todos los ángulos reales",
        variables: {
            α: { meaning: "Primer ángulo" },
            β: { meaning: "Segundo ángulo" },
        },
    },
    "math.trig.diff-to-product-cos": {
        name: "Diferencia a producto (coseno)",
        description: "Convierte una diferencia de cosenos en producto.",
        conditions: "Todos los ángulos reales",
        variables: {
            α: { meaning: "Primer ángulo" },
            β: { meaning: "Segundo ángulo" },
        },
    },
    "math.trig.product-sin-sin": {
        name: "Producto a suma (seno, seno)",
        description: "Expresa un producto de senos como diferencia de cosenos.",
        conditions: "Todos los ángulos reales",
        variables: {
            α: { meaning: "Primer ángulo" },
            β: { meaning: "Segundo ángulo" },
        },
    },
    "math.trig.product-cos-cos": {
        name: "Producto a suma (coseno, coseno)",
        description: "Expresa un producto de cosenos como suma de cosenos.",
        conditions: "Todos los ángulos reales",
        variables: {
            α: { meaning: "Primer ángulo" },
            β: { meaning: "Segundo ángulo" },
        },
    },
    "math.trig.sec-square": {
        name: "Identidad de la secante al cuadrado",
        description: "Relaciona tangente y secante.",
        conditions: "\\cos\\theta \\neq 0",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.csc-square": {
        name: "Identidad de la cosecante al cuadrado",
        description: "Relaciona cotangente y cosecante.",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.double-angle-tangent": {
        name: "Ángulo doble (tangente)",
        description: "Tangente del doble de un ángulo.",
        conditions: "\\tan^2\\theta \\neq 1",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.half-angle-cosine": {
        name: "Ángulo mitad (coseno)",
        description: "Coseno de la mitad de un ángulo.",
        conditions: "Rama principal, \\theta \\in [0, 2\\pi]",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.half-angle-tangent": {
        name: "Ángulo mitad (tangente)",
        description: "Tangente de la mitad de un ángulo.",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.triple-angle-sine": {
        name: "Ángulo triple (seno)",
        description: "Seno del triple de un ángulo.",
        conditions: "Todos los ángulos reales",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.triple-angle-cosine": {
        name: "Ángulo triple (coseno)",
        description: "Coseno del triple de un ángulo.",
        conditions: "Todos los ángulos reales",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.sine-squared": {
        name: "Reducción de potencia (seno al cuadrado)",
        description: "Linealiza un seno al cuadrado.",
        conditions: "Todos los ángulos reales",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.cosine-squared": {
        name: "Reducción de potencia (coseno al cuadrado)",
        description: "Linealiza un coseno al cuadrado.",
        conditions: "Todos los ángulos reales",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.arcsin-arccos": {
        name: "Arcoseno más arcocoseno",
        description: "Funciones trigonométricas inversas complementarias.",
        conditions: "-1 \\leq x \\leq 1",
        variables: {
            x: { meaning: "Argumento" },
        },
    },
    "math.trig.sin-arccos": {
        name: "Seno de un arcocoseno",
        description: "Composición de seno y arcocoseno.",
        conditions: "-1 \\leq x \\leq 1",
        variables: {
            x: { meaning: "Argumento" },
        },
    },
    "math.trig.hyperbolic-identity": {
        name: "Identidad hiperbólica de Pitágoras",
        description: "Análogo de la identidad pitagórica para funciones hiperbólicas.",
        conditions: "Todo x real",
        variables: {
            x: { meaning: "Argumento real" },
        },
    },
    "math.trig.hyperbolic-sum": {
        name: "Adición de ángulos hiperbólicos (seno)",
        description: "Seno de una suma hiperbólica.",
        conditions: "Todo x e y reales",
        variables: {
            x: { meaning: "Primer argumento" },
            y: { meaning: "Segundo argumento" },
        },
    },
    "math.trig.hyperbolic-tangent": {
        name: "Tangente hiperbólica",
        description: "Tangente en función del seno y coseno hiperbólicos.",
        conditions: "Todo x real",
        variables: {
            x: { meaning: "Argumento real" },
        },
    },
    "math.trig.cotangent-def": {
        name: "Definición de la cotangente",
        description: "Cotangente como cociente de coseno y seno.",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.secant-def": {
        name: "Definición de la secante",
        description: "Secante como recíproco del coseno.",
        conditions: "\\cos\\theta \\neq 0",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.cosecant-def": {
        name: "Definición de la cosecante",
        description: "Cosecante como recíproco del seno.",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.negative-sine": {
        name: "Simetría impar del seno",
        description: "El seno es una función impar.",
        conditions: "Todos los ángulos reales",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.negative-cosine": {
        name: "Simetría par del coseno",
        description: "El coseno es una función par.",
        conditions: "Todos los ángulos reales",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.cofunction-tangent": {
        name: "Identidad de cofunción (tangente)",
        description: "Tangente de un ángulo complementario.",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "Ángulo" },
        },
    },
    "math.trig.law-of-tangents": {
        name: "Ley de las tangentes",
        description: "Relaciona los lados de un triángulo con las tangentes de los semiángulos.",
        conditions: "Cualquier triángulo",
        variables: {
            a: { meaning: "Lado a" },
            b: { meaning: "Lado b" },
            A: { meaning: "Ángulo opuesto al lado a" },
            B: { meaning: "Ángulo opuesto al lado b" },
        },
    },
    "math.calculus.cos-derivative": {
        name: "Derivada del coseno",
        description: "Derivada de la función coseno.",
        conditions: "x en radianes",
        variables: {
            x: { meaning: "Ángulo" },
        },
    },
    "math.calculus.tan-derivative": {
        name: "Derivada de la tangente",
        description: "Derivada de la función tangente.",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "Ángulo" },
        },
    },
    "math.calculus.cot-derivative": {
        name: "Derivada de la cotangente",
        description: "Derivada de la función cotangente.",
        conditions: "\\sin x \\neq 0",
        variables: {
            x: { meaning: "Ángulo" },
        },
    },
    "math.calculus.sec-derivative": {
        name: "Derivada de la secante",
        description: "Derivada de la función secante.",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "Ángulo" },
        },
    },
    "math.calculus.csc-derivative": {
        name: "Derivada de la cosecante",
        description: "Derivada de la función cosecante.",
        conditions: "\\sin x \\neq 0",
        variables: {
            x: { meaning: "Ángulo" },
        },
    },
    "math.calculus.arcsin-derivative": {
        name: "Derivada del arcoseno",
        description: "Derivada del arcoseno.",
        conditions: "|x| < 1",
        variables: {
            x: { meaning: "Argumento" },
        },
    },
    "math.calculus.arctan-derivative": {
        name: "Derivada del arcotangente",
        description: "Derivada del arcotangente.",
        conditions: "Todo x real",
        variables: {
            x: { meaning: "Argumento" },
        },
    },
    "math.calculus.log-base-derivative": {
        name: "Derivada de un logaritmo general",
        description: "Derivada de un logaritmo de base arbitraria.",
        conditions: "x > 0, a > 0, a \\neq 1",
        variables: {
            x: { meaning: "Argumento" },
            a: { meaning: "Base" },
        },
    },
    "math.calculus.exp-base-derivative": {
        name: "Derivada de una exponencial general",
        description: "Derivada de una exponencial de base arbitraria.",
        conditions: "a > 0",
        variables: {
            a: { meaning: "Base" },
            x: { meaning: "Exponente" },
        },
    },
    "math.calculus.sqrt-derivative": {
        name: "Derivada de la raíz cuadrada",
        description: "Derivada de la raíz cuadrada principal.",
        conditions: "x > 0",
        variables: {
            x: { meaning: "Radicando" },
        },
    },
    "math.calculus.sinh-derivative": {
        name: "Derivada del seno hiperbólico",
        description: "Derivada del seno hiperbólico.",
        conditions: "Todo x real",
        variables: {
            x: { meaning: "Argumento real" },
        },
    },
    "math.calculus.cosh-derivative": {
        name: "Derivada del coseno hiperbólico",
        description: "Derivada del coseno hiperbólico.",
        conditions: "Todo x real",
        variables: {
            x: { meaning: "Argumento real" },
        },
    },
    "math.calculus.integral-sin": {
        name: "Integral del seno",
        description: "Primitiva de la función seno.",
        conditions: "x en radianes",
        variables: {
            x: { meaning: "Ángulo" },
            C: { meaning: "Constante de integración" },
        },
    },
    "math.calculus.integral-cos": {
        name: "Integral del coseno",
        description: "Primitiva de la función coseno.",
        conditions: "x en radianes",
        variables: {
            x: { meaning: "Ángulo" },
            C: { meaning: "Constante de integración" },
        },
    },
    "math.calculus.integral-exp": {
        name: "Integral de la exponencial",
        description: "Primitiva de la exponencial.",
        conditions: "Todo x real",
        variables: {
            x: { meaning: "Exponente" },
            C: { meaning: "Constante de integración" },
        },
    },
    "math.calculus.integral-reciprocal": {
        name: "Integral del recíproco",
        description: "Primitiva de uno sobre x.",
        conditions: "x \\neq 0",
        variables: {
            x: { meaning: "Variable" },
            C: { meaning: "Constante de integración" },
        },
    },
    "math.calculus.integral-sec-squared": {
        name: "Integral de la secante al cuadrado",
        description: "Primitiva de la secante al cuadrado.",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "Ángulo" },
            C: { meaning: "Constante de integración" },
        },
    },
    "math.calculus.integral-tan": {
        name: "Integral de la tangente",
        description: "Primitiva de la función tangente.",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "Ángulo" },
            C: { meaning: "Constante de integración" },
        },
    },
    "math.calculus.integral-reversal": {
        name: "Inversión de los límites de integración",
        description: "Intercambiar los límites cambia el signo.",
        conditions: "f integrable en [a, b]",
        variables: {
            a: { meaning: "Límite inferior" },
            b: { meaning: "Límite superior" },
            f: { meaning: "Integrando" },
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.newton-raphson": {
        name: "Iteración de Newton-Raphson",
        description:
            "Búsqueda de raíces con convergencia cuadrática a partir de una linealización.",
        conditions: "f derivable; f'(x_n) \\neq 0; inicio cerca de una raíz simple",
        variables: {
            "x_{n+1}": { meaning: "Siguiente iterado" },
            x_n: { meaning: "Iterado actual" },
            f: { meaning: "Función" },
            n: { meaning: "Índice de iteración" },
        },
    },
    "math.calculus.mean-value": {
        name: "Teorema del valor medio",
        description: "La pendiente media se alcanza en algún punto interior.",
        conditions: "f continua en [a, b] y derivable en (a, b)",
        variables: {
            f: { meaning: "Función" },
            c: { meaning: "Punto intermedio" },
            b: { meaning: "Extremo derecho" },
            a: { meaning: "Extremo izquierdo" },
        },
    },
    "math.calculus.rolle": {
        name: "Teorema de Rolle",
        description: "Valores iguales en los extremos fuerzan una tangente horizontal.",
        conditions: "f continua en [a, b] y derivable en (a, b)",
        variables: {
            f: { meaning: "Función" },
            a: { meaning: "Extremo izquierdo" },
            b: { meaning: "Extremo derecho" },
            c: { meaning: "Punto crítico" },
        },
    },
    "math.calculus.riemann-sum": {
        name: "Integral definida como suma de Riemann",
        description: "La integral como límite de sumas rectangulares.",
        conditions: "f integrable en [a, b]; Δx = (b-a)/n",
        variables: {
            a: { meaning: "Límite inferior" },
            b: { meaning: "Límite superior" },
            f: { meaning: "Integrando" },
            x: { meaning: "Variable" },
            n: { meaning: "Número de subintervalos" },
            i: { meaning: "Índice del subintervalo" },
            x_i: { meaning: "Punto de muestra" },
            Δ: { meaning: "Anchura del subintervalo" },
        },
    },
    "math.calculus.arc-length": {
        name: "Longitud de arco de una gráfica",
        description: "Longitud de una curva dada por y = f(x).",
        conditions: "f continuamente derivable en [a, b]",
        variables: {
            L: { meaning: "Longitud de arco" },
            a: { meaning: "Límite inferior" },
            b: { meaning: "Límite superior" },
            f: { meaning: "Curva" },
            x: { meaning: "Posición" },
        },
    },
    "math.calculus.surface-revolution": {
        name: "Superficie de revolución",
        description: "Superficie barrida al girar una curva alrededor del eje x.",
        conditions: "f \\geq 0 y continuamente derivable",
        variables: {
            S: { meaning: "Área de la superficie" },
            a: { meaning: "Límite inferior" },
            b: { meaning: "Límite superior" },
            f: { meaning: "Perfil" },
            x: { meaning: "Posición" },
        },
    },
    "math.calculus.average-value": {
        name: "Valor medio de una función",
        description: "Altura media de una función en un intervalo.",
        conditions: "a < b; f integrable",
        variables: {
            f: { meaning: "Función" },
            a: { meaning: "Límite inferior" },
            b: { meaning: "Límite superior" },
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.p-integral": {
        name: "Integral p convergente",
        description: "Valor de una integral impropia en una cola.",
        conditions: "p > 1",
        variables: {
            x: { meaning: "Variable" },
            p: { meaning: "Exponente" },
        },
    },
    "math.calculus.gaussian-integral": {
        name: "Integral gaussiana",
        description: "Área bajo la campana gaussiana estándar.",
        conditions: "Converge absolutamente",
        variables: {
            x: { meaning: "Variable" },
        },
    },
    "math.calculus.gamma-factorial": {
        name: "Función gamma en los enteros",
        description: "Extiende el factorial a la función gamma.",
        conditions: "n entero positivo",
        variables: {
            Γ: { meaning: "Función gamma" },
            n: { meaning: "Entero positivo" },
        },
    },
    "math.calculus.inverse-derivative": {
        name: "Derivada de una función inversa",
        description: "Las pendientes de una función y su inversa son recíprocas.",
        conditions: "f derivable con f'(x) \\neq 0; y = f(x)",
        variables: {
            f: { meaning: "Función invertible" },
            y: { meaning: "Valor de salida" },
            x: { meaning: "Valor de entrada" },
        },
    },
    "math.calculus.implicit-derivative": {
        name: "Derivación implícita",
        description: "Pendiente de una curva de nivel F(x, y) = 0.",
        conditions: "F derivable; F_y \\neq 0",
        variables: {
            x: { meaning: "Primera variable" },
            y: { meaning: "Segunda variable" },
            F_x: { meaning: "Derivada parcial respecto de x" },
            F_y: { meaning: "Derivada parcial respecto de y" },
        },
    },
    "math.calculus.gradient": {
        name: "Gradiente de un campo escalar",
        description: "Vector de derivadas parciales en el plano.",
        conditions: "f derivable",
        variables: {
            f: { meaning: "Campo escalar" },
            x: { meaning: "Primera coordenada" },
            y: { meaning: "Segunda coordenada" },
            i: { meaning: "Vector unitario en x" },
            j: { meaning: "Vector unitario en y" },
        },
    },
    "math.calculus.directional-derivative": {
        name: "Derivada direccional",
        description: "Tasa de cambio a lo largo de una dirección unitaria.",
        conditions: "\\lVert u \\rVert = 1; f derivable",
        variables: {
            D: { meaning: "Derivada direccional" },
            u: { meaning: "Dirección unitaria" },
            f: { meaning: "Campo escalar" },
        },
    },
    "math.calculus.divergence": {
        name: "Divergencia de un campo vectorial",
        description: "Campo escalar que mide la densidad de fuente.",
        conditions: "F continuamente derivable",
        variables: {
            F: { meaning: "Campo vectorial" },
            x: { meaning: "Primera coordenada" },
            y: { meaning: "Segunda coordenada" },
            z: { meaning: "Tercera coordenada" },
        },
    },
    "math.calculus.laplacian": {
        name: "Laplaciano",
        description: "Suma de las derivadas parciales segundas puras.",
        conditions: "f dos veces derivable",
        variables: {
            f: { meaning: "Campo escalar" },
            x: { meaning: "Primera coordenada" },
            y: { meaning: "Segunda coordenada" },
        },
    },
    "math.calculus.second-derivative-test": {
        name: "Criterio de la segunda derivada",
        description: "Determinante hessiano que clasifica puntos críticos.",
        conditions: "Punto crítico de f; D > 0 y f_{xx} > 0 es un mínimo",
        variables: {
            D: { meaning: "Discriminante" },
            "f_{xx}": { meaning: "Segunda derivada parcial respecto de x" },
            "f_{yy}": { meaning: "Segunda derivada parcial respecto de y" },
            "f_{xy}": { meaning: "Derivada parcial mixta" },
        },
    },
    "math.calculus.lagrange-multiplier": {
        name: "Condición del multiplicador de Lagrange",
        description: "Estacionariedad de un óptimo restringido.",
        conditions: "\\nabla g \\neq 0 sobre la restricción g = 0",
        variables: {
            f: { meaning: "Objetivo" },
            λ: { meaning: "Multiplicador" },
            g: { meaning: "Restricción" },
        },
    },
    "math.calculus.substitution": {
        name: "Integración por sustitución",
        description: "Invierte la regla de la cadena.",
        conditions: "g continuamente derivable",
        variables: {
            f: { meaning: "Función exterior" },
            g: { meaning: "Función interior" },
            x: { meaning: "Variable" },
            u: { meaning: "Variable de sustitución" },
        },
    },
    "math.calculus.radius-convergence": {
        name: "Radio de convergencia",
        description: "Radio a partir del cociente de coeficientes consecutivos.",
        conditions: "El límite existe; serie de potencias en x",
        variables: {
            R: { meaning: "Radio de convergencia" },
            n: { meaning: "Índice" },
            a_n: { meaning: "Coeficiente" },
            "a_{n+1}": { meaning: "Siguiente coeficiente" },
        },
    },
    "math.calculus.sin-x-limit": {
        name: "Límite trigonométrico fundamental",
        description: "El seno es asintóticamente igual a su argumento.",
        conditions: "x en radianes",
        variables: {
            x: { meaning: "Ángulo" },
        },
    },
    "math.series.sum-fourth-powers": {
        name: "Suma de las n primeras cuartas potencias",
        description: "Forma cerrada de una suma de cuartas potencias.",
        conditions: "n \\geq 1 entero",
        variables: {
            k: { meaning: "Índice" },
            n: { meaning: "Límite superior" },
        },
    },
    "math.series.binomial-sum": {
        name: "Suma de coeficientes binomiales",
        description: "Número total de subconjuntos de un conjunto de n.",
        conditions: "n \\geq 0 entero",
        variables: {
            k: { meaning: "Índice" },
            n: { meaning: "Tamaño del conjunto" },
        },
    },
    "math.series.alternating-binomial": {
        name: "Suma binomial alternada",
        description: "Se anula para todo n positivo.",
        conditions: "n \\geq 1 entero",
        variables: {
            k: { meaning: "Índice" },
            n: { meaning: "Límite superior" },
        },
    },
    "math.series.weighted-binomial": {
        name: "Suma binomial ponderada",
        description: "Número esperado de caras en lanzamientos justos, ponderado por resultados.",
        conditions: "n \\geq 1 entero",
        variables: {
            k: { meaning: "Índice" },
            n: { meaning: "Límite superior" },
        },
    },
    "math.series.squared-binomial": {
        name: "Suma de cuadrados de coeficientes binomiales",
        description: "Identidad del coeficiente binomial central.",
        conditions: "n \\geq 0 entero",
        variables: {
            k: { meaning: "Índice" },
            n: { meaning: "Límite superior" },
        },
    },
    "math.series.vandermonde": {
        name: "Convolución de Vandermonde",
        description: "Elección de r elementos de dos conjuntos reunidos.",
        conditions: "Enteros no negativos; los términos fuera del rango se anulan",
        variables: {
            k: { meaning: "Índice de reparto" },
            m: { meaning: "Tamaño del primer conjunto" },
            n: { meaning: "Tamaño del segundo conjunto" },
            r: { meaning: "Elementos elegidos" },
        },
    },
    "math.series.ln": {
        name: "Serie del logaritmo",
        description: "Serie de Mercator del logaritmo natural.",
        conditions: "-1 < x \\leq 1",
        variables: {
            x: { meaning: "Desplazamiento del argumento" },
            n: { meaning: "Índice" },
        },
    },
    "math.series.arctan": {
        name: "Serie del arcotangente",
        description: "Serie de Gregory del arcotangente.",
        conditions: "|x| \\leq 1",
        variables: {
            x: { meaning: "Argumento" },
            n: { meaning: "Índice" },
        },
    },
    "math.series.geometric-derivative": {
        name: "Derivada de la serie geométrica",
        description: "Serie geométrica derivada.",
        conditions: "|x| < 1",
        variables: {
            n: { meaning: "Índice" },
            x: { meaning: "Razón" },
        },
    },
    "math.series.binomial": {
        name: "Serie binomial",
        description: "Desarrollo binomial generalizado para exponentes reales.",
        conditions: "|x| < 1 para α no entero",
        variables: {
            x: { meaning: "Argumento" },
            α: { meaning: "Exponente" },
            n: { meaning: "Índice" },
        },
    },
    "math.series.cosh": {
        name: "Serie del coseno hiperbólico",
        description: "Serie de Maclaurin del coseno hiperbólico.",
        conditions: "Todo x real",
        variables: {
            x: { meaning: "Argumento" },
            n: { meaning: "Índice" },
        },
    },
    "math.series.sinh": {
        name: "Serie del seno hiperbólico",
        description: "Serie de Maclaurin del seno hiperbólico.",
        conditions: "Todo x real",
        variables: {
            x: { meaning: "Argumento" },
            n: { meaning: "Índice" },
        },
    },
    "math.series.leibniz-pi": {
        name: "Serie de Leibniz para pi",
        description: "Serie alternada de recíprocos impares.",
        conditions: "Condicionalmente convergente",
        variables: {
            n: { meaning: "Índice" },
        },
    },
    "math.series.telescoping": {
        name: "Serie telescópica",
        description: "Una serie que colapsa a un único término límite.",
        conditions: "Converge absolutamente",
        variables: {
            n: { meaning: "Índice" },
        },
    },
    "math.series.odd-reciprocal-squares": {
        name: "Inversos de cuadrados impares",
        description: "Los cuadrados de recíprocos impares suman pi al cuadrado sobre ocho.",
        conditions: "Converge absolutamente",
        variables: {
            n: { meaning: "Índice" },
        },
    },
    "math.series.zeta-four": {
        name: "Inversos de cuartas potencias",
        description: "Valor de la función zeta de Riemann en cuatro.",
        conditions: "Converge absolutamente",
        variables: {
            n: { meaning: "Índice" },
        },
    },
    "math.series.ratio-test": {
        name: "Criterio del cociente",
        description: "Converge absolutamente si L < 1 y diverge si L > 1.",
        conditions: "El límite existe; a_n \\neq 0 a partir de cierto índice",
        variables: {
            L: { meaning: "Límite de los cocientes" },
            n: { meaning: "Índice" },
            "a_{n+1}": { meaning: "Siguiente término" },
            a_n: { meaning: "Término actual" },
        },
    },
    "math.series.root-test": {
        name: "Criterio de la raíz",
        description: "Converge absolutamente si L < 1 y diverge si L > 1.",
        conditions: "El límite existe",
        variables: {
            L: { meaning: "Límite de las raíces" },
            n: { meaning: "Índice" },
            a_n: { meaning: "Término" },
        },
    },
    "math.series.p-series": {
        name: "Serie p",
        description: "Converge exactamente cuando el exponente supera uno.",
        conditions: "Converge si y solo si p > 1",
        variables: {
            n: { meaning: "Índice" },
            p: { meaning: "Exponente" },
        },
    },
    "math.series.alternating-estimate": {
        name: "Resto de la serie alternada",
        description: "El error de truncamiento está acotado por el primer término omitido.",
        conditions: "a_n positivo y decreciente hacia cero",
        variables: {
            S: { meaning: "Suma de la serie" },
            S_n: { meaning: "Suma parcial" },
            n: { meaning: "Número de términos" },
            "a_{n+1}": { meaning: "Primer término omitido" },
        },
    },
    "math.series.telescoping-partial": {
        name: "Suma telescópica parcial",
        description: "Suma finita de recíprocos de productos consecutivos.",
        conditions: "n \\geq 1 entero",
        variables: {
            k: { meaning: "Índice" },
            n: { meaning: "Límite superior" },
        },
    },
    "math.series.arithmetico-geometric": {
        name: "Suma aritmético-geométrica",
        description: "Suma un factor lineal por un término geométrico.",
        conditions: "r \\neq 1",
        variables: {
            k: { meaning: "Índice" },
            n: { meaning: "Límite superior" },
            r: { meaning: "Razón" },
        },
    },
    "math.series.wallis": {
        name: "Producto de Wallis",
        description: "Producto infinito que converge a pi medios.",
        conditions: "Converge",
        variables: {
            n: { meaning: "Índice" },
        },
    },
    "math.series.alternating-harmonic": {
        name: "Serie armónica alternada",
        description: "Serie condicionalmente convergente igual a log dos.",
        conditions: "Condicionalmente convergente",
        variables: {
            n: { meaning: "Índice" },
        },
    },
    "math.probability.empty-event": {
        name: "Probabilidad del evento vacío",
        description: "El evento imposible tiene probabilidad cero.",
        conditions: "Axiomas de Kolmogórov",
        variables: {
            P: { meaning: "Probabilidad" },
        },
    },
    "math.probability.unit-bound": {
        name: "Cota superior de la probabilidad",
        description: "Ningún evento supera la certeza.",
        conditions: "Axiomas de Kolmogórov",
        variables: {
            P: { meaning: "Probabilidad" },
            A: { meaning: "Evento" },
        },
    },
    "math.probability.difference": {
        name: "Probabilidad de una diferencia de conjuntos",
        description: "Elimina la intersección de un evento.",
        conditions: "Cualquier evento",
        variables: {
            P: { meaning: "Probabilidad" },
            A: { meaning: "Primer evento" },
            B: { meaning: "Segundo evento" },
        },
    },
    "math.probability.independence": {
        name: "Independencia de eventos",
        description: "Define la independencia estocástica.",
        conditions: "Se cumple por definición cuando A y B son independientes",
        variables: {
            P: { meaning: "Probabilidad" },
            A: { meaning: "Primer evento" },
            B: { meaning: "Segundo evento" },
        },
    },
    "math.probability.variance-identity": {
        name: "Varianza en función de los momentos",
        description: "Segundo momento menos la media al cuadrado.",
        conditions: "Segundo momento finito",
        variables: {
            X: { meaning: "Variable aleatoria" },
            E: { meaning: "Valor esperado" },
        },
    },
    "math.probability.standard-deviation": {
        name: "Desviación estándar",
        description: "Raíz cuadrada de la varianza.",
        conditions: "Varianza finita",
        variables: {
            σ: { meaning: "Desviación estándar" },
            X: { meaning: "Variable aleatoria" },
        },
    },
    "math.probability.covariance": {
        name: "Covarianza",
        description: "Producto esperado de desviaciones centradas.",
        conditions: "Segundos momentos finitos",
        variables: {
            X: { meaning: "Primera variable" },
            Y: { meaning: "Segunda variable" },
            μ: { meaning: "Media" },
            E: { meaning: "Valor esperado" },
        },
    },
    "math.probability.correlation": {
        name: "Coeficiente de correlación",
        description: "Covarianza normalizada en [-1, 1].",
        conditions: "\\sigma_X > 0, \\sigma_Y > 0",
        variables: {
            ρ: { meaning: "Correlación" },
            X: { meaning: "Primera variable" },
            Y: { meaning: "Segunda variable" },
            σ: { meaning: "Desviación estándar" },
        },
    },
    "math.probability.geometric": {
        name: "Distribución geométrica",
        description: "Ensayos hasta el primer éxito.",
        conditions: "0 < p \\leq 1; k \\geq 1 entero",
        variables: {
            X: { meaning: "Variable aleatoria" },
            k: { meaning: "Número de ensayo" },
            p: { meaning: "Probabilidad de éxito" },
        },
    },
    "math.probability.negative-binomial": {
        name: "Distribución binomial negativa",
        description: "Ensayos hasta el r-ésimo éxito.",
        conditions: "0 < p \\leq 1; k \\geq r enteros",
        variables: {
            X: { meaning: "Variable aleatoria" },
            k: { meaning: "Número total de ensayos" },
            r: { meaning: "Éxitos requeridos" },
            p: { meaning: "Probabilidad de éxito" },
        },
    },
    "math.probability.hypergeometric": {
        name: "Distribución hipergeométrica",
        description: "Éxitos al muestrear sin reemplazo.",
        conditions: "0 \\leq k \\leq K; n-k \\leq N-K",
        variables: {
            X: { meaning: "Variable aleatoria" },
            k: { meaning: "Éxitos observados" },
            K: { meaning: "Éxitos en la población" },
            N: { meaning: "Tamaño de la población" },
            n: { meaning: "Tamaño de la muestra" },
        },
    },
    "math.probability.exponential-cdf": {
        name: "Función de distribución exponencial",
        description: "Distribución acumulada de un tiempo de espera.",
        conditions: "\\lambda > 0, x \\geq 0",
        variables: {
            F: { meaning: "Función de distribución" },
            x: { meaning: "Tiempo" },
            λ: { meaning: "Tasa" },
        },
    },
    "math.probability.standardize": {
        name: "Estandarización",
        description: "Transforma una variable normal en normal estándar.",
        conditions: "\\sigma > 0",
        variables: {
            Z: { meaning: "Puntuación típica" },
            X: { meaning: "Variable aleatoria" },
            μ: { meaning: "Media" },
            σ: { meaning: "Desviación estándar" },
        },
    },
    "math.probability.uniform-mean": {
        name: "Media de una variable uniforme",
        description: "Centro de un intervalo uniforme.",
        conditions: "a < b",
        variables: {
            E: { meaning: "Valor esperado" },
            X: { meaning: "Variable aleatoria" },
            a: { meaning: "Cota inferior" },
            b: { meaning: "Cota superior" },
        },
    },
    "math.probability.uniform-variance": {
        name: "Varianza de una variable uniforme",
        description: "Dispersión de una distribución uniforme.",
        conditions: "a < b",
        variables: {
            X: { meaning: "Variable aleatoria" },
            a: { meaning: "Cota inferior" },
            b: { meaning: "Cota superior" },
        },
    },
    "math.probability.binomial-mean": {
        name: "Media de una variable binomial",
        description: "Éxitos esperados en n ensayos.",
        conditions: "0 \\leq p \\leq 1",
        variables: {
            E: { meaning: "Valor esperado" },
            X: { meaning: "Variable aleatoria" },
            n: { meaning: "Número de ensayos" },
            p: { meaning: "Probabilidad de éxito" },
        },
    },
    "math.probability.binomial-variance": {
        name: "Varianza de una variable binomial",
        description: "Dispersión de una distribución binomial.",
        conditions: "0 \\leq p \\leq 1",
        variables: {
            X: { meaning: "Variable aleatoria" },
            n: { meaning: "Número de ensayos" },
            p: { meaning: "Probabilidad de éxito" },
        },
    },
    "math.probability.poisson-mean": {
        name: "Media de una variable de Poisson",
        description: "El número esperado es igual a la tasa.",
        conditions: "\\lambda > 0",
        variables: {
            E: { meaning: "Valor esperado" },
            X: { meaning: "Variable aleatoria" },
            λ: { meaning: "Tasa media" },
        },
    },
    "math.probability.poisson-variance": {
        name: "Varianza de una variable de Poisson",
        description: "La varianza del conteo es igual a la tasa.",
        conditions: "\\lambda > 0",
        variables: {
            X: { meaning: "Variable aleatoria" },
            λ: { meaning: "Tasa media" },
        },
    },
    "math.probability.memoryless": {
        name: "Falta de memoria",
        description: "La distribución exponencial olvida el pasado.",
        conditions: "X distribuida exponencialmente",
        variables: {
            P: { meaning: "Probabilidad" },
            X: { meaning: "Tiempo de espera" },
            s: { meaning: "Tiempo transcurrido" },
            t: { meaning: "Tiempo adicional" },
        },
    },
    "math.probability.total-expectation": {
        name: "Ley del valor esperado total",
        description: "Valor esperado iterado sobre una variable condicionante.",
        conditions: "X integrable",
        variables: {
            E: { meaning: "Valor esperado" },
            X: { meaning: "Variable aleatoria" },
            Y: { meaning: "Variable condicionante" },
        },
    },
    "math.probability.cdf-definition": {
        name: "Función de distribución acumulada",
        description: "Probabilidad de que una variable no supere x.",
        conditions: "Monótona, continua por la derecha, límites 0 y 1",
        variables: {
            F: { meaning: "Función de distribución" },
            x: { meaning: "Umbral" },
            P: { meaning: "Probabilidad" },
            X: { meaning: "Variable aleatoria" },
        },
    },
    "math.combinatorics.factorial-recurrence": {
        name: "Recurrencia del factorial",
        description: "Reduce un factorial al anterior.",
        conditions: "n \\geq 1 entero",
        variables: {
            n: { meaning: "Entero positivo" },
        },
    },
    "math.combinatorics.binomial-symmetry": {
        name: "Simetría de los coeficientes binomiales",
        description: "Elegir k equivale a elegir el complemento.",
        conditions: "0 \\leq k \\leq n enteros",
        variables: {
            n: { meaning: "Número total de elementos" },
            k: { meaning: "Elementos elegidos" },
        },
    },
    "math.combinatorics.pascal": {
        name: "Regla de Pascal",
        description: "Construye cada coeficiente a partir de la fila superior.",
        conditions: "1 \\leq k \\leq n-1 enteros",
        variables: {
            n: { meaning: "Fila" },
            k: { meaning: "Posición en la fila" },
        },
    },
    "math.combinatorics.multinomial": {
        name: "Coeficiente multinomial",
        description: "Número de formas de repartir n elementos en m grupos etiquetados.",
        conditions: "k_1 + k_2 + \\cdots + k_m = n",
        variables: {
            n: { meaning: "Número total de elementos" },
            k_1: { meaning: "Tamaño del primer grupo" },
            k_2: { meaning: "Tamaño del segundo grupo" },
            k_m: { meaning: "Tamaño del último grupo" },
            m: { meaning: "Número de grupos" },
        },
    },
    "math.combinatorics.circular-permutations": {
        name: "Permutaciones circulares",
        description: "Ordenaciones de n elementos distintos en círculo.",
        conditions: "n \\geq 1 entero; rotaciones identificadas",
        variables: {
            n: { meaning: "Número de elementos" },
        },
    },
    "math.combinatorics.derangements": {
        name: "Desarreglos",
        description: "Permutaciones sin punto fijo.",
        conditions: "n \\geq 0 entero",
        variables: {
            D_n: { meaning: "Número de desarreglos" },
            n: { meaning: "Número de elementos" },
            k: { meaning: "Índice" },
        },
    },
    "math.combinatorics.derangement-recurrence": {
        name: "Recurrencia de los desarreglos",
        description: "Número recursivo de permutaciones sin punto fijo.",
        conditions: "n \\geq 2 entero; D_1 = 0, D_2 = 1",
        variables: {
            D_n: { meaning: "Número de desarreglos" },
            n: { meaning: "Número de elementos" },
        },
    },
    "math.combinatorics.stars-bars": {
        name: "Estrellas y barras",
        description: "Repartos de n objetos idénticos en k cajas.",
        conditions: "n \\geq 0 y k \\geq 1 enteros",
        variables: {
            n: { meaning: "Elementos" },
            k: { meaning: "Cajas" },
        },
    },
    "math.combinatorics.subsets": {
        name: "Número de subconjuntos",
        description: "Número de todos los subconjuntos de un conjunto de n.",
        conditions: "n \\geq 0 entero",
        variables: {
            n: { meaning: "Tamaño del conjunto" },
        },
    },
    "math.combinatorics.stirling-second": {
        name: "Números de Stirling de segunda especie",
        description: "Particiones de un conjunto de n en k bloques no vacíos.",
        conditions: "0 \\leq k \\leq n enteros",
        variables: {
            S: { meaning: "Número de Stirling" },
            n: { meaning: "Tamaño del conjunto" },
            k: { meaning: "Bloques" },
            j: { meaning: "Índice" },
        },
    },
    "math.combinatorics.catalan": {
        name: "Número de Catalan",
        description: "Cuenta cadenas de paréntesis equilibradas y muchas otras estructuras.",
        conditions: "n \\geq 0 entero",
        variables: {
            C_n: { meaning: "Número de Catalan" },
            n: { meaning: "Orden" },
        },
    },
    "math.combinatorics.fibonacci": {
        name: "Recurrencia de Fibonacci",
        description: "Cada término es la suma de los dos anteriores.",
        conditions: "n \\geq 2 entero; F_0 = 0, F_1 = 1",
        variables: {
            F_n: { meaning: "Término de Fibonacci" },
            n: { meaning: "Índice" },
        },
    },
    "math.combinatorics.binet": {
        name: "Fórmula de Binet",
        description: "Forma cerrada de los números de Fibonacci.",
        conditions: "n \\geq 0 entero; φ = (1+√5)/2",
        variables: {
            F_n: { meaning: "Término de Fibonacci" },
            φ: { meaning: "Número áureo" },
            n: { meaning: "Índice" },
        },
    },
    "math.combinatorics.hockey-stick": {
        name: "Identidad del palo de hockey",
        description: "Una columna del triángulo de Pascal suma la entrada siguiente.",
        conditions: "0 \\leq r \\leq n enteros",
        variables: {
            i: { meaning: "Índice" },
            r: { meaning: "Índice inferior fijo" },
            n: { meaning: "Límite superior" },
        },
    },
    "math.combinatorics.binomial-ratio": {
        name: "Cociente de coeficientes binomiales",
        description: "Relaciona coeficientes binomiales vecinos.",
        conditions: "1 \\leq k \\leq n enteros",
        variables: {
            n: { meaning: "Número total de elementos" },
            k: { meaning: "Elementos elegidos" },
        },
    },
    "math.combinatorics.handshake": {
        name: "Lema del apretón de manos",
        description: "Número de pares no ordenados entre n elementos.",
        conditions: "n \\geq 2 entero",
        variables: {
            n: { meaning: "Número de personas" },
        },
    },
    "math.combinatorics.inclusion-exclusion": {
        name: "Inclusión-exclusión (dos conjuntos)",
        description: "Cardinal de una unión de dos conjuntos.",
        conditions: "Conjuntos finitos",
        variables: {
            A: { meaning: "Primer conjunto" },
            B: { meaning: "Segundo conjunto" },
        },
    },
    "math.combinatorics.bell-recurrence": {
        name: "Recurrencia de los números de Bell",
        description: "Cuenta las particiones de un conjunto de tamaño n+1.",
        conditions: "n \\geq 0 entero; B_0 = 1",
        variables: {
            B: { meaning: "Número de Bell" },
            n: { meaning: "Tamaño del conjunto" },
            k: { meaning: "Índice" },
        },
    },
    "math.linalg.det-2x2": {
        name: "Determinante de una matriz 2x2",
        description: "Factor de área con signo de una transformación lineal plana.",
        conditions: "Matriz cuadrada sobre un campo",
        variables: {
            a: { meaning: "Entrada superior izquierda" },
            b: { meaning: "Entrada superior derecha" },
            c: { meaning: "Entrada inferior izquierda" },
            d: { meaning: "Entrada inferior derecha" },
        },
    },
    "math.linalg.inverse-2x2": {
        name: "Inversa de una matriz 2x2",
        description: "Forma cerrada de la inversa de una matriz 2x2.",
        conditions: "ad - bc \\neq 0",
        variables: {
            A: { meaning: "Matriz" },
            a: { meaning: "Entrada superior izquierda" },
            b: { meaning: "Entrada superior derecha" },
            c: { meaning: "Entrada inferior izquierda" },
            d: { meaning: "Entrada inferior derecha" },
        },
    },
    "math.linalg.eigen-equation": {
        name: "Ecuación de valores propios",
        description: "Un vector solo es escalado por la matriz.",
        conditions: "v \\neq 0",
        variables: {
            A: { meaning: "Matriz" },
            v: { meaning: "Autovector" },
            λ: { meaning: "Valor propio" },
        },
    },
    "math.linalg.characteristic": {
        name: "Polinomio característico",
        description: "Los valores propios son raíces de este determinante.",
        conditions: "Matriz cuadrada A",
        variables: {
            A: { meaning: "Matriz" },
            λ: { meaning: "Valor propio" },
            I: { meaning: "Matriz identidad" },
        },
    },
    "math.linalg.trace": {
        name: "Traza de una matriz",
        description: "Suma de las entradas diagonales.",
        conditions: "Matriz cuadrada",
        variables: {
            A: { meaning: "Matriz" },
            i: { meaning: "Índice diagonal" },
            "a_{ii}": { meaning: "Entrada diagonal" },
        },
    },
    "math.linalg.det-product": {
        name: "Determinante de un producto",
        description: "El determinante es multiplicativo.",
        conditions: "Matrices cuadradas del mismo tamaño",
        variables: {
            A: { meaning: "Primera matriz" },
            B: { meaning: "Segunda matriz" },
        },
    },
    "math.linalg.det-inverse": {
        name: "Determinante de una inversa",
        description: "Invertir una matriz invierte su determinante.",
        conditions: "\\det(A) \\neq 0",
        variables: {
            A: { meaning: "Matriz invertible" },
        },
    },
    "math.linalg.det-transpose": {
        name: "Determinante de una transpuesta",
        description: "La trasposición conserva el determinante.",
        conditions: "Matriz cuadrada",
        variables: {
            A: { meaning: "Matriz cuadrada" },
        },
    },
    "math.linalg.rank-nullity": {
        name: "Teorema del rango",
        description: "Las dimensiones de la imagen y el núcleo llenan el dominio.",
        conditions: "A es una matriz de n columnas",
        variables: {
            A: { meaning: "Aplicación lineal" },
            n: { meaning: "Dimensión del dominio" },
        },
    },
    "math.linalg.cramer": {
        name: "Regla de Cramer",
        description: "Resuelve un sistema lineal cuadrado con determinantes.",
        conditions: "\\det(A) \\neq 0",
        variables: {
            x_i: { meaning: "Componente de la solución" },
            A_i: { meaning: "Matriz con columna reemplazada" },
            A: { meaning: "Matriz de coeficientes" },
        },
    },
    "math.linalg.diagonalization": {
        name: "Diagonalización",
        description: "Factoriza una matriz diagonalizable en datos propios.",
        conditions: "A tiene una base de vectores propios",
        variables: {
            A: { meaning: "Matriz" },
            P: { meaning: "Matriz de vectores propios" },
            D: { meaning: "Matriz diagonal de valores propios" },
        },
    },
    "math.linalg.eigen-sum": {
        name: "Suma de valores propios",
        description: "Los valores propios suman la traza.",
        conditions: "Matriz cuadrada con multiplicidad algebraica",
        variables: {
            i: { meaning: "Índice" },
            n: { meaning: "Tamaño de la matriz" },
            λ: { meaning: "Valor propio" },
            A: { meaning: "Matriz" },
        },
    },
    "math.linalg.eigen-product": {
        name: "Producto de valores propios",
        description: "Los valores propios multiplican al determinante.",
        conditions: "Matriz cuadrada con multiplicidad algebraica",
        variables: {
            i: { meaning: "Índice" },
            n: { meaning: "Tamaño de la matriz" },
            λ: { meaning: "Valor propio" },
            A: { meaning: "Matriz" },
        },
    },
    "math.linalg.cayley-hamilton": {
        name: "Teorema de Cayley-Hamilton",
        description: "Toda matriz anula su propio polinomio característico.",
        conditions: "Matriz cuadrada sobre un campo",
        variables: {
            p: { meaning: "Polinomio característico" },
            A: { meaning: "Matriz" },
        },
    },
    "math.linalg.rank-product": {
        name: "Rango de un producto",
        description: "La multiplicación no puede aumentar el rango.",
        conditions: "Formas compatibles",
        variables: {
            A: { meaning: "Primera matriz" },
            B: { meaning: "Segunda matriz" },
        },
    },
    "math.linalg.lu": {
        name: "Descomposición LU",
        description: "Factoriza una matriz en partes triangulares inferior y superior.",
        conditions: "Menores principales dominantes no nulos (sin pivoteo)",
        variables: {
            A: { meaning: "Matriz" },
            L: { meaning: "Matriz triangular inferior" },
            U: { meaning: "Matriz triangular superior" },
        },
    },
    "math.linalg.svd": {
        name: "Descomposición en valores singulares",
        description: "Factores ortogonales con una diagonal de valores singulares.",
        conditions: "Matriz real o compleja; U y V ortogonales",
        variables: {
            A: { meaning: "Matriz" },
            U: { meaning: "Vectores singulares por la izquierda" },
            Σ: { meaning: "Matriz de valores singulares" },
            V: { meaning: "Vectores singulares por la derecha" },
        },
    },
    "math.linalg.positive-definite": {
        name: "Definida positiva",
        description: "Una matriz simétrica es definida positiva cuando esto se cumple.",
        conditions: "x \\neq 0; todos los valores propios positivos",
        variables: {
            x: { meaning: "Vector no nulo" },
            A: { meaning: "Matriz simétrica" },
        },
    },
    "math.linalg.det-triangular": {
        name: "Determinante de una matriz triangular",
        description: "El determinante es el producto de la diagonal.",
        conditions: "Matriz triangular superior 2x2",
        variables: {
            a: { meaning: "Primera entrada diagonal" },
            b: { meaning: "Entrada fuera de la diagonal" },
            c: { meaning: "Segunda entrada diagonal" },
        },
    },
    "math.linalg.trace-product": {
        name: "Propiedad cíclica de la traza",
        description: "La traza es invariante bajo permutación cíclica.",
        conditions: "Formas compatibles para que ambos productos sean cuadrados",
        variables: {
            A: { meaning: "Primera matriz" },
            B: { meaning: "Segunda matriz" },
        },
    },
    "math.linalg.adjugate": {
        name: "Inversa mediante la adjunta",
        description: "Inversa mediante la matriz adjunta.",
        conditions: "\\det(A) \\neq 0",
        variables: {
            A: { meaning: "Matriz invertible" },
        },
    },
    "math.linalg.qr": {
        name: "Descomposición QR",
        description: "Factoriza una matriz en partes ortogonal y triangular.",
        conditions: "A tiene rango de columna completo",
        variables: {
            A: { meaning: "Matriz" },
            Q: { meaning: "Matriz ortogonal" },
            R: { meaning: "Matriz triangular superior" },
        },
    },
    "math.matrices.addition": {
        name: "Suma de matrices",
        description: "Las entradas se suman componente a componente.",
        conditions: "A y B de igual forma",
        variables: {
            A: { meaning: "Primera matriz" },
            B: { meaning: "Segunda matriz" },
            i: { meaning: "Índice de fila" },
            j: { meaning: "Índice de columna" },
            "a_{ij}": { meaning: "Entrada de A" },
            "b_{ij}": { meaning: "Entrada de B" },
        },
    },
    "math.matrices.multiplication": {
        name: "Multiplicación de matrices",
        description: "Las filas de la primera matriz se encuentran con las columnas de la segunda.",
        conditions: "Columnas de A iguales a filas de B",
        variables: {
            A: { meaning: "Primera matriz" },
            B: { meaning: "Segunda matriz" },
            i: { meaning: "Índice de fila" },
            j: { meaning: "Índice de columna" },
            k: { meaning: "Índice de suma" },
            "a_{ik}": { meaning: "Entrada de A" },
            "b_{kj}": { meaning: "Entrada de B" },
        },
    },
    "math.matrices.transpose-product": {
        name: "Transpuesta de un producto",
        description: "La trasposición invierte el orden de los factores.",
        conditions: "Formas compatibles",
        variables: {
            A: { meaning: "Primera matriz" },
            B: { meaning: "Segunda matriz" },
        },
    },
    "math.matrices.inverse-product": {
        name: "Inversa de un producto",
        description: "La inversión invierte el orden de los factores.",
        conditions: "A y B invertibles",
        variables: {
            A: { meaning: "Primera matriz" },
            B: { meaning: "Segunda matriz" },
        },
    },
    "math.matrices.rotation": {
        name: "Matriz de rotación",
        description: "Rotación en sentido antihorario en el plano.",
        conditions: "θ medido en radianes",
        variables: {
            R: { meaning: "Matriz de rotación" },
            θ: { meaning: "Ángulo de rotación" },
        },
    },
    "math.matrices.commutator": {
        name: "Conmutador de matrices",
        description: "Mide el fallo de conmutación.",
        conditions: "Matrices cuadradas del mismo tamaño",
        variables: {
            A: { meaning: "Primera matriz" },
            B: { meaning: "Segunda matriz" },
        },
    },
    "math.matrices.orthogonal": {
        name: "Matriz ortogonal",
        description: "Las columnas forman una base ortonormal.",
        conditions: "Matriz real cuadrada",
        variables: {
            Q: { meaning: "Matriz ortogonal" },
            I: { meaning: "Matriz identidad" },
        },
    },
    "math.matrices.symmetric": {
        name: "Matriz simétrica",
        description: "Una matriz igual a su transpuesta.",
        conditions: "Matriz cuadrada",
        variables: {
            A: { meaning: "Matriz" },
        },
    },
    "math.matrices.skew-symmetric": {
        name: "Matriz antisimétrica",
        description: "Una matriz igual al negativo de su transpuesta.",
        conditions: "Matriz cuadrada; entradas diagonales nulas",
        variables: {
            A: { meaning: "Matriz" },
        },
    },
    "math.matrices.idempotent": {
        name: "Matriz idempotente",
        description: "Una proyección es igual a su propio cuadrado.",
        conditions: "Matriz cuadrada",
        variables: {
            A: { meaning: "Matriz" },
        },
    },
    "math.matrices.nilpotent": {
        name: "Matriz nilpotente",
        description: "Alguna potencia de la matriz se anula.",
        conditions: "k entero positivo",
        variables: {
            A: { meaning: "Matriz" },
            k: { meaning: "Índice de nilpotencia" },
        },
    },
    "math.matrices.diagonal-power": {
        name: "Potencia de una matriz diagonal",
        description: "Elevar una matriz diagonal a una potencia eleva cada entrada.",
        conditions: "k entero no negativo",
        variables: {
            D: { meaning: "Matriz diagonal" },
            k: { meaning: "Exponente" },
            d_1: { meaning: "Primera entrada diagonal" },
            d_n: { meaning: "Última entrada diagonal" },
            n: { meaning: "Tamaño de la matriz" },
        },
    },
    "math.matrices.frobenius-norm": {
        name: "Norma de Frobenius",
        description: "Norma euclidiana de las entradas.",
        conditions: "Cualquier matriz real o compleja",
        variables: {
            A: { meaning: "Matriz" },
            i: { meaning: "Índice de fila" },
            j: { meaning: "Índice de columna" },
            "a_{ij}": { meaning: "Entrada de la matriz" },
        },
    },
    "math.matrices.vandermonde-determinant": {
        name: "Determinante de Vandermonde",
        description: "El determinante se anula cuando dos nodos coinciden.",
        conditions: "Nodos distintos dan determinante no nulo",
        variables: {
            x_1: { meaning: "Primer nodo" },
            x_2: { meaning: "Segundo nodo" },
            x_3: { meaning: "Tercer nodo" },
            i: { meaning: "Índice de fila" },
            j: { meaning: "Índice de columna" },
        },
    },
    "math.vectors.dot-components": {
        name: "Producto escalar (componentes)",
        description: "Producto escalar a partir de coordenadas.",
        conditions: "Vectores de igual dimensión",
        variables: {
            a: { meaning: "Primer vector" },
            b: { meaning: "Segundo vector" },
            i: { meaning: "Índice" },
            n: { meaning: "Dimensión" },
            a_i: { meaning: "Componente de a" },
            b_i: { meaning: "Componente de b" },
        },
    },
    "math.vectors.dot-geometric": {
        name: "Producto escalar (geométrico)",
        description: "Producto escalar a partir de longitudes y ángulo.",
        conditions: "Espacio euclidiano",
        variables: {
            a: { meaning: "Primer vector" },
            b: { meaning: "Segundo vector" },
            θ: { meaning: "Ángulo entre ellos" },
        },
    },
    "math.vectors.cross-magnitude": {
        name: "Módulo del producto vectorial",
        description: "Área del paralelogramo generado por dos vectores.",
        conditions: "Espacio euclidiano tridimensional",
        variables: {
            a: { meaning: "Primer vector" },
            b: { meaning: "Segundo vector" },
            θ: { meaning: "Ángulo entre ellos" },
        },
    },
    "math.vectors.triple-product": {
        name: "Producto mixto",
        description: "Volumen con signo del paralelepípedo.",
        conditions: "Espacio euclidiano tridimensional",
        variables: {
            a: { meaning: "Primer vector" },
            b: { meaning: "Segundo vector" },
            c: { meaning: "Tercer vector" },
        },
    },
    "math.vectors.norm": {
        name: "Norma euclidiana",
        description: "Longitud inducida por el producto escalar.",
        conditions: "Espacio euclidiano",
        variables: {
            a: { meaning: "Vector" },
            i: { meaning: "Índice" },
            n: { meaning: "Dimensión" },
            a_i: { meaning: "Componente" },
        },
    },
    "math.vectors.unit": {
        name: "Vector unitario",
        description: "Normaliza un vector a longitud unitaria.",
        conditions: "u \\neq 0",
        variables: {
            u: { meaning: "Vector" },
        },
    },
    "math.vectors.addition": {
        name: "Suma de vectores",
        description: "Los vectores se suman componente a componente.",
        conditions: "Vectores de igual dimensión",
        variables: {
            a: { meaning: "Primer vector" },
            b: { meaning: "Segundo vector" },
            i: { meaning: "Índice de componente" },
        },
    },
    "math.vectors.scalar-multiplication": {
        name: "Multiplicación por un escalar",
        description: "Un escalar escala cada componente.",
        conditions: "Cualquier escalar y vector",
        variables: {
            λ: { meaning: "Escalar" },
            a: { meaning: "Vector" },
            i: { meaning: "Índice de componente" },
        },
    },
    "math.vectors.projection": {
        name: "Proyección vectorial",
        description: "Componente de v a lo largo de u.",
        conditions: "u \\neq 0",
        variables: {
            u: { meaning: "Vector dirección" },
            v: { meaning: "Vector proyectado" },
        },
    },
    "math.vectors.perpendicular": {
        name: "Criterio de ortogonalidad",
        description: "Producto escalar nulo significa ortogonal.",
        conditions: "Vectores no nulos para el recíproco",
        variables: {
            a: { meaning: "Primer vector" },
            b: { meaning: "Segundo vector" },
        },
    },
    "math.vectors.distributive": {
        name: "Distributividad del producto escalar",
        description: "El producto escalar es lineal en su segundo argumento.",
        conditions: "Vectores de igual dimensión",
        variables: {
            a: { meaning: "Primer vector" },
            b: { meaning: "Segundo vector" },
            c: { meaning: "Tercer vector" },
        },
    },
    "math.vectors.distance": {
        name: "Distancia entre vectores",
        description: "Longitud del vector diferencia.",
        conditions: "Espacio euclidiano",
        variables: {
            d: { meaning: "Distancia" },
            a: { meaning: "Primer vector" },
            b: { meaning: "Segundo vector" },
        },
    },
    "math.vectors.cross-anticommutative": {
        name: "Anticonmutatividad del producto vectorial",
        description: "Intercambiar los factores cambia el signo.",
        conditions: "Espacio euclidiano tridimensional",
        variables: {
            a: { meaning: "Primer vector" },
            b: { meaning: "Segundo vector" },
        },
    },
    "math.vectors.triple-product-expansion": {
        name: "Producto vectorial triple",
        description: "Desarrolla un producto vectorial anidado.",
        conditions: "Espacio euclidiano tridimensional",
        variables: {
            a: { meaning: "Primer vector" },
            b: { meaning: "Segundo vector" },
            c: { meaning: "Tercer vector" },
        },
    },
    "math.numbertheory.division-algorithm": {
        name: "Algoritmo de la división",
        description: "Cociente y resto de la división entera.",
        conditions: "a, q enteros; b > 0",
        variables: {
            a: { meaning: "Dividendo" },
            b: { meaning: "Divisor" },
            q: { meaning: "Cociente" },
            r: { meaning: "Resto" },
        },
    },
    "math.numbertheory.euclid": {
        name: "Algoritmo de Euclides",
        description: "Calcula el máximo común divisor por restos.",
        conditions: "b \\neq 0; enteros positivos",
        variables: {
            a: { meaning: "Primer entero" },
            b: { meaning: "Segundo entero" },
        },
    },
    "math.numbertheory.lcm-gcd": {
        name: "Producto mcm y mcd",
        description: "Mínimo común múltiplo por máximo común divisor.",
        conditions: "a, b > 0",
        variables: {
            a: { meaning: "Primer entero positivo" },
            b: { meaning: "Segundo entero positivo" },
        },
    },
    "math.numbertheory.congruence": {
        name: "Definición de congruencia",
        description: "Dos enteros son congruentes cuando su diferencia es divisible.",
        conditions: "n > 0",
        variables: {
            a: { meaning: "Primer entero" },
            b: { meaning: "Segundo entero" },
            n: { meaning: "Módulo" },
        },
    },
    "math.numbertheory.fermat-little": {
        name: "Pequeño teorema de Fermat",
        description: "La exponenciación es periódica módulo un primo.",
        conditions: "p primo",
        variables: {
            a: { meaning: "Base entera" },
            p: { meaning: "Módulo primo" },
        },
    },
    "math.numbertheory.euler-theorem": {
        name: "Teorema de Euler",
        description: "Generaliza Fermat a módulos compuestos.",
        conditions: "gcd(a, n) = 1; n \\geq 1",
        variables: {
            a: { meaning: "Base entera" },
            φ: { meaning: "Función indicatriz de Euler" },
            n: { meaning: "Módulo" },
        },
    },
    "math.numbertheory.wilson": {
        name: "Teorema de Wilson",
        description: "Caracteriza los primos mediante una congruencia de factorial.",
        conditions: "p primo",
        variables: {
            p: { meaning: "Módulo primo" },
        },
    },
    "math.numbertheory.divisor-sum": {
        name: "Suma de divisores",
        description: "Suma todos los divisores positivos.",
        conditions: "n \\geq 1",
        variables: {
            σ: { meaning: "Suma de divisores" },
            n: { meaning: "Entero positivo" },
            d: { meaning: "Divisor" },
        },
    },
    "math.numbertheory.totient-product": {
        name: "Indicatriz de Euler",
        description: "Calcula la indicatriz a partir de los factores primos.",
        conditions: "n \\geq 1; producto sobre primos distintos",
        variables: {
            φ: { meaning: "Función indicatriz de Euler" },
            n: { meaning: "Entero positivo" },
            p: { meaning: "Divisor primo" },
        },
    },
    "math.numbertheory.totient-sum": {
        name: "Suma de indicatrices sobre los divisores",
        description: "Las indicatrices de los divisores suman n.",
        conditions: "n \\geq 1",
        variables: {
            d: { meaning: "Divisor" },
            n: { meaning: "Entero positivo" },
            φ: { meaning: "Función indicatriz de Euler" },
        },
    },
    "math.numbertheory.divisor-count": {
        name: "Número de divisores",
        description: "Cuenta los divisores a partir de la factorización prima.",
        conditions: "n = p_1^{a_1}\\cdots p_k^{a_k}",
        variables: {
            τ: { meaning: "Número de divisores" },
            n: { meaning: "Entero positivo" },
            k: { meaning: "Número de factores primos" },
            a_i: { meaning: "Exponente de un factor primo" },
        },
    },
    "math.numbertheory.sigma-prime-power": {
        name: "Suma de divisores de una potencia de primo",
        description: "Suma geométrica sobre las potencias de un primo.",
        conditions: "p primo, k \\geq 0 entero",
        variables: {
            σ: { meaning: "Suma de divisores" },
            p: { meaning: "Número primo" },
            k: { meaning: "Exponente" },
        },
    },
    "math.numbertheory.pythagorean-triple": {
        name: "Fórmula de Euclides para ternas pitagóricas",
        description: "Genera triángulos rectángulos primitivos.",
        conditions: "m > n > 0; coprimos y de paridad opuesta para ternas primitivas",
        variables: {
            a: { meaning: "Primer cateto" },
            b: { meaning: "Segundo cateto" },
            c: { meaning: "Hipotenusa" },
            m: { meaning: "Parámetro mayor" },
            n: { meaning: "Parámetro menor" },
        },
    },
    "math.numbertheory.binomial-divisibility": {
        name: "Divisibilidad binomial por un primo",
        description: "Los coeficientes binomiales intermedios son divisibles por el primo.",
        conditions: "p primo; 0 < k < p",
        variables: {
            p: { meaning: "Número primo" },
            k: { meaning: "Índice" },
        },
    },
    "math.analytic.midpoint": {
        name: "Punto medio de un segmento",
        description: "Punto medio de dos puntos en el plano.",
        conditions: "Plano euclidiano",
        variables: {
            M: { meaning: "Punto medio" },
            x_1: { meaning: "Primera coordenada x" },
            x_2: { meaning: "Segunda coordenada x" },
            y_1: { meaning: "Primera coordenada y" },
            y_2: { meaning: "Segunda coordenada y" },
        },
    },
    "math.analytic.slope": {
        name: "Pendiente de una recta",
        description: "Diferencia de pendiente entre dos puntos.",
        conditions: "x_1 \\neq x_2",
        variables: {
            m: { meaning: "Pendiente" },
            x_1: { meaning: "Primera coordenada x" },
            x_2: { meaning: "Segunda coordenada x" },
            y_1: { meaning: "Primera coordenada y" },
            y_2: { meaning: "Segunda coordenada y" },
        },
    },
    "math.analytic.slope-intercept": {
        name: "Forma pendiente-ordenada al origen",
        description: "Ecuación de una recta no vertical.",
        conditions: "Todo x real",
        variables: {
            y: { meaning: "Coordenada dependiente" },
            m: { meaning: "Pendiente" },
            x: { meaning: "Coordenada independiente" },
            b: { meaning: "Ordenada en el origen" },
        },
    },
    "math.analytic.point-slope": {
        name: "Forma punto-pendiente",
        description: "Recta que pasa por un punto con pendiente dada.",
        conditions: "Todo x real",
        variables: {
            y: { meaning: "Coordenada dependiente" },
            y_1: { meaning: "Coordenada y del punto" },
            m: { meaning: "Pendiente" },
            x: { meaning: "Coordenada independiente" },
            x_1: { meaning: "Coordenada x del punto" },
        },
    },
    "math.analytic.general-line": {
        name: "Ecuación general de una recta",
        description: "Forma implícita de una recta en el plano.",
        conditions: "A y B no ambos nulos",
        variables: {
            A: { meaning: "Coeficiente en x" },
            B: { meaning: "Coeficiente en y" },
            C: { meaning: "Constante" },
            x: { meaning: "Coordenada horizontal" },
            y: { meaning: "Coordenada vertical" },
        },
    },
    "math.analytic.point-line-distance": {
        name: "Distancia de un punto a una recta",
        description: "Distancia perpendicular a una recta.",
        conditions: "A y B no ambos nulos",
        variables: {
            d: { meaning: "Distancia" },
            A: { meaning: "Coeficiente en x" },
            B: { meaning: "Coeficiente en y" },
            C: { meaning: "Constante" },
            x_0: { meaning: "Coordenada x del punto" },
            y_0: { meaning: "Coordenada y del punto" },
        },
    },
    "math.analytic.circle": {
        name: "Ecuación de un círculo",
        description: "Círculo de centro (h, k).",
        conditions: "r > 0",
        variables: {
            x: { meaning: "Coordenada horizontal" },
            h: { meaning: "Coordenada x del centro" },
            y: { meaning: "Coordenada vertical" },
            k: { meaning: "Coordenada y del centro" },
            r: { meaning: "Radio" },
        },
    },
    "math.analytic.ellipse": {
        name: "Ecuación de una elipse",
        description: "Elipse centrada en el origen.",
        conditions: "a, b > 0",
        variables: {
            x: { meaning: "Coordenada horizontal" },
            a: { meaning: "Semieje mayor" },
            y: { meaning: "Coordenada vertical" },
            b: { meaning: "Semieje menor" },
        },
    },
    "math.analytic.hyperbola": {
        name: "Ecuación de una hipérbola",
        description: "Hipérbola que se abre a lo largo del eje x.",
        conditions: "a, b > 0",
        variables: {
            x: { meaning: "Coordenada horizontal" },
            a: { meaning: "Semieje transverso" },
            y: { meaning: "Coordenada vertical" },
            b: { meaning: "Semieje conjugado" },
        },
    },
    "math.analytic.parabola": {
        name: "Ecuación de una parábola",
        description: "Parábola de vértice (h, k) y parámetro focal p.",
        conditions: "p \\neq 0",
        variables: {
            x: { meaning: "Coordenada horizontal" },
            h: { meaning: "Coordenada x del vértice" },
            p: { meaning: "Parámetro focal" },
            y: { meaning: "Coordenada vertical" },
            k: { meaning: "Coordenada y del vértice" },
        },
    },
    "math.analytic.ellipse-eccentricity": {
        name: "Excentricidad de una elipse",
        description: "Medida de forma entre círculo y elipse degenerada.",
        conditions: "0 < b \\leq a",
        variables: {
            e: { meaning: "Excentricidad" },
            a: { meaning: "Semieje mayor" },
            b: { meaning: "Semieje menor" },
        },
    },
    "math.analytic.hyperbola-asymptotes": {
        name: "Asíntotas de una hipérbola",
        description: "Rectas a las que se aproxima lejos del centro.",
        conditions: "a > 0",
        variables: {
            y: { meaning: "Coordenada vertical" },
            a: { meaning: "Semieje transverso" },
            b: { meaning: "Semieje conjugado" },
            x: { meaning: "Coordenada horizontal" },
        },
    },
    "math.analytic.perpendicular-lines": {
        name: "Rectas perpendiculares",
        description: "Producto de pendientes de rectas perpendiculares.",
        conditions: "Ninguna recta vertical",
        variables: {
            m_1: { meaning: "Primera pendiente" },
            m_2: { meaning: "Segunda pendiente" },
        },
    },
    "math.analytic.triangle-area-coordinates": {
        name: "Área de un triángulo a partir de coordenadas",
        description: "Fórmula del cordón de zapato para un triángulo.",
        conditions: "Vértices no colineales",
        variables: {
            A: { meaning: "Área" },
            x_1: { meaning: "Coordenada x del primer vértice" },
            x_2: { meaning: "Coordenada x del segundo vértice" },
            x_3: { meaning: "Coordenada x del tercer vértice" },
            y_1: { meaning: "Coordenada y del primer vértice" },
            y_2: { meaning: "Coordenada y del segundo vértice" },
            y_3: { meaning: "Coordenada y del tercer vértice" },
        },
    },
    "math.diffeq.exponential-solution": {
        name: "Ecuación de crecimiento exponencial",
        description: "La ecuación lineal de primer orden más simple.",
        conditions: "k constante",
        variables: {
            y: { meaning: "Estado" },
            x: { meaning: "Variable independiente" },
            k: { meaning: "Constante de velocidad" },
            C: { meaning: "Constante inicial" },
        },
    },
    "math.diffeq.characteristic": {
        name: "Ecuación característica",
        description: "Ecuación auxiliar de una EDO lineal de segundo orden.",
        conditions: "a \\neq 0; coeficientes constantes",
        variables: {
            a: { meaning: "Coeficiente de la segunda derivada" },
            r: { meaning: "Raíz característica" },
            b: { meaning: "Coeficiente de la primera derivada" },
            c: { meaning: "Coeficiente de la función" },
        },
    },
    "math.diffeq.damped-oscillator": {
        name: "Oscilador armónico amortiguado",
        description: "Sistema masa-resorte con amortiguamiento.",
        conditions: "m > 0; las primas denotan derivadas temporales",
        variables: {
            m: { meaning: "Masa" },
            x: { meaning: "Desplazamiento" },
            c: { meaning: "Coeficiente de amortiguamiento" },
            k: { meaning: "Constante del resorte" },
        },
    },
    "math.diffeq.harmonic": {
        name: "Oscilador armónico simple",
        description: "Oscilador no amortiguado de frecuencia angular omega.",
        conditions: "\\omega > 0",
        variables: {
            x: { meaning: "Desplazamiento" },
            ω: { meaning: "Frecuencia angular" },
        },
    },
    "math.diffeq.logistic": {
        name: "Ecuación logística",
        description: "Crecimiento poblacional con capacidad de carga.",
        conditions: "r, K > 0",
        variables: {
            P: { meaning: "Población" },
            t: { meaning: "Tiempo" },
            r: { meaning: "Tasa de crecimiento" },
            K: { meaning: "Capacidad de carga" },
        },
    },
    "math.diffeq.newton-cooling": {
        name: "Ley de enfriamiento de Newton",
        description: "La temperatura se relaja hacia el valor ambiente.",
        conditions: "k > 0",
        variables: {
            T: { meaning: "Temperatura" },
            t: { meaning: "Tiempo" },
            k: { meaning: "Constante de enfriamiento" },
            T_a: { meaning: "Temperatura ambiente" },
        },
    },
    "math.diffeq.newton-cooling-solution": {
        name: "Solución del enfriamiento de Newton",
        description: "Aproximación exponencial a la temperatura ambiente.",
        conditions: "k > 0",
        variables: {
            T: { meaning: "Temperatura" },
            t: { meaning: "Tiempo" },
            T_a: { meaning: "Temperatura ambiente" },
            T_0: { meaning: "Temperatura inicial" },
            k: { meaning: "Constante de enfriamiento" },
        },
    },
    "math.diffeq.radioactive-decay": {
        name: "Desintegración radiactiva",
        description: "Disminución exponencial de una población inestable.",
        conditions: "\\lambda > 0",
        variables: {
            N: { meaning: "Número de núcleos" },
            t: { meaning: "Tiempo" },
            N_0: { meaning: "Número inicial" },
            λ: { meaning: "Constante de decaimiento" },
        },
    },
    "math.diffeq.separation": {
        name: "Separación de variables",
        description: "Separa una ecuación separable en dos integrales.",
        conditions: "g(y) \\neq 0",
        variables: {
            y: { meaning: "Variable dependiente" },
            x: { meaning: "Variable independiente" },
            f: { meaning: "Función de x" },
            g: { meaning: "Función de y" },
        },
    },
    "math.diffeq.wronskian": {
        name: "Wronskiano",
        description: "Determinante que prueba la independencia lineal de soluciones.",
        conditions: "Soluciones derivables",
        variables: {
            W: { meaning: "Wronskiano" },
            y_1: { meaning: "Primera solución" },
            y_2: { meaning: "Segunda solución" },
        },
    },
    "math.diffeq.integrating-factor": {
        name: "Factor integrante",
        description: "Factor que hace exacta una EDO lineal.",
        conditions: "p continua",
        variables: {
            μ: { meaning: "Factor integrante" },
            x: { meaning: "Variable independiente" },
            p: { meaning: "Función coeficiente" },
        },
    },
    "math.diffeq.exact": {
        name: "Ecuación diferencial exacta",
        description: "Condición de integrabilidad para una función potencial.",
        conditions: "M y N continuamente derivables en un dominio simplemente conexo",
        variables: {
            M: { meaning: "Primera componente" },
            N: { meaning: "Segunda componente" },
            x: { meaning: "Primera variable" },
            y: { meaning: "Segunda variable" },
        },
    },
    "math.diffeq.heat": {
        name: "Ecuación del calor",
        description: "Difusión de temperatura o concentración.",
        conditions: "\\alpha > 0",
        variables: {
            u: { meaning: "Campo" },
            t: { meaning: "Tiempo" },
            α: { meaning: "Difusividad" },
            x: { meaning: "Posición" },
        },
    },
    "math.diffeq.logistic-solution": {
        name: "Solución de la ecuación logística",
        description: "Curva de población en forma de S.",
        conditions: "0 < P_0 < K; r > 0",
        variables: {
            P: { meaning: "Población" },
            t: { meaning: "Tiempo" },
            K: { meaning: "Capacidad de carga" },
            P_0: { meaning: "Población inicial" },
            r: { meaning: "Tasa de crecimiento" },
        },
    },
};

export default { locale, formulas };
