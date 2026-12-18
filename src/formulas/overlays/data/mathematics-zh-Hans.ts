import type { FormulaOverlay, OverlayLocale } from "../types.js";

const locale: OverlayLocale = "zh-Hans";

const formulas: Record<string, FormulaOverlay> = {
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
    "math.algebra.binomial-square": {
        name: "二项式的平方",
        description: "和的平方展开式。",
        conditions: "在任意交换环中成立",
        variables: {
            a: { meaning: "首项" },
            b: { meaning: "第二项" },
        },
    },
    "math.algebra.difference-squares": {
        name: "平方差",
        description: "两个平方之差的因式分解。",
        conditions: "在任意交换环中成立",
        variables: {
            a: { meaning: "首项" },
            b: { meaning: "第二项" },
        },
    },
    "math.algebra.cube-sum": {
        name: "和的立方",
        description: "和的立方展开式。",
        conditions: "在任意交换环中成立",
        variables: {
            a: { meaning: "首项" },
            b: { meaning: "第二项" },
        },
    },
    "math.algebra.log-product": {
        name: "积的对数",
        description: "积化为对数之和。",
        conditions: "b > 0，b \\neq 1，x > 0，y > 0",
        variables: {
            b: { meaning: "底数" },
            x: { meaning: "第一个因子" },
            y: { meaning: "第二个因子" },
        },
    },
    "math.algebra.log-quotient": {
        name: "商的对数",
        description: "商化为对数之差。",
        conditions: "b > 0，b \\neq 1，x > 0，y > 0",
        variables: {
            b: { meaning: "底数" },
            x: { meaning: "分子" },
            y: { meaning: "分母" },
        },
    },
    "math.algebra.log-power": {
        name: "幂的对数",
        description: "指数移到对数前面。",
        conditions: "b > 0，b \\neq 1，x > 0",
        variables: {
            b: { meaning: "底数" },
            x: { meaning: "自变量" },
            n: { meaning: "指数" },
        },
    },
    "math.algebra.change-of-base": {
        name: "对数换底公式",
        description: "把对数换成另一个底数。",
        conditions: "b > 0，b \\neq 1，x > 0",
        variables: {
            b: { meaning: "原底数" },
            x: { meaning: "自变量" },
        },
    },
    "math.algebra.arithmetic-sequence": {
        name: "等差数列",
        description: "等差数列的第 n 项。",
        conditions: "n \\geq 1，且为整数",
        variables: {
            a: { meaning: "首项" },
            d: { meaning: "公差" },
            n: { meaning: "项的索引" },
        },
    },
    "math.algebra.geometric-sequence": {
        name: "等比数列",
        description: "等比数列的第 n 项。",
        conditions: "n \\geq 1，且为整数",
        variables: {
            a: { meaning: "首项" },
            r: { meaning: "公比" },
            n: { meaning: "项的索引" },
        },
    },
    "math.algebra.arithmetic-series": {
        name: "等差数列求和",
        description: "等差数列前 n 项之和。",
        conditions: "n \\geq 1，且为整数",
        variables: {
            S: { meaning: "和" },
            n: { meaning: "项数" },
            a: { meaning: "首项" },
            d: { meaning: "公差" },
        },
    },
    "math.algebra.geometric-series": {
        name: "有限等比级数",
        description: "等比数列前 n 项之和。",
        conditions: "r \\neq 1",
        variables: {
            S: { meaning: "和" },
            a: { meaning: "首项" },
            r: { meaning: "公比" },
            n: { meaning: "项数" },
        },
    },
    "math.algebra.exponent-rules": {
        name: "同底数幂的乘法",
        description: "同底数幂相乘，指数相加。",
        conditions: "指数为负时 a \\neq 0",
        variables: {
            a: { meaning: "底数" },
            m: { meaning: "第一个指数" },
            n: { meaning: "第二个指数" },
        },
    },
    "math.algebra.linear-equation": {
        name: "一元一次方程",
        description: "一元一次方程的解。",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "系数" },
            b: { meaning: "常数" },
            x: { meaning: "未知数" },
        },
    },
    "math.algebra.absolute-inequality": {
        name: "绝对值不等式",
        description: "把绝对值不等式化为双重不等式。",
        conditions: "a \\geq 0",
        variables: {
            x: { meaning: "未知数" },
            a: { meaning: "界限" },
        },
    },
    "math.geometry.circle-area": {
        name: "圆的面积",
        description: "圆所围成的面积。",
        conditions: "欧几里得平面",
        variables: {
            A: { meaning: "面积" },
            r: { meaning: "半径" },
        },
    },
    "math.geometry.circumference": {
        name: "圆的周长",
        description: "圆的周长。",
        conditions: "欧几里得平面",
        variables: {
            C: { meaning: "周长" },
            r: { meaning: "半径" },
        },
    },
    "math.geometry.triangle-area": {
        name: "三角形面积（底与高）",
        description: "由底和对应的高求三角形面积。",
        conditions: "b 与 h 互相垂直",
        variables: {
            A: { meaning: "面积" },
            b: { meaning: "底边" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.heron": {
        name: "海伦公式",
        description: "由三边求三角形面积。",
        conditions: "a、b、c 满足三角不等式；s = (a+b+c)/2",
        variables: {
            A: { meaning: "面积" },
            s: { meaning: "半周长" },
            a: { meaning: "边 a" },
            b: { meaning: "边 b" },
            c: { meaning: "边 c" },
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
    "math.geometry.rectangle-area": {
        name: "矩形的面积",
        description: "由边长求矩形的面积。",
        conditions: "欧几里得平面",
        variables: {
            A: { meaning: "面积" },
            l: { meaning: "长度" },
            w: { meaning: "宽度" },
        },
    },
    "math.geometry.trapezoid-area": {
        name: "梯形的面积",
        description: "平行边为 a 和 b 的梯形的面积。",
        conditions: "a 与 b 平行",
        variables: {
            A: { meaning: "面积" },
            a: { meaning: "第一条平行边" },
            b: { meaning: "第二条平行边" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.sphere-volume": {
        name: "球的体积",
        description: "球所围成的体积。",
        conditions: "欧几里得空间",
        variables: {
            V: { meaning: "体积" },
            r: { meaning: "半径" },
        },
    },
    "math.geometry.sphere-surface": {
        name: "球的表面积",
        description: "球的表面积。",
        conditions: "欧几里得空间",
        variables: {
            S: { meaning: "表面积" },
            r: { meaning: "半径" },
        },
    },
    "math.geometry.cylinder-volume": {
        name: "圆柱的体积",
        description: "直圆柱的体积。",
        conditions: "直圆柱",
        variables: {
            V: { meaning: "体积" },
            r: { meaning: "半径" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.cone-volume": {
        name: "圆锥的体积",
        description: "直圆锥的体积。",
        conditions: "直圆锥",
        variables: {
            V: { meaning: "体积" },
            r: { meaning: "底面半径" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.sector-area": {
        name: "扇形的面积",
        description: "圆心角以弧度表示的扇形的面积。",
        conditions: "θ 以弧度为单位",
        variables: {
            A: { meaning: "面积" },
            r: { meaning: "半径" },
            θ: { meaning: "圆心角" },
        },
    },
    "math.geometry.ellipse-area": {
        name: "椭圆的面积",
        description: "椭圆所围成的面积。",
        conditions: "a \\geq b > 0",
        variables: {
            A: { meaning: "面积" },
            a: { meaning: "半长轴" },
            b: { meaning: "半短轴" },
        },
    },
    "math.geometry.regular-polygon": {
        name: "正多边形的面积",
        description: "边长为 s 的正 n 边形的面积。",
        conditions: "n \\geq 3，且为整数",
        variables: {
            A: { meaning: "面积" },
            n: { meaning: "边数" },
            s: { meaning: "边长" },
        },
    },
    "math.geometry.distance": {
        name: "两点间的距离",
        description: "平面上的欧几里得距离。",
        conditions: "欧几里得平面",
        variables: {
            d: { meaning: "距离" },
            x: { meaning: "横坐标" },
            y: { meaning: "纵坐标" },
        },
    },
    "math.trig.pythagorean-identity": {
        name: "同角三角函数的基本关系式",
        description: "正弦与余弦之间的基本关系。",
        conditions: "所有实角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.law-of-sines": {
        name: "正弦定理",
        description: "三角形的边与其对角的正弦成正比。",
        conditions: "任意三角形",
        variables: {
            a: { meaning: "角 A 所对的边" },
            A: { meaning: "角 A" },
            b: { meaning: "角 B 所对的边" },
            B: { meaning: "角 B" },
            c: { meaning: "角 C 所对的边" },
            C: { meaning: "角 C" },
        },
    },
    "math.trig.law-of-cosines": {
        name: "余弦定理",
        description: "把勾股定理推广到任意三角形。",
        conditions: "任意三角形",
        variables: {
            c: { meaning: "角 C 所对的边" },
            a: { meaning: "边 a" },
            b: { meaning: "边 b" },
            C: { meaning: "夹角" },
        },
    },
    "math.trig.tangent-identity": {
        name: "正切恒等式",
        description: "正切是正弦与余弦之比。",
        conditions: "\\cos\\theta \\neq 0",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.double-angle-sine": {
        name: "二倍角公式（正弦）",
        description: "二倍角的正弦。",
        conditions: "所有实角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.double-angle-cosine": {
        name: "二倍角公式（余弦）",
        description: "二倍角的余弦。",
        conditions: "所有实角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.half-angle": {
        name: "半角公式（正弦）",
        description: "半角的正弦。",
        conditions: "主值分支，\\theta \\in [0, 2\\pi]",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.sum-sine": {
        name: "两角和公式（正弦）",
        description: "两角之和的正弦。",
        conditions: "所有实角",
        variables: {
            α: { meaning: "第一个角" },
            β: { meaning: "第二个角" },
        },
    },
    "math.trig.triangle-area-sine": {
        name: "三角形面积（正弦公式）",
        description: "由两边及其夹角求三角形面积。",
        conditions: "C 是 a 与 b 的夹角",
        variables: {
            A: { meaning: "面积" },
            a: { meaning: "边 a" },
            b: { meaning: "边 b" },
            C: { meaning: "夹角" },
        },
    },
    "math.trig.euler": {
        name: "欧拉公式",
        description: "把复指数与三角函数联系起来。",
        conditions: "所有实角",
        variables: {
            θ: { meaning: "角度" },
            i: { meaning: "虚数单位" },
        },
    },
    "math.calculus.power-rule": {
        name: "幂函数的求导法则",
        description: "幂函数的导数。",
        conditions: "x 在 x^n 的定义域内",
        variables: {
            x: { meaning: "变量" },
            n: { meaning: "指数" },
        },
    },
    "math.calculus.product-rule": {
        name: "乘积求导法则",
        description: "乘积的导数。",
        conditions: "u 与 v 可导",
        variables: {
            u: { meaning: "第一个因子" },
            v: { meaning: "第二个因子" },
        },
    },
    "math.calculus.quotient-rule": {
        name: "商的求导法则",
        description: "商的导数。",
        conditions: "v \\neq 0；u 与 v 可导",
        variables: {
            u: { meaning: "分子" },
            v: { meaning: "分母" },
        },
    },
    "math.calculus.chain-rule": {
        name: "链式法则",
        description: "复合函数的导数。",
        conditions: "y 对 u 可导，u 对 x 可导",
        variables: {
            y: { meaning: "外层函数值" },
            x: { meaning: "输入" },
            u: { meaning: "内层函数值" },
        },
    },
    "math.calculus.sin-derivative": {
        name: "正弦函数的导数",
        description: "正弦函数的导数。",
        conditions: "x 以弧度为单位",
        variables: {
            x: { meaning: "角度" },
        },
    },
    "math.calculus.exp-derivative": {
        name: "指数函数的导数",
        description: "指数函数的导数等于它本身。",
        conditions: "所有实数 x",
        variables: {
            x: { meaning: "变量" },
        },
    },
    "math.calculus.ln-derivative": {
        name: "对数函数的导数",
        description: "自然对数的导数。",
        conditions: "x > 0",
        variables: {
            x: { meaning: "变量" },
        },
    },
    "math.calculus.integral-power": {
        name: "幂函数的不定积分",
        description: "幂函数的原函数。",
        conditions: "n \\neq -1",
        variables: {
            x: { meaning: "变量" },
            n: { meaning: "指数" },
            C: { meaning: "积分常数" },
        },
    },
    "math.calculus.integration-by-parts": {
        name: "分部积分法",
        description: "反过来使用乘积求导法则。",
        conditions: "u 与 v 连续可导",
        variables: {
            u: { meaning: "第一个函数" },
            v: { meaning: "第二个函数" },
        },
    },
    "math.calculus.fundamental-theorem": {
        name: "微积分基本定理",
        description: "用原函数计算定积分。",
        conditions: "f 在 [a, b] 上连续；F' = f",
        variables: {
            a: { meaning: "下限" },
            b: { meaning: "上限" },
            f: { meaning: "被积函数" },
            F: { meaning: "原函数" },
            x: { meaning: "变量" },
        },
    },
    "math.calculus.taylor": {
        name: "泰勒级数",
        description: "光滑函数在某点附近的展开式。",
        conditions: "f 在 a 附近无穷次可导",
        variables: {
            f: { meaning: "函数" },
            x: { meaning: "求值点" },
            n: { meaning: "求和索引" },
            a: { meaning: "展开点" },
        },
    },
    "math.calculus.limit-derivative": {
        name: "导数的极限定义",
        description: "导数作为差商的极限。",
        conditions: "极限存在",
        variables: {
            f: { meaning: "函数" },
            x: { meaning: "点" },
            h: { meaning: "增量" },
        },
    },
    "math.calculus.lhopital": {
        name: "洛必达法则",
        description: "计算不定式商的极限。",
        conditions: "0/0 或 \\infty/\\infty 型；在 c 附近 g'(x) \\neq 0",
        variables: {
            x: { meaning: "变量" },
            c: { meaning: "极限点" },
            f: { meaning: "分子" },
            g: { meaning: "分母" },
        },
    },
    "math.calculus.volume-revolution": {
        name: "旋转体的体积",
        description: "绕 x 轴的圆盘法。",
        conditions: "f 在 [a, b] 上连续且非负",
        variables: {
            V: { meaning: "体积" },
            a: { meaning: "下限" },
            b: { meaning: "上限" },
            f: { meaning: "轮廓半径" },
            x: { meaning: "位置" },
        },
    },
    "math.calculus.partial-derivative": {
        name: "偏导数",
        description: "对某一个变量的导数。",
        conditions: "极限存在",
        variables: {
            f: { meaning: "二元函数" },
            x: { meaning: "第一个变量" },
            y: { meaning: "第二个变量" },
            h: { meaning: "增量" },
        },
    },
    "math.series.geometric-infinite": {
        name: "无穷等比级数",
        description: "无穷等比级数之和。",
        conditions: "|r| < 1",
        variables: {
            a: { meaning: "首项" },
            r: { meaning: "公比" },
            n: { meaning: "索引" },
        },
    },
    "math.series.sum-integers": {
        name: "前 n 个整数之和",
        description: "三角形数公式。",
        conditions: "n \\geq 1，且为整数",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.sum-squares": {
        name: "前 n 个平方数之和",
        description: "平方和的封闭形式。",
        conditions: "n \\geq 1，且为整数",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.sum-cubes": {
        name: "前 n 个立方数之和",
        description: "立方和等于三角形数的平方。",
        conditions: "n \\geq 1，且为整数",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.binomial-theorem": {
        name: "二项式定理",
        description: "二项式幂的展开式。",
        conditions: "n 为非负整数",
        variables: {
            x: { meaning: "首项" },
            y: { meaning: "第二项" },
            n: { meaning: "非负整数次幂" },
            k: { meaning: "求和索引" },
        },
    },
    "math.series.exp": {
        name: "指数级数",
        description: "指数函数的麦克劳林级数。",
        conditions: "所有实数 x",
        variables: {
            x: { meaning: "指数" },
            n: { meaning: "索引" },
        },
    },
    "math.series.sin": {
        name: "正弦级数",
        description: "正弦函数的麦克劳林级数。",
        conditions: "所有实数 x",
        variables: {
            x: { meaning: "角度" },
            n: { meaning: "索引" },
        },
    },
    "math.series.cos": {
        name: "余弦级数",
        description: "余弦函数的麦克劳林级数。",
        conditions: "所有实数 x",
        variables: {
            x: { meaning: "角度" },
            n: { meaning: "索引" },
        },
    },
    "math.series.basel": {
        name: "巴塞尔问题",
        description: "p = 2 时 p 级数的值。",
        conditions: "绝对收敛",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.series.harmonic": {
        name: "调和级数",
        description: "调和级数的部分和。",
        conditions: "无穷调和级数发散",
        variables: {
            H: { meaning: "调和数" },
            n: { meaning: "项数" },
            k: { meaning: "索引" },
        },
    },
    "math.probability.complement": {
        name: "对立事件公式",
        description: "事件不发生的概率。",
        conditions: "A 为可测事件",
        variables: {
            P: { meaning: "概率" },
            A: { meaning: "事件" },
        },
    },
    "math.probability.addition": {
        name: "概率加法公式",
        description: "事件并的概率。",
        conditions: "任意事件",
        variables: {
            A: { meaning: "第一个事件" },
            B: { meaning: "第二个事件" },
        },
    },
    "math.probability.conditional": {
        name: "条件概率",
        description: "在 B 发生的条件下 A 发生的概率。",
        conditions: "P(B) > 0",
        variables: {
            A: { meaning: "事件 A" },
            B: { meaning: "条件事件" },
        },
    },
    "math.probability.multiplication": {
        name: "概率乘法公式",
        description: "联合事件的概率。",
        conditions: "P(B) > 0",
        variables: {
            A: { meaning: "第一个事件" },
            B: { meaning: "第二个事件" },
        },
    },
    "math.probability.bayes": {
        name: "贝叶斯定理",
        description: "用证据更新先验概率。",
        conditions: "P(B) > 0",
        variables: {
            A: { meaning: "假设" },
            B: { meaning: "证据" },
        },
    },
    "math.probability.total": {
        name: "全概率公式",
        description: "由划分求边缘概率。",
        conditions: "事件 A_i 两两不交且构成完备事件组",
        variables: {
            B: { meaning: "事件" },
            A: { meaning: "划分事件" },
            i: { meaning: "划分索引" },
        },
    },
    "math.probability.binomial": {
        name: "二项分布",
        description: "n 次独立试验中成功 k 次的概率。",
        conditions: "0 \\leq p \\leq 1；k = 0, 1, \\ldots, n",
        variables: {
            X: { meaning: "随机变量" },
            k: { meaning: "成功次数" },
            n: { meaning: "试验次数" },
            p: { meaning: "成功概率" },
        },
    },
    "math.probability.poisson": {
        name: "泊松分布",
        description: "固定区间内发生 k 次事件的概率。",
        conditions: "\\lambda > 0；k \\geq 0 且为整数",
        variables: {
            X: { meaning: "随机变量" },
            k: { meaning: "事件次数" },
            λ: { meaning: "平均速率" },
        },
    },
    "math.probability.expected-value": {
        name: "期望值（离散型）",
        description: "离散型随机变量的概率加权平均。",
        conditions: "\\sum_i p_i = 1",
        variables: {
            E: { meaning: "期望值" },
            X: { meaning: "随机变量" },
            x: { meaning: "结果值" },
            p: { meaning: "结果概率" },
            i: { meaning: "结果索引" },
        },
    },
    "math.probability.variance": {
        name: "方差",
        description: "偏离均值的平方的期望。",
        conditions: "二阶矩有限",
        variables: {
            X: { meaning: "随机变量" },
            E: { meaning: "期望值" },
            μ: { meaning: "均值" },
        },
    },
    "math.probability.uniform": {
        name: "连续均匀分布密度",
        description: "区间上均匀分布随机变量的密度。",
        conditions: "a < b 且 a \\leq x \\leq b",
        variables: {
            f: { meaning: "密度" },
            x: { meaning: "值" },
            a: { meaning: "下界" },
            b: { meaning: "上界" },
        },
    },
    "math.probability.exponential": {
        name: "指数分布密度",
        description: "泊松过程等待时间的密度。",
        conditions: "\\lambda > 0，x \\geq 0",
        variables: {
            f: { meaning: "密度" },
            x: { meaning: "时间" },
            λ: { meaning: "速率" },
        },
    },
    "math.probability.normal": {
        name: "正态分布密度",
        description: "高斯分布的概率密度。",
        conditions: "\\sigma > 0",
        variables: {
            f: { meaning: "密度" },
            x: { meaning: "值" },
            σ: { meaning: "标准差" },
            μ: { meaning: "均值" },
        },
    },
    "math.probability.combinations": {
        name: "组合数",
        description: "n 元集合的 k 元子集个数。",
        conditions: "0 \\leq k \\leq n，且为整数",
        variables: {
            n: { meaning: "元素总数" },
            k: { meaning: "选取的元素个数" },
        },
    },
    "math.probability.permutations": {
        name: "排列数",
        description: "从 n 个元素中有序选取 k 个的数目。",
        conditions: "0 \\leq k \\leq n，且为整数",
        variables: {
            P: { meaning: "排列数" },
            n: { meaning: "元素总数" },
            k: { meaning: "选取的元素个数" },
        },
    },
    "math.algebra.square-difference": {
        name: "差的平方",
        description: "差的平方展开式。",
        conditions: "在任意交换环中成立",
        variables: {
            a: { meaning: "首项" },
            b: { meaning: "第二项" },
        },
    },
    "math.algebra.sum-cubes": {
        name: "立方和",
        description: "两个立方之和的因式分解。",
        conditions: "在任意交换环中成立",
        variables: {
            a: { meaning: "首项" },
            b: { meaning: "第二项" },
        },
    },
    "math.algebra.difference-cubes": {
        name: "立方差",
        description: "两个立方之差的因式分解。",
        conditions: "在任意交换环中成立",
        variables: {
            a: { meaning: "首项" },
            b: { meaning: "第二项" },
        },
    },
    "math.algebra.power-difference": {
        name: "幂的差",
        description: "同次幂之差的因式分解。",
        conditions: "n 为正整数",
        variables: {
            a: { meaning: "第一个底数" },
            b: { meaning: "第二个底数" },
            n: { meaning: "指数" },
        },
    },
    "math.algebra.cubic-identity": {
        name: "三次恒等式",
        description: "因式分解中使用的对称三次恒等式。",
        conditions: "在任意交换环中成立",
        variables: {
            a: { meaning: "首项" },
            b: { meaning: "第二项" },
            c: { meaning: "第三项" },
        },
    },
    "math.algebra.vieta-quadratic": {
        name: "韦达定理（二次）",
        description: "二次方程两根之和与积。",
        conditions: "a \\neq 0；x_1 与 x_2 是 ax^2 + bx + c = 0 的根",
        variables: {
            x_1: { meaning: "第一个根" },
            x_2: { meaning: "第二个根" },
            a: { meaning: "首项系数" },
            b: { meaning: "一次项系数" },
            c: { meaning: "常数项" },
        },
    },
    "math.algebra.quotient-powers": {
        name: "同底数幂的除法",
        description: "同底数幂相除，指数相减。",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "底数" },
            m: { meaning: "分子指数" },
            n: { meaning: "分母指数" },
        },
    },
    "math.algebra.power-of-power": {
        name: "幂的乘方",
        description: "幂的乘方，指数相乘。",
        conditions: "指数为负时 a \\neq 0",
        variables: {
            a: { meaning: "底数" },
            m: { meaning: "内层指数" },
            n: { meaning: "外层指数" },
        },
    },
    "math.algebra.power-of-product": {
        name: "积的乘方",
        description: "积的乘方等于各因子的乘方之积。",
        conditions: "整数指数时成立；实指数要求 a, b > 0",
        variables: {
            a: { meaning: "第一个因子" },
            b: { meaning: "第二个因子" },
            n: { meaning: "指数" },
        },
    },
    "math.algebra.negative-exponent": {
        name: "负指数",
        description: "负指数表示取倒数的幂。",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "底数" },
            n: { meaning: "指数" },
        },
    },
    "math.algebra.rational-exponent": {
        name: "分数指数",
        description: "分数指数就是根式。",
        conditions: "n \\neq 0；n 为偶数时 a \\geq 0",
        variables: {
            a: { meaning: "底数" },
            m: { meaning: "分子" },
            n: { meaning: "分母" },
        },
    },
    "math.algebra.complex-fraction": {
        name: "繁分数的除法",
        description: "除以一个分数等于乘以它的倒数。",
        conditions: "b、c、d \\neq 0",
        variables: {
            a: { meaning: "上方分式的分子" },
            b: { meaning: "上方分式的分母" },
            c: { meaning: "下方分式的分子" },
            d: { meaning: "下方分式的分母" },
        },
    },
    "math.algebra.binomial-product": {
        name: "二项式乘积",
        description: "展开两个一次因式的乘积。",
        conditions: "在任意交换环中成立",
        variables: {
            x: { meaning: "公共项" },
            a: { meaning: "第一个常数" },
            b: { meaning: "第二个常数" },
        },
    },
    "math.algebra.cube-difference": {
        name: "差的立方",
        description: "差的立方展开式。",
        conditions: "在任意交换环中成立",
        variables: {
            a: { meaning: "首项" },
            b: { meaning: "第二项" },
        },
    },
    "math.algebra.reciprocal-sum": {
        name: "倒数之和",
        description: "两个倒数项相加。",
        conditions: "a、b \\neq 0",
        variables: {
            a: { meaning: "第一个分母" },
            b: { meaning: "第二个分母" },
        },
    },
    "math.algebra.sqrt-product": {
        name: "积的平方根",
        description: "对非负因子，平方根可以分别取。",
        conditions: "a \\geq 0, b \\geq 0",
        variables: {
            a: { meaning: "第一个因子" },
            b: { meaning: "第二个因子" },
        },
    },
    "math.algebra.sqrt-quotient": {
        name: "商的平方根",
        description: "平方根可以分配到商上。",
        conditions: "a \\geq 0, b > 0",
        variables: {
            a: { meaning: "分子" },
            b: { meaning: "分母" },
        },
    },
    "math.algebra.rationalize": {
        name: "分母有理化",
        description: "去掉分母中的平方根。",
        conditions: "a > 0",
        variables: {
            a: { meaning: "被开方数" },
        },
    },
    "math.algebra.abs-product": {
        name: "乘积的绝对值",
        description: "绝对值的乘积等于乘积的绝对值。",
        conditions: "所有实数 a 和 b",
        variables: {
            a: { meaning: "第一个因子" },
            b: { meaning: "第二个因子" },
        },
    },
    "math.algebra.completing-square": {
        name: "配方法",
        description: "把二次二项式改写为平移后的平方。",
        conditions: "所有实数 b",
        variables: {
            x: { meaning: "变量" },
            b: { meaning: "一次项系数" },
        },
    },
    "math.algebra.vertex-form": {
        name: "抛物线的顶点式",
        description: "顶点在 (h, k) 的抛物线。",
        conditions: "a \\neq 0",
        variables: {
            y: { meaning: "输出" },
            a: { meaning: "纵向伸缩系数" },
            x: { meaning: "输入" },
            h: { meaning: "顶点横坐标" },
            k: { meaning: "顶点纵坐标" },
        },
    },
    "math.algebra.axis-symmetry": {
        name: "对称轴",
        description: "抛物线的竖直对称轴。",
        conditions: "a \\neq 0",
        variables: {
            x: { meaning: "对称轴位置" },
            b: { meaning: "一次项系数" },
            a: { meaning: "首项系数" },
        },
    },
    "math.algebra.remainder-theorem": {
        name: "余数定理",
        description: "多项式除以一次因式。",
        conditions: "p 为实系数多项式",
        variables: {
            p: { meaning: "多项式" },
            x: { meaning: "变量" },
            a: { meaning: "除式的根" },
            q: { meaning: "商多项式" },
        },
    },
    "math.algebra.factor-theorem": {
        name: "因式定理",
        description: "根对应一个一次因式。",
        conditions: "p 为关于 x 的多项式",
        variables: {
            p: { meaning: "多项式" },
            a: { meaning: "候选根" },
            x: { meaning: "变量" },
        },
    },
    "math.algebra.rational-root": {
        name: "有理根定理",
        description: "整系数多项式的可能有理根。",
        conditions: "p 与 q 为互素整数；多项式为整系数",
        variables: {
            x: { meaning: "候选根" },
            p: { meaning: "分子" },
            q: { meaning: "分母" },
            a_0: { meaning: "常数项" },
            a_n: { meaning: "首项系数" },
        },
    },
    "math.algebra.fta": {
        name: "代数基本定理",
        description: "每个非常数多项式在复数域上都能分解为一次因式。",
        conditions: "n \\geq 1；根按重数计",
        variables: {
            p: { meaning: "多项式" },
            x: { meaning: "变量" },
            a_n: { meaning: "首项系数" },
            n: { meaning: "次数" },
            i: { meaning: "根的索引" },
            r_i: { meaning: "根" },
        },
    },
    "math.algebra.vieta-sum": {
        name: "韦达定理（根之和）",
        description: "n 次多项式各根之和。",
        conditions: "a_n \\neq 0",
        variables: {
            i: { meaning: "根的索引" },
            n: { meaning: "次数" },
            x_i: { meaning: "根" },
            "a_{n-1}": { meaning: "n-1 次项系数" },
            a_n: { meaning: "首项系数" },
        },
    },
    "math.algebra.vieta-product": {
        name: "韦达定理（根之积）",
        description: "n 次多项式各根之积。",
        conditions: "a_n \\neq 0",
        variables: {
            i: { meaning: "根的索引" },
            n: { meaning: "次数" },
            x_i: { meaning: "根" },
            a_0: { meaning: "常数项" },
            a_n: { meaning: "首项系数" },
        },
    },
    "math.algebra.zero-exponent": {
        name: "零指数",
        description: "任何非零底数的零次幂都等于 1。",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "底数" },
        },
    },
    "math.algebra.sqrt-square": {
        name: "平方的平方根",
        description: "主平方根给出绝对值。",
        conditions: "所有实数 a",
        variables: {
            a: { meaning: "实数" },
        },
    },
    "math.log.identity-zero": {
        name: "1 的对数",
        description: "1 的对数在任意底数下都等于 0。",
        conditions: "b > 0, b \\neq 1",
        variables: {
            b: { meaning: "底数" },
        },
    },
    "math.log.base": {
        name: "底数的对数",
        description: "一个数在它自身底数下的对数等于 1。",
        conditions: "b > 0, b \\neq 1",
        variables: {
            b: { meaning: "底数" },
        },
    },
    "math.log.inverse-power": {
        name: "底数幂的对数",
        description: "对数与同底数的指数运算互为逆运算。",
        conditions: "b > 0, b \\neq 1",
        variables: {
            b: { meaning: "底数" },
            x: { meaning: "指数" },
        },
    },
    "math.log.exponential-inverse": {
        name: "对数的指数",
        description: "同底数的指数运算与对数运算互为逆运算。",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "底数" },
            x: { meaning: "自变量" },
        },
    },
    "math.log.reciprocal-base": {
        name: "倒数对数",
        description: "交换底数与真数，对数取倒数。",
        conditions: "x > 0, x \\neq 1, y > 0, y \\neq 1",
        variables: {
            x: { meaning: "第一个底数" },
            y: { meaning: "第二个底数" },
        },
    },
    "math.log.reciprocal-argument": {
        name: "倒数的对数",
        description: "真数取倒数，对数变号。",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "底数" },
            x: { meaning: "自变量" },
        },
    },
    "math.log.root": {
        name: "根式的对数",
        description: "根式化为对数除以根指数。",
        conditions: "b > 0, b \\neq 1, x > 0, n \\neq 0",
        variables: {
            b: { meaning: "底数" },
            n: { meaning: "根的索引" },
            x: { meaning: "自变量" },
        },
    },
    "math.log.e-ln": {
        name: "自然对数的指数",
        description: "指数函数与自然对数互为逆运算。",
        conditions: "x > 0",
        variables: {
            x: { meaning: "自变量" },
        },
    },
    "math.log.ln-exp": {
        name: "指数的自然对数",
        description: "自然对数与指数函数互为逆运算。",
        conditions: "所有实数 x",
        variables: {
            x: { meaning: "指数" },
        },
    },
    "math.log.power-base": {
        name: "幂底数的对数",
        description: "底数的指数在对数中变为除数。",
        conditions: "b > 0, b \\neq 1, x > 0, n \\neq 0",
        variables: {
            b: { meaning: "底数" },
            n: { meaning: "底数指数" },
            x: { meaning: "自变量" },
        },
    },
    "math.log.product-one": {
        name: "对数乘积恒等式",
        description: "互为倒数底数的对数之积等于 1。",
        conditions: "a > 0, a \\neq 1, b > 0, b \\neq 1",
        variables: {
            b: { meaning: "第一个底数" },
            a: { meaning: "第二个底数" },
        },
    },
    "math.log.reciprocal-base-base": {
        name: "倒数底数的对数",
        description: "底数取倒数，对数变号。",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "底数" },
            x: { meaning: "自变量" },
        },
    },
    "math.log.integral": {
        name: "对数的积分定义",
        description: "自然对数作为双曲线下的面积。",
        conditions: "x > 0",
        variables: {
            x: { meaning: "上限" },
            t: { meaning: "积分变量" },
        },
    },
    "math.log.e-limit": {
        name: "欧拉数的极限表示",
        description: "自然对数的底数的一个极限表示。",
        conditions: "n \\to \\infty",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.ineq.triangle-abs": {
        name: "三角不等式（绝对值）",
        description: "和的绝对值不超过绝对值之和。",
        conditions: "所有实数 a 和 b",
        variables: {
            a: { meaning: "第一个实数" },
            b: { meaning: "第二个实数" },
        },
    },
    "math.ineq.reverse-triangle": {
        name: "反向三角不等式",
        description: "绝对值之差的下界。",
        conditions: "所有实数 a 和 b",
        variables: {
            a: { meaning: "第一个实数" },
            b: { meaning: "第二个实数" },
        },
    },
    "math.ineq.am-gm": {
        name: "均值不等式（两项）",
        description: "算术平均不小于几何平均。",
        conditions: "a, b \\geq 0；当且仅当 a = b 时取等号",
        variables: {
            a: { meaning: "第一个非负数" },
            b: { meaning: "第二个非负数" },
        },
    },
    "math.ineq.am-gm-n": {
        name: "均值不等式（n 项）",
        description: "有限多个非负数的算术平均上界。",
        conditions: "a_i \\geq 0，n \\geq 1 且为整数",
        variables: {
            n: { meaning: "项数" },
            i: { meaning: "索引" },
            a_i: { meaning: "项" },
        },
    },
    "math.ineq.cauchy-schwarz": {
        name: "柯西-施瓦茨不等式",
        description: "给出内积平方的上界。",
        conditions: "实数列；当且仅当成比例时取等号",
        variables: {
            i: { meaning: "索引" },
            n: { meaning: "项数" },
            a_i: { meaning: "第一个数列项" },
            b_i: { meaning: "第二个数列项" },
        },
    },
    "math.ineq.abs-less": {
        name: "绝对值小于",
        description: "把绝对值上界化为双重不等式。",
        conditions: "a > 0",
        variables: {
            x: { meaning: "实数" },
            a: { meaning: "界限" },
        },
    },
    "math.ineq.abs-greater": {
        name: "绝对值大于",
        description: "把绝对值下界分成两条射线。",
        conditions: "a \\geq 0",
        variables: {
            x: { meaning: "实数" },
            a: { meaning: "界限" },
        },
    },
    "math.ineq.markov": {
        name: "马尔可夫不等式",
        description: "非负随机变量的尾部概率上界。",
        conditions: "X 非负；a > 0",
        variables: {
            P: { meaning: "概率" },
            X: { meaning: "随机变量" },
            a: { meaning: "阈值" },
            E: { meaning: "期望值" },
        },
    },
    "math.ineq.chebyshev": {
        name: "切比雪夫不等式",
        description: "用标准差给出偏离均值的概率上界。",
        conditions: "k > 0；方差有限",
        variables: {
            P: { meaning: "概率" },
            X: { meaning: "随机变量" },
            μ: { meaning: "均值" },
            σ: { meaning: "标准差" },
            k: { meaning: "偏差倍数" },
        },
    },
    "math.ineq.bernoulli": {
        name: "伯努利不等式",
        description: "1 加 x 的幂的线性下界。",
        conditions: "x \\geq -1，n \\geq 1 且为整数",
        variables: {
            x: { meaning: "实数" },
            n: { meaning: "整数指数" },
        },
    },
    "math.ineq.jensen-convex": {
        name: "琴生不等式",
        description: "凸函数在区间中点处的值不超过弦上的值。",
        conditions: "f 在包含 x 和 y 的区间上为凸函数",
        variables: {
            f: { meaning: "凸函数" },
            x: { meaning: "第一个点" },
            y: { meaning: "第二个点" },
        },
    },
    "math.ineq.reciprocal-sum": {
        name: "倒数和不等式",
        description: "正数与其倒数之和不小于 2。",
        conditions: "x, y > 0",
        variables: {
            x: { meaning: "第一个正数" },
            y: { meaning: "第二个正数" },
        },
    },
    "math.ineq.vector-triangle": {
        name: "三角不等式（向量）",
        description: "和的范数不超过范数之和。",
        conditions: "赋范向量空间",
        variables: {
            u: { meaning: "第一向量" },
            v: { meaning: "第二向量" },
        },
    },
    "math.ineq.exponential": {
        name: "指数不等式",
        description: "指数函数在原点处不低于其切线。",
        conditions: "所有实数 x",
        variables: {
            x: { meaning: "实指数" },
        },
    },
    "math.geometry.square-area": {
        name: "正方形的面积",
        description: "由边长求正方形的面积。",
        conditions: "欧几里得平面",
        variables: {
            A: { meaning: "面积" },
            s: { meaning: "边长" },
        },
    },
    "math.geometry.square-perimeter": {
        name: "正方形的周长",
        description: "由边长求正方形的周长。",
        conditions: "欧几里得平面",
        variables: {
            P: { meaning: "周长" },
            s: { meaning: "边长" },
        },
    },
    "math.geometry.rectangle-perimeter": {
        name: "矩形的周长",
        description: "矩形的周长。",
        conditions: "欧几里得平面",
        variables: {
            P: { meaning: "周长" },
            l: { meaning: "长度" },
            w: { meaning: "宽度" },
        },
    },
    "math.geometry.triangle-perimeter": {
        name: "三角形的周长",
        description: "由三边求三角形的周长。",
        conditions: "a、b、c 满足三角不等式",
        variables: {
            P: { meaning: "周长" },
            a: { meaning: "边 a" },
            b: { meaning: "边 b" },
            c: { meaning: "边 c" },
        },
    },
    "math.geometry.parallelogram-area": {
        name: "平行四边形的面积",
        description: "由底和对应的高求面积。",
        conditions: "b 与 h 互相垂直",
        variables: {
            A: { meaning: "面积" },
            b: { meaning: "底边" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.rhombus-area": {
        name: "菱形的面积",
        description: "由两条对角线求面积。",
        conditions: "对角线互相垂直",
        variables: {
            A: { meaning: "面积" },
            d_1: { meaning: "第一条对角线" },
            d_2: { meaning: "第二条对角线" },
        },
    },
    "math.geometry.kite-area": {
        name: "筝形的面积",
        description: "由两条互相垂直的对角线求面积。",
        conditions: "对角线互相垂直",
        variables: {
            A: { meaning: "面积" },
            p: { meaning: "第一条对角线" },
            q: { meaning: "第二条对角线" },
        },
    },
    "math.geometry.equilateral-triangle-area": {
        name: "等边三角形的面积",
        description: "由边长求等边三角形的面积。",
        conditions: "欧几里得平面",
        variables: {
            A: { meaning: "面积" },
            a: { meaning: "边长" },
        },
    },
    "math.geometry.triangle-inradius": {
        name: "三角形的内切圆半径",
        description: "用内切圆半径和半周长表示面积。",
        conditions: "r 为内切圆半径；s = (a+b+c)/2",
        variables: {
            A: { meaning: "面积" },
            r: { meaning: "内切圆半径" },
            s: { meaning: "半周长" },
        },
    },
    "math.geometry.triangle-circumradius": {
        name: "三角形的外接圆半径",
        description: "由三边和面积求外接圆半径。",
        conditions: "非退化三角形",
        variables: {
            R: { meaning: "外接圆半径" },
            a: { meaning: "边 a" },
            b: { meaning: "边 b" },
            c: { meaning: "边 c" },
            A: { meaning: "面积" },
        },
    },
    "math.geometry.triangle-median": {
        name: "三角形中线的长度",
        description: "由另外两边求边 a 上的中线。",
        conditions: "三边为 a、b、c 的三角形",
        variables: {
            m_a: { meaning: "边 a 上的中线" },
            a: { meaning: "边 a" },
            b: { meaning: "边 b" },
            c: { meaning: "边 c" },
        },
    },
    "math.geometry.angle-bisector": {
        name: "角平分线的长度",
        description: "边 a 所对角的内角平分线。",
        conditions: "三边为 a、b、c 的三角形",
        variables: {
            l_a: { meaning: "角平分线长度" },
            a: { meaning: "边 a" },
            b: { meaning: "边 b" },
            c: { meaning: "边 c" },
        },
    },
    "math.geometry.cube-volume": {
        name: "正方体的体积",
        description: "由棱长求正方体的体积。",
        conditions: "欧几里得空间",
        variables: {
            V: { meaning: "体积" },
            a: { meaning: "棱长" },
        },
    },
    "math.geometry.cube-surface": {
        name: "正方体的表面积",
        description: "由棱长求正方体的表面积。",
        conditions: "欧几里得空间",
        variables: {
            S: { meaning: "表面积" },
            a: { meaning: "棱长" },
        },
    },
    "math.geometry.box-volume": {
        name: "长方体的体积",
        description: "长方体的体积。",
        conditions: "欧几里得空间",
        variables: {
            V: { meaning: "体积" },
            l: { meaning: "长度" },
            w: { meaning: "宽度" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.pyramid-volume": {
        name: "棱锥的体积",
        description: "底面积乘高的三分之一。",
        conditions: "任意棱锥或圆锥",
        variables: {
            V: { meaning: "体积" },
            B: { meaning: "底面积" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.tetrahedron-volume": {
        name: "正四面体的体积",
        description: "由棱长求正四面体的体积。",
        conditions: "欧几里得空间",
        variables: {
            V: { meaning: "体积" },
            a: { meaning: "棱长" },
        },
    },
    "math.geometry.torus-volume": {
        name: "圆环体的体积",
        description: "由大半径和小半径求圆环体的体积。",
        conditions: "r < R",
        variables: {
            V: { meaning: "体积" },
            R: { meaning: "大半径" },
            r: { meaning: "小半径" },
        },
    },
    "math.geometry.torus-surface": {
        name: "圆环体的表面积",
        description: "圆环体的表面积。",
        conditions: "r < R",
        variables: {
            S: { meaning: "表面积" },
            R: { meaning: "大半径" },
            r: { meaning: "小半径" },
        },
    },
    "math.geometry.chord": {
        name: "圆的弦长",
        description: "由半径和到圆心的距离求弦长。",
        conditions: "0 \\leq d < r",
        variables: {
            c: { meaning: "弦长" },
            r: { meaning: "半径" },
            d: { meaning: "到圆心的距离" },
        },
    },
    "math.geometry.arc-length": {
        name: "弧长",
        description: "圆心角以弧度表示的圆弧长度。",
        conditions: "θ 以弧度为单位",
        variables: {
            s: { meaning: "弧长" },
            r: { meaning: "半径" },
            θ: { meaning: "圆心角" },
        },
    },
    "math.geometry.segment-area": {
        name: "弓形的面积",
        description: "弦与其弧之间的面积。",
        conditions: "0 \\leq \\theta \\leq 2\\pi",
        variables: {
            A: { meaning: "面积" },
            r: { meaning: "半径" },
            θ: { meaning: "圆心角" },
        },
    },
    "math.geometry.cone-lateral": {
        name: "圆锥的侧面积",
        description: "由底面半径和母线求侧面积。",
        conditions: "直圆锥",
        variables: {
            S: { meaning: "侧面积" },
            r: { meaning: "底面半径" },
            l: { meaning: "母线" },
        },
    },
    "math.geometry.cylinder-lateral": {
        name: "圆柱的侧面积",
        description: "直圆柱的侧面积。",
        conditions: "直圆柱",
        variables: {
            S: { meaning: "侧面积" },
            r: { meaning: "半径" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.cylinder-total": {
        name: "圆柱的表面积",
        description: "侧面积加上两个底面圆的面积。",
        conditions: "直圆柱",
        variables: {
            S: { meaning: "表面积" },
            r: { meaning: "半径" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.frustum-volume": {
        name: "圆台的体积",
        description: "圆台的体积。",
        conditions: "直圆台",
        variables: {
            V: { meaning: "体积" },
            h: { meaning: "高度" },
            R: { meaning: "下底半径" },
            r: { meaning: "上底半径" },
        },
    },
    "math.geometry.annulus-area": {
        name: "圆环的面积",
        description: "两个同心圆之间的面积。",
        conditions: "R > r",
        variables: {
            A: { meaning: "面积" },
            R: { meaning: "外半径" },
            r: { meaning: "内半径" },
        },
    },
    "math.geometry.polygon-perimeter": {
        name: "正多边形的周长",
        description: "由边数和边长求周长。",
        conditions: "n \\geq 3，且为整数",
        variables: {
            P: { meaning: "周长" },
            n: { meaning: "边数" },
            s: { meaning: "边长" },
        },
    },
    "math.geometry.polygon-apothem": {
        name: "正多边形的边心距",
        description: "中心到边的距离。",
        conditions: "n \\geq 3，且为整数",
        variables: {
            a: { meaning: "边心距" },
            s: { meaning: "边长" },
            n: { meaning: "边数" },
        },
    },
    "math.geometry.polygon-angle-sum": {
        name: "多边形的内角和",
        description: "内角和的弧度值。",
        conditions: "n \\geq 3，且为整数",
        variables: {
            S: { meaning: "内角和" },
            n: { meaning: "边数" },
        },
    },
    "math.geometry.polygon-exterior": {
        name: "正多边形的外角",
        description: "正 n 边形的外角。",
        conditions: "n \\geq 3，且为整数",
        variables: {
            θ: { meaning: "外角" },
            n: { meaning: "边数" },
        },
    },
    "math.geometry.euler-polyhedron": {
        name: "欧拉多面体公式",
        description: "凸多面体的顶点数、棱数和面数。",
        conditions: "凸多面体",
        variables: {
            V: { meaning: "顶点数" },
            E: { meaning: "棱数" },
            F: { meaning: "面数" },
        },
    },
    "math.geometry.right-triangle-inradius": {
        name: "直角三角形的内切圆半径",
        description: "由两直角边和斜边求内切圆半径。",
        conditions: "直角边为 a、b，斜边为 c 的直角三角形",
        variables: {
            r: { meaning: "内切圆半径" },
            a: { meaning: "直角边 a" },
            b: { meaning: "直角边 b" },
            c: { meaning: "斜边" },
        },
    },
    "math.geometry.ellipse-perimeter": {
        name: "椭圆的周长（拉马努金）",
        description: "拉马努金二阶近似。",
        conditions: "a \\geq b > 0；近似公式",
        variables: {
            P: { meaning: "周长" },
            a: { meaning: "半长轴" },
            b: { meaning: "半短轴" },
        },
    },
    "math.geometry.hemisphere-volume": {
        name: "半球的体积",
        description: "球体积的一半。",
        conditions: "欧几里得空间",
        variables: {
            V: { meaning: "体积" },
            r: { meaning: "半径" },
        },
    },
    "math.geometry.hemisphere-surface": {
        name: "半球的表面积",
        description: "曲面部分加上平的底面。",
        conditions: "实心半球",
        variables: {
            S: { meaning: "表面积" },
            r: { meaning: "半径" },
        },
    },
    "math.trig.sum-cosine": {
        name: "两角和公式（余弦）",
        description: "两角之和的余弦。",
        conditions: "所有实角",
        variables: {
            α: { meaning: "第一个角" },
            β: { meaning: "第二个角" },
        },
    },
    "math.trig.sum-tangent": {
        name: "两角和公式（正切）",
        description: "两角之和的正切。",
        conditions: "1 - \\tan\\alpha\\tan\\beta \\neq 0",
        variables: {
            α: { meaning: "第一个角" },
            β: { meaning: "第二个角" },
        },
    },
    "math.trig.difference-sine": {
        name: "两角差公式（正弦）",
        description: "两角之差的正弦。",
        conditions: "所有实角",
        variables: {
            α: { meaning: "第一个角" },
            β: { meaning: "第二个角" },
        },
    },
    "math.trig.difference-cosine": {
        name: "两角差公式（余弦）",
        description: "两角之差的余弦。",
        conditions: "所有实角",
        variables: {
            α: { meaning: "第一个角" },
            β: { meaning: "第二个角" },
        },
    },
    "math.trig.sum-to-product-sin": {
        name: "和差化积（正弦）",
        description: "把正弦之和化为乘积。",
        conditions: "所有实角",
        variables: {
            α: { meaning: "第一个角" },
            β: { meaning: "第二个角" },
        },
    },
    "math.trig.sum-to-product-cos": {
        name: "和差化积（余弦）",
        description: "把余弦之和化为乘积。",
        conditions: "所有实角",
        variables: {
            α: { meaning: "第一个角" },
            β: { meaning: "第二个角" },
        },
    },
    "math.trig.diff-to-product-cos": {
        name: "和差化积（余弦差）",
        description: "把余弦之差化为乘积。",
        conditions: "所有实角",
        variables: {
            α: { meaning: "第一个角" },
            β: { meaning: "第二个角" },
        },
    },
    "math.trig.product-sin-sin": {
        name: "积化和差（正弦乘正弦）",
        description: "把正弦之积表示为余弦之差。",
        conditions: "所有实角",
        variables: {
            α: { meaning: "第一个角" },
            β: { meaning: "第二个角" },
        },
    },
    "math.trig.product-cos-cos": {
        name: "积化和差（余弦乘余弦）",
        description: "把余弦之积表示为余弦之和。",
        conditions: "所有实角",
        variables: {
            α: { meaning: "第一个角" },
            β: { meaning: "第二个角" },
        },
    },
    "math.trig.sec-square": {
        name: "正割平方恒等式",
        description: "联系正切与正割。",
        conditions: "\\cos\\theta \\neq 0",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.csc-square": {
        name: "余割平方恒等式",
        description: "联系余切与余割。",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.double-angle-tangent": {
        name: "二倍角公式（正切）",
        description: "二倍角的正切。",
        conditions: "\\tan^2\\theta \\neq 1",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.half-angle-cosine": {
        name: "半角公式（余弦）",
        description: "半角的余弦。",
        conditions: "主值分支，\\theta \\in [0, 2\\pi]",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.half-angle-tangent": {
        name: "半角公式（正切）",
        description: "半角的正切。",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.triple-angle-sine": {
        name: "三倍角公式（正弦）",
        description: "三倍角的正弦。",
        conditions: "所有实角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.triple-angle-cosine": {
        name: "三倍角公式（余弦）",
        description: "三倍角的余弦。",
        conditions: "所有实角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.sine-squared": {
        name: "降幂公式（正弦平方）",
        description: "把正弦平方化为一次式。",
        conditions: "所有实角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.cosine-squared": {
        name: "降幂公式（余弦平方）",
        description: "把余弦平方化为一次式。",
        conditions: "所有实角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.arcsin-arccos": {
        name: "反正弦加反余弦",
        description: "互补的反三角函数。",
        conditions: "-1 \\leq x \\leq 1",
        variables: {
            x: { meaning: "自变量" },
        },
    },
    "math.trig.sin-arccos": {
        name: "反余弦的正弦",
        description: "正弦与反余弦的复合。",
        conditions: "-1 \\leq x \\leq 1",
        variables: {
            x: { meaning: "自变量" },
        },
    },
    "math.trig.hyperbolic-identity": {
        name: "双曲平方恒等式",
        description: "双曲函数中与平方关系式对应的恒等式。",
        conditions: "所有实数 x",
        variables: {
            x: { meaning: "实自变量" },
        },
    },
    "math.trig.hyperbolic-sum": {
        name: "双曲角加法公式（正弦）",
        description: "双曲和的正弦。",
        conditions: "所有实数 x 和 y",
        variables: {
            x: { meaning: "第一个自变量" },
            y: { meaning: "第二个自变量" },
        },
    },
    "math.trig.hyperbolic-tangent": {
        name: "双曲正切",
        description: "用双曲正弦和余弦表示正切。",
        conditions: "所有实数 x",
        variables: {
            x: { meaning: "实自变量" },
        },
    },
    "math.trig.cotangent-def": {
        name: "余切的定义",
        description: "余切是余弦与正弦之比。",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.secant-def": {
        name: "正割的定义",
        description: "正割是余弦的倒数。",
        conditions: "\\cos\\theta \\neq 0",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.cosecant-def": {
        name: "余割的定义",
        description: "余割是正弦的倒数。",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.negative-sine": {
        name: "正弦的奇对称性",
        description: "正弦是奇函数。",
        conditions: "所有实角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.negative-cosine": {
        name: "余弦的偶对称性",
        description: "余弦是偶函数。",
        conditions: "所有实角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.cofunction-tangent": {
        name: "余函数恒等式（正切）",
        description: "余角的正切。",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.law-of-tangents": {
        name: "正切定理",
        description: "把三角形的边与半角正切联系起来。",
        conditions: "任意三角形",
        variables: {
            a: { meaning: "边 a" },
            b: { meaning: "边 b" },
            A: { meaning: "边 a 所对的角" },
            B: { meaning: "边 b 所对的角" },
        },
    },
    "math.calculus.cos-derivative": {
        name: "余弦函数的导数",
        description: "余弦函数的导数。",
        conditions: "x 以弧度为单位",
        variables: {
            x: { meaning: "角度" },
        },
    },
    "math.calculus.tan-derivative": {
        name: "正切函数的导数",
        description: "正切函数的导数。",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "角度" },
        },
    },
    "math.calculus.cot-derivative": {
        name: "余切函数的导数",
        description: "余切函数的导数。",
        conditions: "\\sin x \\neq 0",
        variables: {
            x: { meaning: "角度" },
        },
    },
    "math.calculus.sec-derivative": {
        name: "正割函数的导数",
        description: "正割函数的导数。",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "角度" },
        },
    },
    "math.calculus.csc-derivative": {
        name: "余割函数的导数",
        description: "余割函数的导数。",
        conditions: "\\sin x \\neq 0",
        variables: {
            x: { meaning: "角度" },
        },
    },
    "math.calculus.arcsin-derivative": {
        name: "反正弦的导数",
        description: "反正弦的导数。",
        conditions: "|x| < 1",
        variables: {
            x: { meaning: "自变量" },
        },
    },
    "math.calculus.arctan-derivative": {
        name: "反正切的导数",
        description: "反正切的导数。",
        conditions: "所有实数 x",
        variables: {
            x: { meaning: "自变量" },
        },
    },
    "math.calculus.log-base-derivative": {
        name: "一般对数函数的导数",
        description: "任意底数对数的导数。",
        conditions: "x > 0，a > 0，a \\neq 1",
        variables: {
            x: { meaning: "自变量" },
            a: { meaning: "底数" },
        },
    },
    "math.calculus.exp-base-derivative": {
        name: "一般指数函数的导数",
        description: "任意底数指数函数的导数。",
        conditions: "a > 0",
        variables: {
            a: { meaning: "底数" },
            x: { meaning: "指数" },
        },
    },
    "math.calculus.sqrt-derivative": {
        name: "平方根函数的导数",
        description: "主平方根的导数。",
        conditions: "x > 0",
        variables: {
            x: { meaning: "被开方数" },
        },
    },
    "math.calculus.sinh-derivative": {
        name: "双曲正弦的导数",
        description: "双曲正弦的导数。",
        conditions: "所有实数 x",
        variables: {
            x: { meaning: "实自变量" },
        },
    },
    "math.calculus.cosh-derivative": {
        name: "双曲余弦的导数",
        description: "双曲余弦的导数。",
        conditions: "所有实数 x",
        variables: {
            x: { meaning: "实自变量" },
        },
    },
    "math.calculus.integral-sin": {
        name: "正弦的不定积分",
        description: "正弦函数的原函数。",
        conditions: "x 以弧度为单位",
        variables: {
            x: { meaning: "角度" },
            C: { meaning: "积分常数" },
        },
    },
    "math.calculus.integral-cos": {
        name: "余弦的不定积分",
        description: "余弦函数的原函数。",
        conditions: "x 以弧度为单位",
        variables: {
            x: { meaning: "角度" },
            C: { meaning: "积分常数" },
        },
    },
    "math.calculus.integral-exp": {
        name: "指数函数的不定积分",
        description: "指数函数的原函数。",
        conditions: "所有实数 x",
        variables: {
            x: { meaning: "指数" },
            C: { meaning: "积分常数" },
        },
    },
    "math.calculus.integral-reciprocal": {
        name: "倒数的不定积分",
        description: "x 分之一的原函数。",
        conditions: "x \\neq 0",
        variables: {
            x: { meaning: "变量" },
            C: { meaning: "积分常数" },
        },
    },
    "math.calculus.integral-sec-squared": {
        name: "正割平方的不定积分",
        description: "正割平方的原函数。",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "角度" },
            C: { meaning: "积分常数" },
        },
    },
    "math.calculus.integral-tan": {
        name: "正切的不定积分",
        description: "正切函数的原函数。",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "角度" },
            C: { meaning: "积分常数" },
        },
    },
    "math.calculus.integral-reversal": {
        name: "积分上下限互换",
        description: "交换上下限，积分变号。",
        conditions: "f 在 [a, b] 上可积",
        variables: {
            a: { meaning: "下限" },
            b: { meaning: "上限" },
            f: { meaning: "被积函数" },
            x: { meaning: "变量" },
        },
    },
    "math.calculus.newton-raphson": {
        name: "牛顿-拉夫森迭代",
        description: "由线性化得到的二次收敛求根法。",
        conditions: "f 可导；f'(x_n) \\neq 0；初值接近单根",
        variables: {
            "x_{n+1}": { meaning: "下一次迭代值" },
            x_n: { meaning: "当前迭代值" },
            f: { meaning: "函数" },
            n: { meaning: "迭代索引" },
        },
    },
    "math.calculus.mean-value": {
        name: "中值定理",
        description: "平均斜率在区间内部某点取到。",
        conditions: "f 在 [a, b] 上连续，在 (a, b) 内可导",
        variables: {
            f: { meaning: "函数" },
            c: { meaning: "中间点" },
            b: { meaning: "右端点" },
            a: { meaning: "左端点" },
        },
    },
    "math.calculus.rolle": {
        name: "罗尔定理",
        description: "两端点函数值相等时必有水平切线。",
        conditions: "f 在 [a, b] 上连续，在 (a, b) 内可导",
        variables: {
            f: { meaning: "函数" },
            a: { meaning: "左端点" },
            b: { meaning: "右端点" },
            c: { meaning: "临界点" },
        },
    },
    "math.calculus.riemann-sum": {
        name: "定积分的黎曼和表示",
        description: "积分作为矩形和的极限。",
        conditions: "f 在 [a, b] 上可积；Δx = (b-a)/n",
        variables: {
            a: { meaning: "下限" },
            b: { meaning: "上限" },
            f: { meaning: "被积函数" },
            x: { meaning: "变量" },
            n: { meaning: "子区间数" },
            i: { meaning: "子区间索引" },
            x_i: { meaning: "样本点" },
            Δ: { meaning: "子区间宽度" },
        },
    },
    "math.calculus.arc-length": {
        name: "曲线的弧长",
        description: "曲线 y = f(x) 的长度。",
        conditions: "f 在 [a, b] 上连续可导",
        variables: {
            L: { meaning: "弧长" },
            a: { meaning: "下限" },
            b: { meaning: "上限" },
            f: { meaning: "曲线" },
            x: { meaning: "位置" },
        },
    },
    "math.calculus.surface-revolution": {
        name: "旋转曲面面积",
        description: "曲线绕 x 轴旋转扫出的曲面面积。",
        conditions: "f \\geq 0 且连续可导",
        variables: {
            S: { meaning: "表面积" },
            a: { meaning: "下限" },
            b: { meaning: "上限" },
            f: { meaning: "轮廓" },
            x: { meaning: "位置" },
        },
    },
    "math.calculus.average-value": {
        name: "函数的平均值",
        description: "函数在区间上的平均高度。",
        conditions: "a < b；f 可积",
        variables: {
            f: { meaning: "函数" },
            a: { meaning: "下限" },
            b: { meaning: "上限" },
            x: { meaning: "变量" },
        },
    },
    "math.calculus.p-integral": {
        name: "收敛的 p 积分",
        description: "尾部广义积分的值。",
        conditions: "p > 1",
        variables: {
            x: { meaning: "变量" },
            p: { meaning: "指数" },
        },
    },
    "math.calculus.gaussian-integral": {
        name: "高斯积分",
        description: "标准高斯钟形曲线下的面积。",
        conditions: "绝对收敛",
        variables: {
            x: { meaning: "变量" },
        },
    },
    "math.calculus.gamma-factorial": {
        name: "整数处的伽马函数",
        description: "把阶乘推广为伽马函数。",
        conditions: "n 为正整数",
        variables: {
            Γ: { meaning: "伽马函数" },
            n: { meaning: "正整数" },
        },
    },
    "math.calculus.inverse-derivative": {
        name: "反函数的导数",
        description: "函数与其反函数的斜率互为倒数。",
        conditions: "f 可导且 f'(x) \\neq 0；y = f(x)",
        variables: {
            f: { meaning: "可逆函数" },
            y: { meaning: "输出值" },
            x: { meaning: "输入值" },
        },
    },
    "math.calculus.implicit-derivative": {
        name: "隐函数求导",
        description: "等值线 F(x, y) = 0 的斜率。",
        conditions: "F 可导；F_y \\neq 0",
        variables: {
            x: { meaning: "第一个变量" },
            y: { meaning: "第二个变量" },
            F_x: { meaning: "对 x 的偏导数" },
            F_y: { meaning: "对 y 的偏导数" },
        },
    },
    "math.calculus.gradient": {
        name: "标量场的梯度",
        description: "平面内偏导数构成的向量。",
        conditions: "f 可导",
        variables: {
            f: { meaning: "标量场" },
            x: { meaning: "第一个坐标" },
            y: { meaning: "第二个坐标" },
            i: { meaning: "x 方向的单位向量" },
            j: { meaning: "y 方向的单位向量" },
        },
    },
    "math.calculus.directional-derivative": {
        name: "方向导数",
        description: "沿单位方向的变化率。",
        conditions: "\\lVert u \\rVert = 1；f 可导",
        variables: {
            D: { meaning: "方向导数" },
            u: { meaning: "单位方向" },
            f: { meaning: "标量场" },
        },
    },
    "math.calculus.divergence": {
        name: "向量场的散度",
        description: "度量源密度的标量场。",
        conditions: "F 连续可导",
        variables: {
            F: { meaning: "向量场" },
            x: { meaning: "第一个坐标" },
            y: { meaning: "第二个坐标" },
            z: { meaning: "第三个坐标" },
        },
    },
    "math.calculus.laplacian": {
        name: "拉普拉斯算子",
        description: "各纯二阶偏导数之和。",
        conditions: "f 二阶可导",
        variables: {
            f: { meaning: "标量场" },
            x: { meaning: "第一个坐标" },
            y: { meaning: "第二个坐标" },
        },
    },
    "math.calculus.second-derivative-test": {
        name: "二阶导数判别法",
        description: "用海森行列式判定临界点类型。",
        conditions: "f 的临界点；D > 0 且 f_{xx} > 0 时为极小值",
        variables: {
            D: { meaning: "判别式" },
            "f_{xx}": { meaning: "对 x 的二阶偏导数" },
            "f_{yy}": { meaning: "对 y 的二阶偏导数" },
            "f_{xy}": { meaning: "混合偏导数" },
        },
    },
    "math.calculus.lagrange-multiplier": {
        name: "拉格朗日乘子条件",
        description: "约束最优解的驻点条件。",
        conditions: "在约束 g = 0 上 \\nabla g \\neq 0",
        variables: {
            f: { meaning: "目标函数" },
            λ: { meaning: "乘子" },
            g: { meaning: "约束条件" },
        },
    },
    "math.calculus.substitution": {
        name: "换元积分法",
        description: "反过来使用链式法则。",
        conditions: "g 连续可导",
        variables: {
            f: { meaning: "外层函数" },
            g: { meaning: "内层函数" },
            x: { meaning: "变量" },
            u: { meaning: "代换变量" },
        },
    },
    "math.calculus.radius-convergence": {
        name: "收敛半径",
        description: "由相邻系数之比求收敛半径。",
        conditions: "极限存在；关于 x 的幂级数",
        variables: {
            R: { meaning: "收敛半径" },
            n: { meaning: "索引" },
            a_n: { meaning: "系数" },
            "a_{n+1}": { meaning: "下一个系数" },
        },
    },
    "math.calculus.sin-x-limit": {
        name: "重要三角极限",
        description: "当 x 趋于 0 时正弦与 x 等价。",
        conditions: "x 以弧度为单位",
        variables: {
            x: { meaning: "角度" },
        },
    },
    "math.series.sum-fourth-powers": {
        name: "前 n 个四次方数之和",
        description: "四次方和的封闭形式。",
        conditions: "n \\geq 1，且为整数",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.binomial-sum": {
        name: "二项式系数之和",
        description: "n 元集合的子集总数。",
        conditions: "n \\geq 0，且为整数",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "集合大小" },
        },
    },
    "math.series.alternating-binomial": {
        name: "交错二项式系数和",
        description: "对每个正整数 n 都等于 0。",
        conditions: "n \\geq 1，且为整数",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.weighted-binomial": {
        name: "加权二项式系数和",
        description: "抛公平硬币时正面次数的期望按结果加权。",
        conditions: "n \\geq 1，且为整数",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.squared-binomial": {
        name: "二项式系数平方和",
        description: "中心二项式系数恒等式。",
        conditions: "n \\geq 0，且为整数",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.vandermonde": {
        name: "范德蒙德卷积",
        description: "从两个合并的集合中选取 r 个元素。",
        conditions: "非负整数；范围外的项为零",
        variables: {
            k: { meaning: "拆分索引" },
            m: { meaning: "第一个集合的大小" },
            n: { meaning: "第二个集合的大小" },
            r: { meaning: "选取的元素个数" },
        },
    },
    "math.series.ln": {
        name: "对数级数",
        description: "自然对数的墨卡托级数。",
        conditions: "-1 < x \\leq 1",
        variables: {
            x: { meaning: "自变量偏移" },
            n: { meaning: "索引" },
        },
    },
    "math.series.arctan": {
        name: "反正切级数",
        description: "反正切的格雷戈里级数。",
        conditions: "|x| \\leq 1",
        variables: {
            x: { meaning: "自变量" },
            n: { meaning: "索引" },
        },
    },
    "math.series.geometric-derivative": {
        name: "等比级数的导数",
        description: "求导后的等比级数。",
        conditions: "|x| < 1",
        variables: {
            n: { meaning: "索引" },
            x: { meaning: "比值" },
        },
    },
    "math.series.binomial": {
        name: "二项级数",
        description: "实指数的广义二项式展开。",
        conditions: "α 非整数时 |x| < 1",
        variables: {
            x: { meaning: "自变量" },
            α: { meaning: "指数" },
            n: { meaning: "索引" },
        },
    },
    "math.series.cosh": {
        name: "双曲余弦级数",
        description: "双曲余弦的麦克劳林级数。",
        conditions: "所有实数 x",
        variables: {
            x: { meaning: "自变量" },
            n: { meaning: "索引" },
        },
    },
    "math.series.sinh": {
        name: "双曲正弦级数",
        description: "双曲正弦的麦克劳林级数。",
        conditions: "所有实数 x",
        variables: {
            x: { meaning: "自变量" },
            n: { meaning: "索引" },
        },
    },
    "math.series.leibniz-pi": {
        name: "莱布尼茨圆周率级数",
        description: "奇数倒数交错级数。",
        conditions: "条件收敛",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.series.telescoping": {
        name: "裂项相消级数",
        description: "消去中间项后只剩一个极限项的级数。",
        conditions: "绝对收敛",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.series.odd-reciprocal-squares": {
        name: "奇数倒数的平方和",
        description: "奇数倒数平方之和等于 π²/8。",
        conditions: "绝对收敛",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.series.zeta-four": {
        name: "倒数四次方和",
        description: "黎曼 zeta 函数在 4 处的值。",
        conditions: "绝对收敛",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.series.ratio-test": {
        name: "比值判别法",
        description: "当 L < 1 时绝对收敛，当 L > 1 时发散。",
        conditions: "极限存在；最终 a_n \\neq 0",
        variables: {
            L: { meaning: "比值的极限" },
            n: { meaning: "索引" },
            "a_{n+1}": { meaning: "下一项" },
            a_n: { meaning: "当前项" },
        },
    },
    "math.series.root-test": {
        name: "根值判别法",
        description: "当 L < 1 时绝对收敛，当 L > 1 时发散。",
        conditions: "极限存在",
        variables: {
            L: { meaning: "根的极限" },
            n: { meaning: "索引" },
            a_n: { meaning: "项" },
        },
    },
    "math.series.p-series": {
        name: "p 级数",
        description: "当且仅当指数大于 1 时收敛。",
        conditions: "当且仅当 p > 1 时收敛",
        variables: {
            n: { meaning: "索引" },
            p: { meaning: "指数" },
        },
    },
    "math.series.alternating-estimate": {
        name: "交错级数余项估计",
        description: "截断误差不超过第一个被舍去的项。",
        conditions: "a_n 为正且单调递减趋于 0",
        variables: {
            S: { meaning: "级数和" },
            S_n: { meaning: "部分和" },
            n: { meaning: "项数" },
            "a_{n+1}": { meaning: "第一个被舍去的项" },
        },
    },
    "math.series.telescoping-partial": {
        name: "部分裂项和",
        description: "相邻乘积倒数的有限和。",
        conditions: "n \\geq 1，且为整数",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.arithmetico-geometric": {
        name: "差比数列求和",
        description: "对一次因子与等比项之积求和。",
        conditions: "r \\neq 1",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
            r: { meaning: "公比" },
        },
    },
    "math.series.wallis": {
        name: "沃利斯乘积",
        description: "收敛到 π/2 的无穷乘积。",
        conditions: "收敛",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.series.alternating-harmonic": {
        name: "交错调和级数",
        description: "等于 ln 2 的条件收敛级数。",
        conditions: "条件收敛",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.probability.empty-event": {
        name: "空事件的概率",
        description: "不可能事件的概率为零。",
        conditions: "柯尔莫哥洛夫公理",
        variables: {
            P: { meaning: "概率" },
        },
    },
    "math.probability.unit-bound": {
        name: "概率的上界",
        description: "任何事件的概率都不超过 1。",
        conditions: "柯尔莫哥洛夫公理",
        variables: {
            P: { meaning: "概率" },
            A: { meaning: "事件" },
        },
    },
    "math.probability.difference": {
        name: "集合差的概率",
        description: "从事件中去掉交集部分。",
        conditions: "任意事件",
        variables: {
            P: { meaning: "概率" },
            A: { meaning: "第一个事件" },
            B: { meaning: "第二个事件" },
        },
    },
    "math.probability.independence": {
        name: "事件的独立性",
        description: "定义随机独立性。",
        conditions: "当 A 与 B 独立时按定义成立",
        variables: {
            P: { meaning: "概率" },
            A: { meaning: "第一个事件" },
            B: { meaning: "第二个事件" },
        },
    },
    "math.probability.variance-identity": {
        name: "用矩表示的方差",
        description: "二阶矩减去均值的平方。",
        conditions: "二阶矩有限",
        variables: {
            X: { meaning: "随机变量" },
            E: { meaning: "期望值" },
        },
    },
    "math.probability.standard-deviation": {
        name: "标准差",
        description: "方差的平方根。",
        conditions: "方差有限",
        variables: {
            σ: { meaning: "标准差" },
            X: { meaning: "随机变量" },
        },
    },
    "math.probability.covariance": {
        name: "协方差",
        description: "中心化偏差乘积的期望。",
        conditions: "二阶矩有限",
        variables: {
            X: { meaning: "第一个变量" },
            Y: { meaning: "第二个变量" },
            μ: { meaning: "均值" },
            E: { meaning: "期望值" },
        },
    },
    "math.probability.correlation": {
        name: "相关系数",
        description: "取值在 [-1, 1] 的归一化协方差。",
        conditions: "\\sigma_X > 0，\\sigma_Y > 0",
        variables: {
            ρ: { meaning: "相关系数" },
            X: { meaning: "第一个变量" },
            Y: { meaning: "第二个变量" },
            σ: { meaning: "标准差" },
        },
    },
    "math.probability.geometric": {
        name: "几何分布",
        description: "直到第一次成功所需的试验次数。",
        conditions: "0 < p \\leq 1；k \\geq 1 且为整数",
        variables: {
            X: { meaning: "随机变量" },
            k: { meaning: "试验序号" },
            p: { meaning: "成功概率" },
        },
    },
    "math.probability.negative-binomial": {
        name: "负二项分布",
        description: "直到第 r 次成功所需的试验次数。",
        conditions: "0 < p \\leq 1；k \\geq r 且为整数",
        variables: {
            X: { meaning: "随机变量" },
            k: { meaning: "试验总数" },
            r: { meaning: "需要的成功次数" },
            p: { meaning: "成功概率" },
        },
    },
    "math.probability.hypergeometric": {
        name: "超几何分布",
        description: "不放回抽样时的成功次数。",
        conditions: "0 \\leq k \\leq K；n-k \\leq N-K",
        variables: {
            X: { meaning: "随机变量" },
            k: { meaning: "观测到的成功次数" },
            K: { meaning: "总体中的成功数" },
            N: { meaning: "总体大小" },
            n: { meaning: "样本量" },
        },
    },
    "math.probability.exponential-cdf": {
        name: "指数分布函数",
        description: "等待时间的累积分布。",
        conditions: "\\lambda > 0，x \\geq 0",
        variables: {
            F: { meaning: "分布函数" },
            x: { meaning: "时间" },
            λ: { meaning: "速率" },
        },
    },
    "math.probability.standardize": {
        name: "标准化",
        description: "把正态变量化为标准正态变量。",
        conditions: "\\sigma > 0",
        variables: {
            Z: { meaning: "标准分数" },
            X: { meaning: "随机变量" },
            μ: { meaning: "均值" },
            σ: { meaning: "标准差" },
        },
    },
    "math.probability.uniform-mean": {
        name: "均匀分布的均值",
        description: "均匀区间的中心。",
        conditions: "a < b",
        variables: {
            E: { meaning: "期望值" },
            X: { meaning: "随机变量" },
            a: { meaning: "下界" },
            b: { meaning: "上界" },
        },
    },
    "math.probability.uniform-variance": {
        name: "均匀分布的方差",
        description: "均匀分布的离散程度。",
        conditions: "a < b",
        variables: {
            X: { meaning: "随机变量" },
            a: { meaning: "下界" },
            b: { meaning: "上界" },
        },
    },
    "math.probability.binomial-mean": {
        name: "二项分布的均值",
        description: "n 次试验中的期望成功次数。",
        conditions: "0 \\leq p \\leq 1",
        variables: {
            E: { meaning: "期望值" },
            X: { meaning: "随机变量" },
            n: { meaning: "试验次数" },
            p: { meaning: "成功概率" },
        },
    },
    "math.probability.binomial-variance": {
        name: "二项分布的方差",
        description: "二项分布的离散程度。",
        conditions: "0 \\leq p \\leq 1",
        variables: {
            X: { meaning: "随机变量" },
            n: { meaning: "试验次数" },
            p: { meaning: "成功概率" },
        },
    },
    "math.probability.poisson-mean": {
        name: "泊松分布的均值",
        description: "期望次数等于速率。",
        conditions: "\\lambda > 0",
        variables: {
            E: { meaning: "期望值" },
            X: { meaning: "随机变量" },
            λ: { meaning: "平均速率" },
        },
    },
    "math.probability.poisson-variance": {
        name: "泊松分布的方差",
        description: "计数方差等于速率。",
        conditions: "\\lambda > 0",
        variables: {
            X: { meaning: "随机变量" },
            λ: { meaning: "平均速率" },
        },
    },
    "math.probability.memoryless": {
        name: "无记忆性",
        description: "指数分布不记得已经过去的时间。",
        conditions: "X 服从指数分布",
        variables: {
            P: { meaning: "概率" },
            X: { meaning: "等待时间" },
            s: { meaning: "已经过的时间" },
            t: { meaning: "额外时间" },
        },
    },
    "math.probability.total-expectation": {
        name: "全期望公式",
        description: "对条件变量逐层取期望。",
        conditions: "X 可积",
        variables: {
            E: { meaning: "期望值" },
            X: { meaning: "随机变量" },
            Y: { meaning: "条件变量" },
        },
    },
    "math.probability.cdf-definition": {
        name: "累积分布函数",
        description: "随机变量不超过 x 的概率。",
        conditions: "单调、右连续，极限为 0 和 1",
        variables: {
            F: { meaning: "分布函数" },
            x: { meaning: "阈值" },
            P: { meaning: "概率" },
            X: { meaning: "随机变量" },
        },
    },
    "math.combinatorics.factorial-recurrence": {
        name: "阶乘递推",
        description: "把阶乘化为前一个阶乘。",
        conditions: "n \\geq 1，且为整数",
        variables: {
            n: { meaning: "正整数" },
        },
    },
    "math.combinatorics.binomial-symmetry": {
        name: "二项式系数的对称性",
        description: "选 k 个等于选其余的。",
        conditions: "0 \\leq k \\leq n，且为整数",
        variables: {
            n: { meaning: "元素总数" },
            k: { meaning: "选取的元素个数" },
        },
    },
    "math.combinatorics.pascal": {
        name: "帕斯卡法则",
        description: "由上一行构造每个系数。",
        conditions: "1 \\leq k \\leq n-1，且为整数",
        variables: {
            n: { meaning: "行" },
            k: { meaning: "行中的位置" },
        },
    },
    "math.combinatorics.multinomial": {
        name: "多项式系数",
        description: "把 n 个元素分成 m 个有标号组的方法数。",
        conditions: "k_1 + k_2 + \\cdots + k_m = n",
        variables: {
            n: { meaning: "元素总数" },
            k_1: { meaning: "第一组大小" },
            k_2: { meaning: "第二组大小" },
            k_m: { meaning: "最后一组大小" },
            m: { meaning: "组数" },
        },
    },
    "math.combinatorics.circular-permutations": {
        name: "圆排列",
        description: "n 个不同元素围成一圈的排列。",
        conditions: "n \\geq 1 且为整数；旋转视为相同",
        variables: {
            n: { meaning: "元素个数" },
        },
    },
    "math.combinatorics.derangements": {
        name: "错排",
        description: "没有不动点的排列。",
        conditions: "n \\geq 0，且为整数",
        variables: {
            D_n: { meaning: "错排数" },
            n: { meaning: "元素个数" },
            k: { meaning: "索引" },
        },
    },
    "math.combinatorics.derangement-recurrence": {
        name: "错排递推",
        description: "无不动点排列数的递推。",
        conditions: "n \\geq 2 且为整数；D_1 = 0，D_2 = 1",
        variables: {
            D_n: { meaning: "错排数" },
            n: { meaning: "元素个数" },
        },
    },
    "math.combinatorics.stars-bars": {
        name: "隔板法",
        description: "把 n 个相同物品放入 k 个盒子的分配数。",
        conditions: "n \\geq 0、k \\geq 1 且为整数",
        variables: {
            n: { meaning: "物品数" },
            k: { meaning: "箱子数" },
        },
    },
    "math.combinatorics.subsets": {
        name: "子集个数",
        description: "n 元集合全部子集的个数。",
        conditions: "n \\geq 0，且为整数",
        variables: {
            n: { meaning: "集合大小" },
        },
    },
    "math.combinatorics.stirling-second": {
        name: "第二类斯特林数",
        description: "把 n 元集合分成 k 个非空块的划分数。",
        conditions: "0 \\leq k \\leq n，且为整数",
        variables: {
            S: { meaning: "斯特林数" },
            n: { meaning: "集合大小" },
            k: { meaning: "块数" },
            j: { meaning: "索引" },
        },
    },
    "math.combinatorics.catalan": {
        name: "卡塔兰数",
        description: "计数平衡括号串以及许多其他结构。",
        conditions: "n \\geq 0，且为整数",
        variables: {
            C_n: { meaning: "卡塔兰数" },
            n: { meaning: "阶" },
        },
    },
    "math.combinatorics.fibonacci": {
        name: "斐波那契递推",
        description: "每一项都是前两项之和。",
        conditions: "n \\geq 2 且为整数；F_0 = 0，F_1 = 1",
        variables: {
            F_n: { meaning: "斐波那契项" },
            n: { meaning: "索引" },
        },
    },
    "math.combinatorics.binet": {
        name: "比内公式",
        description: "斐波那契数的封闭形式。",
        conditions: "n \\geq 0 且为整数；φ = (1+√5)/2",
        variables: {
            F_n: { meaning: "斐波那契项" },
            φ: { meaning: "黄金比" },
            n: { meaning: "索引" },
        },
    },
    "math.combinatorics.hockey-stick": {
        name: "曲棍球棒恒等式",
        description: "帕斯卡三角的一列之和等于下一个元素。",
        conditions: "0 \\leq r \\leq n，且为整数",
        variables: {
            i: { meaning: "索引" },
            r: { meaning: "固定的下指标" },
            n: { meaning: "上限" },
        },
    },
    "math.combinatorics.binomial-ratio": {
        name: "二项式系数之比",
        description: "联系相邻的二项式系数。",
        conditions: "1 \\leq k \\leq n，且为整数",
        variables: {
            n: { meaning: "元素总数" },
            k: { meaning: "选取的元素个数" },
        },
    },
    "math.combinatorics.handshake": {
        name: "握手引理",
        description: "从 n 个元素中取无序对的数目。",
        conditions: "n \\geq 2，且为整数",
        variables: {
            n: { meaning: "人数" },
        },
    },
    "math.combinatorics.inclusion-exclusion": {
        name: "容斥原理（两个集合）",
        description: "两个集合并集的基数。",
        conditions: "有限集合",
        variables: {
            A: { meaning: "第一个集合" },
            B: { meaning: "第二个集合" },
        },
    },
    "math.combinatorics.bell-recurrence": {
        name: "贝尔数递推",
        description: "计数 n+1 元集合的划分数。",
        conditions: "n \\geq 0 且为整数；B_0 = 1",
        variables: {
            B: { meaning: "贝尔数" },
            n: { meaning: "集合大小" },
            k: { meaning: "索引" },
        },
    },
    "math.linalg.det-2x2": {
        name: "二阶行列式",
        description: "平面线性映射的有向面积伸缩因子。",
        conditions: "域上的方阵",
        variables: {
            a: { meaning: "左上元素" },
            b: { meaning: "右上元素" },
            c: { meaning: "左下元素" },
            d: { meaning: "右下元素" },
        },
    },
    "math.linalg.inverse-2x2": {
        name: "二阶矩阵的逆",
        description: "二阶矩阵逆的封闭形式。",
        conditions: "ad - bc \\neq 0",
        variables: {
            A: { meaning: "矩阵" },
            a: { meaning: "左上元素" },
            b: { meaning: "右上元素" },
            c: { meaning: "左下元素" },
            d: { meaning: "右下元素" },
        },
    },
    "math.linalg.eigen-equation": {
        name: "特征值方程",
        description: "矩阵只对该向量进行伸缩。",
        conditions: "v \\neq 0",
        variables: {
            A: { meaning: "矩阵" },
            v: { meaning: "特征向量" },
            λ: { meaning: "特征值" },
        },
    },
    "math.linalg.characteristic": {
        name: "特征多项式",
        description: "特征值是这个行列式的根。",
        conditions: "方阵 A",
        variables: {
            A: { meaning: "矩阵" },
            λ: { meaning: "特征值" },
            I: { meaning: "单位矩阵" },
        },
    },
    "math.linalg.trace": {
        name: "矩阵的迹",
        description: "对角元素之和。",
        conditions: "方阵",
        variables: {
            A: { meaning: "矩阵" },
            i: { meaning: "对角索引" },
            "a_{ii}": { meaning: "对角元素" },
        },
    },
    "math.linalg.det-product": {
        name: "乘积的行列式",
        description: "行列式具有乘性。",
        conditions: "同阶方阵",
        variables: {
            A: { meaning: "第一个矩阵" },
            B: { meaning: "第二个矩阵" },
        },
    },
    "math.linalg.det-inverse": {
        name: "逆矩阵的行列式",
        description: "矩阵取逆，行列式取倒数。",
        conditions: "\\det(A) \\neq 0",
        variables: {
            A: { meaning: "可逆矩阵" },
        },
    },
    "math.linalg.det-transpose": {
        name: "转置矩阵的行列式",
        description: "转置不改变行列式。",
        conditions: "方阵",
        variables: {
            A: { meaning: "方阵" },
        },
    },
    "math.linalg.rank-nullity": {
        name: "秩-零化度定理",
        description: "像与核的维数之和等于定义域的维数。",
        conditions: "A 是 n 列的矩阵",
        variables: {
            A: { meaning: "线性映射" },
            n: { meaning: "定义域维数" },
        },
    },
    "math.linalg.cramer": {
        name: "克拉默法则",
        description: "用行列式求解方阵线性方程组。",
        conditions: "\\det(A) \\neq 0",
        variables: {
            x_i: { meaning: "解的分量" },
            A_i: { meaning: "替换了列的矩阵" },
            A: { meaning: "系数矩阵" },
        },
    },
    "math.linalg.diagonalization": {
        name: "对角化",
        description: "把可对角化矩阵分解为特征数据。",
        conditions: "A 有特征向量基",
        variables: {
            A: { meaning: "矩阵" },
            P: { meaning: "特征向量矩阵" },
            D: { meaning: "特征值对角矩阵" },
        },
    },
    "math.linalg.eigen-sum": {
        name: "特征值之和",
        description: "特征值之和等于迹。",
        conditions: "按代数重数计数的方阵",
        variables: {
            i: { meaning: "索引" },
            n: { meaning: "矩阵阶数" },
            λ: { meaning: "特征值" },
            A: { meaning: "矩阵" },
        },
    },
    "math.linalg.eigen-product": {
        name: "特征值之积",
        description: "特征值之积等于行列式。",
        conditions: "按代数重数计数的方阵",
        variables: {
            i: { meaning: "索引" },
            n: { meaning: "矩阵阶数" },
            λ: { meaning: "特征值" },
            A: { meaning: "矩阵" },
        },
    },
    "math.linalg.cayley-hamilton": {
        name: "凯莱-哈密顿定理",
        description: "每个矩阵都满足自身的特征多项式。",
        conditions: "域上的方阵",
        variables: {
            p: { meaning: "特征多项式" },
            A: { meaning: "矩阵" },
        },
    },
    "math.linalg.rank-product": {
        name: "乘积的秩",
        description: "相乘不会增大秩。",
        conditions: "形状相容",
        variables: {
            A: { meaning: "第一个矩阵" },
            B: { meaning: "第二个矩阵" },
        },
    },
    "math.linalg.lu": {
        name: "LU 分解",
        description: "把矩阵分解为下三角和上三角矩阵。",
        conditions: "各阶顺序主子式非零（不选主元）",
        variables: {
            A: { meaning: "矩阵" },
            L: { meaning: "下三角矩阵" },
            U: { meaning: "上三角矩阵" },
        },
    },
    "math.linalg.svd": {
        name: "奇异值分解",
        description: "正交因子与奇异值对角阵的分解。",
        conditions: "实矩阵或复矩阵；U 与 V 正交",
        variables: {
            A: { meaning: "矩阵" },
            U: { meaning: "左奇异向量" },
            Σ: { meaning: "奇异值矩阵" },
            V: { meaning: "右奇异向量" },
        },
    },
    "math.linalg.positive-definite": {
        name: "正定性",
        description: "对称矩阵满足此条件时为正定。",
        conditions: "x \\neq 0；所有特征值为正",
        variables: {
            x: { meaning: "非零向量" },
            A: { meaning: "对称矩阵" },
        },
    },
    "math.linalg.det-triangular": {
        name: "三角矩阵的行列式",
        description: "行列式等于对角元素之积。",
        conditions: "二阶上三角矩阵",
        variables: {
            a: { meaning: "第一个对角元素" },
            b: { meaning: "非对角元素" },
            c: { meaning: "第二个对角元素" },
        },
    },
    "math.linalg.trace-product": {
        name: "迹的循环性质",
        description: "迹在循环置换下不变。",
        conditions: "形状相容，使两个乘积均为方阵",
        variables: {
            A: { meaning: "第一个矩阵" },
            B: { meaning: "第二个矩阵" },
        },
    },
    "math.linalg.adjugate": {
        name: "用伴随矩阵求逆",
        description: "用伴随矩阵求逆。",
        conditions: "\\det(A) \\neq 0",
        variables: {
            A: { meaning: "可逆矩阵" },
        },
    },
    "math.linalg.qr": {
        name: "QR 分解",
        description: "把矩阵分解为正交矩阵和三角矩阵。",
        conditions: "A 列满秩",
        variables: {
            A: { meaning: "矩阵" },
            Q: { meaning: "正交矩阵" },
            R: { meaning: "上三角矩阵" },
        },
    },
    "math.matrices.addition": {
        name: "矩阵加法",
        description: "元素按分量相加。",
        conditions: "A 与 B 形状相同",
        variables: {
            A: { meaning: "第一个矩阵" },
            B: { meaning: "第二个矩阵" },
            i: { meaning: "行索引" },
            j: { meaning: "列索引" },
            "a_{ij}": { meaning: "A 的元素" },
            "b_{ij}": { meaning: "B 的元素" },
        },
    },
    "math.matrices.multiplication": {
        name: "矩阵乘法",
        description: "第一个矩阵的行与第二个矩阵的列相乘。",
        conditions: "A 的列数等于 B 的行数",
        variables: {
            A: { meaning: "第一个矩阵" },
            B: { meaning: "第二个矩阵" },
            i: { meaning: "行索引" },
            j: { meaning: "列索引" },
            k: { meaning: "求和索引" },
            "a_{ik}": { meaning: "A 的元素" },
            "b_{kj}": { meaning: "B 的元素" },
        },
    },
    "math.matrices.transpose-product": {
        name: "乘积的转置",
        description: "转置把因子的顺序颠倒。",
        conditions: "形状相容",
        variables: {
            A: { meaning: "第一个矩阵" },
            B: { meaning: "第二个矩阵" },
        },
    },
    "math.matrices.inverse-product": {
        name: "乘积的逆",
        description: "求逆把因子的顺序颠倒。",
        conditions: "A 与 B 可逆",
        variables: {
            A: { meaning: "第一个矩阵" },
            B: { meaning: "第二个矩阵" },
        },
    },
    "math.matrices.rotation": {
        name: "旋转矩阵",
        description: "平面内的逆时针旋转。",
        conditions: "θ 以弧度为单位",
        variables: {
            R: { meaning: "旋转矩阵" },
            θ: { meaning: "旋转角" },
        },
    },
    "math.matrices.commutator": {
        name: "矩阵交换子",
        description: "度量交换性的缺失。",
        conditions: "同阶方阵",
        variables: {
            A: { meaning: "第一个矩阵" },
            B: { meaning: "第二个矩阵" },
        },
    },
    "math.matrices.orthogonal": {
        name: "正交矩阵",
        description: "各列构成标准正交基。",
        conditions: "实方阵",
        variables: {
            Q: { meaning: "正交矩阵" },
            I: { meaning: "单位矩阵" },
        },
    },
    "math.matrices.symmetric": {
        name: "对称矩阵",
        description: "等于其转置的矩阵。",
        conditions: "方阵",
        variables: {
            A: { meaning: "矩阵" },
        },
    },
    "math.matrices.skew-symmetric": {
        name: "反对称矩阵",
        description: "等于其转置的相反数的矩阵。",
        conditions: "方阵；对角元素为零",
        variables: {
            A: { meaning: "矩阵" },
        },
    },
    "math.matrices.idempotent": {
        name: "幂等矩阵",
        description: "投影矩阵等于自身的平方。",
        conditions: "方阵",
        variables: {
            A: { meaning: "矩阵" },
        },
    },
    "math.matrices.nilpotent": {
        name: "幂零矩阵",
        description: "矩阵的某个幂为零矩阵。",
        conditions: "k 为正整数",
        variables: {
            A: { meaning: "矩阵" },
            k: { meaning: "幂零指数" },
        },
    },
    "math.matrices.diagonal-power": {
        name: "对角矩阵的幂",
        description: "对角矩阵求幂即对每个对角元素求幂。",
        conditions: "k 为非负整数",
        variables: {
            D: { meaning: "对角矩阵" },
            k: { meaning: "指数" },
            d_1: { meaning: "第一个对角元素" },
            d_n: { meaning: "最后一个对角元素" },
            n: { meaning: "矩阵阶数" },
        },
    },
    "math.matrices.frobenius-norm": {
        name: "弗罗贝尼乌斯范数",
        description: "各元素的欧几里得范数。",
        conditions: "任意实矩阵或复矩阵",
        variables: {
            A: { meaning: "矩阵" },
            i: { meaning: "行索引" },
            j: { meaning: "列索引" },
            "a_{ij}": { meaning: "矩阵元素" },
        },
    },
    "math.matrices.vandermonde-determinant": {
        name: "范德蒙德行列式",
        description: "两个节点重合时行列式为零。",
        conditions: "节点互异时行列式非零",
        variables: {
            x_1: { meaning: "第一个节点" },
            x_2: { meaning: "第二个节点" },
            x_3: { meaning: "第三个节点" },
            i: { meaning: "行索引" },
            j: { meaning: "列索引" },
        },
    },
    "math.vectors.dot-components": {
        name: "点积（分量形式）",
        description: "由坐标计算内积。",
        conditions: "维数相同的向量",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
            i: { meaning: "索引" },
            n: { meaning: "维数" },
            a_i: { meaning: "a 的分量" },
            b_i: { meaning: "b 的分量" },
        },
    },
    "math.vectors.dot-geometric": {
        name: "点积（几何形式）",
        description: "由长度和夹角计算内积。",
        conditions: "欧几里得空间",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
            θ: { meaning: "两向量夹角" },
        },
    },
    "math.vectors.cross-magnitude": {
        name: "叉积的模",
        description: "两向量张成的平行四边形的面积。",
        conditions: "三维欧几里得空间",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
            θ: { meaning: "两向量夹角" },
        },
    },
    "math.vectors.triple-product": {
        name: "混合积",
        description: "平行六面体的有向体积。",
        conditions: "三维欧几里得空间",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
            c: { meaning: "第三向量" },
        },
    },
    "math.vectors.norm": {
        name: "欧几里得范数",
        description: "由点积诱导的长度。",
        conditions: "欧几里得空间",
        variables: {
            a: { meaning: "向量" },
            i: { meaning: "索引" },
            n: { meaning: "维数" },
            a_i: { meaning: "分量" },
        },
    },
    "math.vectors.unit": {
        name: "单位向量",
        description: "把向量归一化为单位长度。",
        conditions: "u \\neq 0",
        variables: {
            u: { meaning: "向量" },
        },
    },
    "math.vectors.addition": {
        name: "向量加法",
        description: "向量按分量相加。",
        conditions: "维数相同的向量",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
            i: { meaning: "分量索引" },
        },
    },
    "math.vectors.scalar-multiplication": {
        name: "数乘",
        description: "标量对每个分量进行缩放。",
        conditions: "任意标量与向量",
        variables: {
            λ: { meaning: "标量" },
            a: { meaning: "向量" },
            i: { meaning: "分量索引" },
        },
    },
    "math.vectors.projection": {
        name: "向量投影",
        description: "v 沿 u 方向的分量。",
        conditions: "u \\neq 0",
        variables: {
            u: { meaning: "方向向量" },
            v: { meaning: "被投影的向量" },
        },
    },
    "math.vectors.perpendicular": {
        name: "垂直的判定",
        description: "内积为零意味着正交。",
        conditions: "逆命题要求向量非零",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
        },
    },
    "math.vectors.distributive": {
        name: "点积的分配律",
        description: "内积对第二个变量是线性的。",
        conditions: "维数相同的向量",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
            c: { meaning: "第三向量" },
        },
    },
    "math.vectors.distance": {
        name: "向量间的距离",
        description: "差向量的长度。",
        conditions: "欧几里得空间",
        variables: {
            d: { meaning: "距离" },
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
        },
    },
    "math.vectors.cross-anticommutative": {
        name: "叉积的反交换性",
        description: "交换因子顺序会变号。",
        conditions: "三维欧几里得空间",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
        },
    },
    "math.vectors.triple-product-expansion": {
        name: "向量三重积",
        description: "展开嵌套的叉积。",
        conditions: "三维欧几里得空间",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
            c: { meaning: "第三向量" },
        },
    },
    "math.numbertheory.division-algorithm": {
        name: "带余除法",
        description: "整数除法的商和余数。",
        conditions: "a、q 为整数；b > 0",
        variables: {
            a: { meaning: "被除数" },
            b: { meaning: "除数" },
            q: { meaning: "商" },
            r: { meaning: "余数" },
        },
    },
    "math.numbertheory.euclid": {
        name: "欧几里得算法",
        description: "通过辗转相除求最大公约数。",
        conditions: "b \\neq 0；正整数",
        variables: {
            a: { meaning: "第一个整数" },
            b: { meaning: "第二个整数" },
        },
    },
    "math.numbertheory.lcm-gcd": {
        name: "最小公倍数与最大公约数之积",
        description: "最小公倍数与最大公约数之积。",
        conditions: "a, b > 0",
        variables: {
            a: { meaning: "第一个正整数" },
            b: { meaning: "第二个正整数" },
        },
    },
    "math.numbertheory.congruence": {
        name: "同余的定义",
        description: "两个整数之差可被整除时同余。",
        conditions: "n > 0",
        variables: {
            a: { meaning: "第一个整数" },
            b: { meaning: "第二个整数" },
            n: { meaning: "模数" },
        },
    },
    "math.numbertheory.fermat-little": {
        name: "费马小定理",
        description: "模素数时指数运算具有周期性。",
        conditions: "p 为素数",
        variables: {
            a: { meaning: "整数底数" },
            p: { meaning: "素数模数" },
        },
    },
    "math.numbertheory.euler-theorem": {
        name: "欧拉定理",
        description: "把费马小定理推广到合数模。",
        conditions: "gcd(a, n) = 1；n \\geq 1",
        variables: {
            a: { meaning: "整数底数" },
            φ: { meaning: "欧拉函数" },
            n: { meaning: "模数" },
        },
    },
    "math.numbertheory.wilson": {
        name: "威尔逊定理",
        description: "用阶乘同余刻画素数。",
        conditions: "p 为素数",
        variables: {
            p: { meaning: "素数模数" },
        },
    },
    "math.numbertheory.divisor-sum": {
        name: "约数之和",
        description: "所有正约数之和。",
        conditions: "n \\geq 1",
        variables: {
            σ: { meaning: "约数之和" },
            n: { meaning: "正整数" },
            d: { meaning: "除数" },
        },
    },
    "math.numbertheory.totient-product": {
        name: "欧拉函数公式",
        description: "由素因子计算欧拉函数。",
        conditions: "n \\geq 1；对互异素因子求积",
        variables: {
            φ: { meaning: "欧拉函数" },
            n: { meaning: "正整数" },
            p: { meaning: "素因子" },
        },
    },
    "math.numbertheory.totient-sum": {
        name: "约数欧拉函数之和",
        description: "各约数的欧拉函数之和等于 n。",
        conditions: "n \\geq 1",
        variables: {
            d: { meaning: "除数" },
            n: { meaning: "正整数" },
            φ: { meaning: "欧拉函数" },
        },
    },
    "math.numbertheory.divisor-count": {
        name: "约数个数",
        description: "由素因数分解计算约数个数。",
        conditions: "n = p_1^{a_1}\\cdots p_k^{a_k}",
        variables: {
            τ: { meaning: "约数个数" },
            n: { meaning: "正整数" },
            k: { meaning: "素因子个数" },
            a_i: { meaning: "素因子的指数" },
        },
    },
    "math.numbertheory.sigma-prime-power": {
        name: "素数幂的约数和",
        description: "对素数各次幂求和所得的等比和。",
        conditions: "p 为素数，k \\geq 0 且为整数",
        variables: {
            σ: { meaning: "约数之和" },
            p: { meaning: "素数" },
            k: { meaning: "指数" },
        },
    },
    "math.numbertheory.pythagorean-triple": {
        name: "勾股数的欧几里得公式",
        description: "生成本原直角三角形。",
        conditions: "m > n > 0；本原勾股数要求互素且奇偶性相反",
        variables: {
            a: { meaning: "第一条直角边" },
            b: { meaning: "第二条直角边" },
            c: { meaning: "斜边" },
            m: { meaning: "较大的参数" },
            n: { meaning: "较小的参数" },
        },
    },
    "math.numbertheory.binomial-divisibility": {
        name: "二项式系数的素数整除性",
        description: "中间的二项式系数能被该素数整除。",
        conditions: "p 为素数；0 < k < p",
        variables: {
            p: { meaning: "素数" },
            k: { meaning: "索引" },
        },
    },
    "math.analytic.midpoint": {
        name: "线段的中点",
        description: "平面上两点的中点。",
        conditions: "欧几里得平面",
        variables: {
            M: { meaning: "中点" },
            x_1: { meaning: "第一个 x 坐标" },
            x_2: { meaning: "第二个 x 坐标" },
            y_1: { meaning: "第一个 y 坐标" },
            y_2: { meaning: "第二个 y 坐标" },
        },
    },
    "math.analytic.slope": {
        name: "直线的斜率",
        description: "两点之间的纵坐标增量与横坐标增量之比。",
        conditions: "x_1 \\neq x_2",
        variables: {
            m: { meaning: "斜率" },
            x_1: { meaning: "第一个 x 坐标" },
            x_2: { meaning: "第二个 x 坐标" },
            y_1: { meaning: "第一个 y 坐标" },
            y_2: { meaning: "第二个 y 坐标" },
        },
    },
    "math.analytic.slope-intercept": {
        name: "斜截式",
        description: "非竖直直线的方程。",
        conditions: "所有实数 x",
        variables: {
            y: { meaning: "因变量坐标" },
            m: { meaning: "斜率" },
            x: { meaning: "自变量坐标" },
            b: { meaning: "y 轴截距" },
        },
    },
    "math.analytic.point-slope": {
        name: "点斜式",
        description: "过某点且斜率已知的直线。",
        conditions: "所有实数 x",
        variables: {
            y: { meaning: "因变量坐标" },
            y_1: { meaning: "点的 y 坐标" },
            m: { meaning: "斜率" },
            x: { meaning: "自变量坐标" },
            x_1: { meaning: "点的 x 坐标" },
        },
    },
    "math.analytic.general-line": {
        name: "直线的一般式",
        description: "平面内直线的隐式形式。",
        conditions: "A 与 B 不同时为零",
        variables: {
            A: { meaning: "x 的系数" },
            B: { meaning: "y 的系数" },
            C: { meaning: "常数" },
            x: { meaning: "横坐标" },
            y: { meaning: "纵坐标" },
        },
    },
    "math.analytic.point-line-distance": {
        name: "点到直线的距离",
        description: "点到直线的垂直距离。",
        conditions: "A 与 B 不同时为零",
        variables: {
            d: { meaning: "距离" },
            A: { meaning: "x 的系数" },
            B: { meaning: "y 的系数" },
            C: { meaning: "常数" },
            x_0: { meaning: "点的 x 坐标" },
            y_0: { meaning: "点的 y 坐标" },
        },
    },
    "math.analytic.circle": {
        name: "圆的方程",
        description: "圆心在 (h, k) 的圆。",
        conditions: "r > 0",
        variables: {
            x: { meaning: "横坐标" },
            h: { meaning: "圆心横坐标" },
            y: { meaning: "纵坐标" },
            k: { meaning: "圆心纵坐标" },
            r: { meaning: "半径" },
        },
    },
    "math.analytic.ellipse": {
        name: "椭圆的方程",
        description: "中心在原点的椭圆。",
        conditions: "a, b > 0",
        variables: {
            x: { meaning: "横坐标" },
            a: { meaning: "半长轴" },
            y: { meaning: "纵坐标" },
            b: { meaning: "半短轴" },
        },
    },
    "math.analytic.hyperbola": {
        name: "双曲线的方程",
        description: "沿 x 轴开口的双曲线。",
        conditions: "a, b > 0",
        variables: {
            x: { meaning: "横坐标" },
            a: { meaning: "实半轴" },
            y: { meaning: "纵坐标" },
            b: { meaning: "共轭半轴" },
        },
    },
    "math.analytic.parabola": {
        name: "抛物线的方程",
        description: "顶点为 (h, k)、焦参数为 p 的抛物线。",
        conditions: "p \\neq 0",
        variables: {
            x: { meaning: "横坐标" },
            h: { meaning: "顶点横坐标" },
            p: { meaning: "焦参数" },
            y: { meaning: "纵坐标" },
            k: { meaning: "顶点纵坐标" },
        },
    },
    "math.analytic.ellipse-eccentricity": {
        name: "椭圆的离心率",
        description: "介于圆与退化椭圆之间的形状度量。",
        conditions: "0 < b \\leq a",
        variables: {
            e: { meaning: "离心率" },
            a: { meaning: "半长轴" },
            b: { meaning: "半短轴" },
        },
    },
    "math.analytic.hyperbola-asymptotes": {
        name: "双曲线的渐近线",
        description: "远离中心时趋近的直线。",
        conditions: "a > 0",
        variables: {
            y: { meaning: "纵坐标" },
            a: { meaning: "实半轴" },
            b: { meaning: "共轭半轴" },
            x: { meaning: "横坐标" },
        },
    },
    "math.analytic.perpendicular-lines": {
        name: "互相垂直的直线",
        description: "两条互相垂直直线的斜率之积。",
        conditions: "两条直线都不竖直",
        variables: {
            m_1: { meaning: "第一条直线的斜率" },
            m_2: { meaning: "第二条直线的斜率" },
        },
    },
    "math.analytic.triangle-area-coordinates": {
        name: "由坐标求三角形面积",
        description: "三角形的鞋带公式。",
        conditions: "三个顶点不共线",
        variables: {
            A: { meaning: "面积" },
            x_1: { meaning: "第一个顶点的 x 坐标" },
            x_2: { meaning: "第二个顶点的 x 坐标" },
            x_3: { meaning: "第三个顶点的 x 坐标" },
            y_1: { meaning: "第一个顶点的 y 坐标" },
            y_2: { meaning: "第二个顶点的 y 坐标" },
            y_3: { meaning: "第三个顶点的 y 坐标" },
        },
    },
    "math.diffeq.exponential-solution": {
        name: "指数增长方程",
        description: "最简单的一阶线性方程。",
        conditions: "k 为常数",
        variables: {
            y: { meaning: "状态" },
            x: { meaning: "自变量" },
            k: { meaning: "速率常数" },
            C: { meaning: "初始常数" },
        },
    },
    "math.diffeq.characteristic": {
        name: "特征方程",
        description: "二阶线性常微分方程的辅助方程。",
        conditions: "a \\neq 0；常系数",
        variables: {
            a: { meaning: "二阶导数系数" },
            r: { meaning: "特征根" },
            b: { meaning: "一阶导数系数" },
            c: { meaning: "函数项系数" },
        },
    },
    "math.diffeq.damped-oscillator": {
        name: "阻尼谐振子",
        description: "带阻尼的质量-弹簧系统。",
        conditions: "m > 0；撇号表示对时间的导数",
        variables: {
            m: { meaning: "质量" },
            x: { meaning: "位移" },
            c: { meaning: "阻尼系数" },
            k: { meaning: "弹簧常数" },
        },
    },
    "math.diffeq.harmonic": {
        name: "简谐振子",
        description: "角频率为 ω 的无阻尼振子。",
        conditions: "\\omega > 0",
        variables: {
            x: { meaning: "位移" },
            ω: { meaning: "角频率" },
        },
    },
    "math.diffeq.logistic": {
        name: "逻辑斯谛方程",
        description: "有环境容纳量的种群增长。",
        conditions: "r, K > 0",
        variables: {
            P: { meaning: "种群数量" },
            t: { meaning: "时间" },
            r: { meaning: "增长率" },
            K: { meaning: "环境容纳量" },
        },
    },
    "math.diffeq.newton-cooling": {
        name: "牛顿冷却定律",
        description: "温度趋于环境温度。",
        conditions: "k > 0",
        variables: {
            T: { meaning: "温度" },
            t: { meaning: "时间" },
            k: { meaning: "冷却常数" },
            T_a: { meaning: "环境温度" },
        },
    },
    "math.diffeq.newton-cooling-solution": {
        name: "牛顿冷却方程的解",
        description: "指数式趋近环境温度。",
        conditions: "k > 0",
        variables: {
            T: { meaning: "温度" },
            t: { meaning: "时间" },
            T_a: { meaning: "环境温度" },
            T_0: { meaning: "初始温度" },
            k: { meaning: "冷却常数" },
        },
    },
    "math.diffeq.radioactive-decay": {
        name: "放射性衰变",
        description: "不稳定原子核数的指数衰减。",
        conditions: "\\lambda > 0",
        variables: {
            N: { meaning: "原子核数" },
            t: { meaning: "时间" },
            N_0: { meaning: "初始数量" },
            λ: { meaning: "衰变常数" },
        },
    },
    "math.diffeq.separation": {
        name: "分离变量法",
        description: "把可分离方程拆成两个积分。",
        conditions: "g(y) \\neq 0",
        variables: {
            y: { meaning: "因变量" },
            x: { meaning: "自变量" },
            f: { meaning: "x 的函数" },
            g: { meaning: "y 的函数" },
        },
    },
    "math.diffeq.wronskian": {
        name: "朗斯基行列式",
        description: "检验解是否线性无关的行列式。",
        conditions: "各解可导",
        variables: {
            W: { meaning: "朗斯基行列式" },
            y_1: { meaning: "第一个解" },
            y_2: { meaning: "第二个解" },
        },
    },
    "math.diffeq.integrating-factor": {
        name: "积分因子",
        description: "使线性常微分方程成为恰当方程的因子。",
        conditions: "p 连续",
        variables: {
            μ: { meaning: "积分因子" },
            x: { meaning: "自变量" },
            p: { meaning: "系数函数" },
        },
    },
    "math.diffeq.exact": {
        name: "恰当微分方程",
        description: "势函数存在的可积性条件。",
        conditions: "M 与 N 在单连通区域上连续可导",
        variables: {
            M: { meaning: "第一个分量" },
            N: { meaning: "第二个分量" },
            x: { meaning: "第一个变量" },
            y: { meaning: "第二个变量" },
        },
    },
    "math.diffeq.heat": {
        name: "热传导方程",
        description: "温度或浓度的扩散。",
        conditions: "\\alpha > 0",
        variables: {
            u: { meaning: "场" },
            t: { meaning: "时间" },
            α: { meaning: "扩散率" },
            x: { meaning: "位置" },
        },
    },
    "math.diffeq.logistic-solution": {
        name: "逻辑斯谛方程的解",
        description: "S 形种群曲线。",
        conditions: "0 < P_0 < K；r > 0",
        variables: {
            P: { meaning: "种群数量" },
            t: { meaning: "时间" },
            K: { meaning: "环境容纳量" },
            P_0: { meaning: "初始种群数量" },
            r: { meaning: "增长率" },
        },
    },
};

export default { locale, formulas };
