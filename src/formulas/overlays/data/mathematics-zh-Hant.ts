import type { FormulaOverlay, OverlayLocale } from "../types.js";

const locale: OverlayLocale = "zh-Hant";

const formulas: Record<string, FormulaOverlay> = {
    "math.algebra.quadratic": {
        name: "二次方程式求根公式",
        description: "二次方程式的根。",
        conditions: "a \\neq 0；當 b^2 - 4ac \\geq 0 時有實根",
        variables: {
            a: { meaning: "首項係數" },
            b: { meaning: "一次項係數" },
            c: { meaning: "常數項" },
            x: { meaning: "未知數" },
        },
    },
    "math.algebra.binomial-square": {
        name: "二項式的平方",
        description: "和的平方展開式。",
        conditions: "在任意交換環中成立",
        variables: {
            a: { meaning: "首項" },
            b: { meaning: "第二項" },
        },
    },
    "math.algebra.difference-squares": {
        name: "平方差",
        description: "兩個平方之差的因式分解。",
        conditions: "在任意交換環中成立",
        variables: {
            a: { meaning: "首項" },
            b: { meaning: "第二項" },
        },
    },
    "math.algebra.cube-sum": {
        name: "和的立方",
        description: "和的立方展開式。",
        conditions: "在任意交換環中成立",
        variables: {
            a: { meaning: "首項" },
            b: { meaning: "第二項" },
        },
    },
    "math.algebra.log-product": {
        name: "積的對數",
        description: "積化為對數之和。",
        conditions: "b > 0，b \\neq 1，x > 0，y > 0",
        variables: {
            b: { meaning: "底數" },
            x: { meaning: "第一個因子" },
            y: { meaning: "第二個因子" },
        },
    },
    "math.algebra.log-quotient": {
        name: "商的對數",
        description: "商化為對數之差。",
        conditions: "b > 0，b \\neq 1，x > 0，y > 0",
        variables: {
            b: { meaning: "底數" },
            x: { meaning: "分子" },
            y: { meaning: "分母" },
        },
    },
    "math.algebra.log-power": {
        name: "冪的對數",
        description: "指數移到對數前面。",
        conditions: "b > 0，b \\neq 1，x > 0",
        variables: {
            b: { meaning: "底數" },
            x: { meaning: "自變數" },
            n: { meaning: "指數" },
        },
    },
    "math.algebra.change-of-base": {
        name: "對數換底公式",
        description: "把對數換成另一個底數。",
        conditions: "b > 0，b \\neq 1，x > 0",
        variables: {
            b: { meaning: "原底數" },
            x: { meaning: "自變數" },
        },
    },
    "math.algebra.arithmetic-sequence": {
        name: "等差數列",
        description: "等差數列的第 n 項。",
        conditions: "n \\geq 1，且為整數",
        variables: {
            a: { meaning: "首項" },
            d: { meaning: "公差" },
            n: { meaning: "項的索引" },
        },
    },
    "math.algebra.geometric-sequence": {
        name: "等比數列",
        description: "等比數列的第 n 項。",
        conditions: "n \\geq 1，且為整數",
        variables: {
            a: { meaning: "首項" },
            r: { meaning: "公比" },
            n: { meaning: "項的索引" },
        },
    },
    "math.algebra.arithmetic-series": {
        name: "等差數列之和",
        description: "等差數列前 n 項之和。",
        conditions: "n \\geq 1，且為整數",
        variables: {
            S: { meaning: "和" },
            n: { meaning: "項數" },
            a: { meaning: "首項" },
            d: { meaning: "公差" },
        },
    },
    "math.algebra.geometric-series": {
        name: "有限等比級數",
        description: "等比數列前 n 項之和。",
        conditions: "r \\neq 1",
        variables: {
            S: { meaning: "和" },
            a: { meaning: "首項" },
            r: { meaning: "公比" },
            n: { meaning: "項數" },
        },
    },
    "math.algebra.exponent-rules": {
        name: "同底數冪的乘法",
        description: "同底數冪相乘，指數相加。",
        conditions: "指數為負時 a \\neq 0",
        variables: {
            a: { meaning: "底數" },
            m: { meaning: "第一個指數" },
            n: { meaning: "第二個指數" },
        },
    },
    "math.algebra.linear-equation": {
        name: "一元一次方程式",
        description: "一元一次方程式的解。",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "係數" },
            b: { meaning: "常數" },
            x: { meaning: "未知數" },
        },
    },
    "math.algebra.absolute-inequality": {
        name: "絕對值不等式",
        description: "把絕對值不等式化為雙重不等式。",
        conditions: "a \\geq 0",
        variables: {
            x: { meaning: "未知數" },
            a: { meaning: "界限" },
        },
    },
    "math.geometry.circle-area": {
        name: "圓的面積",
        description: "圓所圍成的面積。",
        conditions: "歐氏平面",
        variables: {
            A: { meaning: "面積" },
            r: { meaning: "半徑" },
        },
    },
    "math.geometry.circumference": {
        name: "圓的周長",
        description: "圓的周長。",
        conditions: "歐氏平面",
        variables: {
            C: { meaning: "周長" },
            r: { meaning: "半徑" },
        },
    },
    "math.geometry.triangle-area": {
        name: "三角形面積（底與高）",
        description: "由底和對應的高求三角形面積。",
        conditions: "b 與 h 互相垂直",
        variables: {
            A: { meaning: "面積" },
            b: { meaning: "底數" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.heron": {
        name: "海龍公式",
        description: "由三邊求三角形面積。",
        conditions: "a、b、c 滿足三角不等式；s = (a+b+c)/2",
        variables: {
            A: { meaning: "面積" },
            s: { meaning: "半周長" },
            a: { meaning: "邊 a" },
            b: { meaning: "邊 b" },
            c: { meaning: "邊 c" },
        },
    },
    "math.geometry.pythagoras": {
        name: "畢氏定理",
        description: "直角三角形三邊之間的關係。",
        conditions: "歐氏平面中的直角三角形",
        variables: {
            a: { meaning: "直角邊 a" },
            b: { meaning: "直角邊 b" },
            c: { meaning: "斜邊" },
        },
    },
    "math.geometry.rectangle-area": {
        name: "長方形的面積",
        description: "由邊長求長方形的面積。",
        conditions: "歐氏平面",
        variables: {
            A: { meaning: "面積" },
            l: { meaning: "長度" },
            w: { meaning: "寬度" },
        },
    },
    "math.geometry.trapezoid-area": {
        name: "梯形的面積",
        description: "平行邊為 a 和 b 的梯形的面積。",
        conditions: "a 與 b 平行",
        variables: {
            A: { meaning: "面積" },
            a: { meaning: "第一條平行邊" },
            b: { meaning: "第二條平行邊" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.sphere-volume": {
        name: "球的體積",
        description: "球所圍成的體積。",
        conditions: "歐氏空間",
        variables: {
            V: { meaning: "體積" },
            r: { meaning: "半徑" },
        },
    },
    "math.geometry.sphere-surface": {
        name: "球的表面積",
        description: "球的表面積。",
        conditions: "歐氏空間",
        variables: {
            S: { meaning: "表面積" },
            r: { meaning: "半徑" },
        },
    },
    "math.geometry.cylinder-volume": {
        name: "圓柱的體積",
        description: "直圓柱的體積。",
        conditions: "直圓柱",
        variables: {
            V: { meaning: "體積" },
            r: { meaning: "半徑" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.cone-volume": {
        name: "圓錐的體積",
        description: "直圓錐的體積。",
        conditions: "直圓錐",
        variables: {
            V: { meaning: "體積" },
            r: { meaning: "底面半徑" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.sector-area": {
        name: "扇形的面積",
        description: "圓心角以弧度表示的扇形的面積。",
        conditions: "θ 以弧度為單位",
        variables: {
            A: { meaning: "面積" },
            r: { meaning: "半徑" },
            θ: { meaning: "圓心角" },
        },
    },
    "math.geometry.ellipse-area": {
        name: "橢圓的面積",
        description: "橢圓所圍成的面積。",
        conditions: "a \\geq b > 0",
        variables: {
            A: { meaning: "面積" },
            a: { meaning: "半長軸" },
            b: { meaning: "半短軸" },
        },
    },
    "math.geometry.regular-polygon": {
        name: "正多邊形的面積",
        description: "邊長為 s 的正 n 邊形的面積。",
        conditions: "n \\geq 3，且為整數",
        variables: {
            A: { meaning: "面積" },
            n: { meaning: "邊數" },
            s: { meaning: "邊長" },
        },
    },
    "math.geometry.distance": {
        name: "兩點間的距離",
        description: "平面上的歐幾里得距離。",
        conditions: "歐氏平面",
        variables: {
            d: { meaning: "距離" },
            x: { meaning: "橫座標" },
            y: { meaning: "縱座標" },
        },
    },
    "math.trig.pythagorean-identity": {
        name: "三角函數的基本平方關係",
        description: "正弦與餘弦之間的基本關係。",
        conditions: "所有實角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.law-of-sines": {
        name: "正弦定理",
        description: "三角形的邊與其對角的正弦成正比。",
        conditions: "任意三角形",
        variables: {
            a: { meaning: "角 A 所對的邊" },
            A: { meaning: "角 A" },
            b: { meaning: "角 B 所對的邊" },
            B: { meaning: "角 B" },
            c: { meaning: "角 C 所對的邊" },
            C: { meaning: "角 C" },
        },
    },
    "math.trig.law-of-cosines": {
        name: "餘弦定理",
        description: "把畢氏定理推廣到任意三角形。",
        conditions: "任意三角形",
        variables: {
            c: { meaning: "角 C 所對的邊" },
            a: { meaning: "邊 a" },
            b: { meaning: "邊 b" },
            C: { meaning: "夾角" },
        },
    },
    "math.trig.tangent-identity": {
        name: "正切恆等式",
        description: "正切是正弦與餘弦之比。",
        conditions: "\\cos\\theta \\neq 0",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.double-angle-sine": {
        name: "二倍角公式（正弦）",
        description: "二倍角的正弦。",
        conditions: "所有實角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.double-angle-cosine": {
        name: "二倍角公式（餘弦）",
        description: "二倍角的餘弦。",
        conditions: "所有實角",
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
        name: "兩角和公式（正弦）",
        description: "兩角之和的正弦。",
        conditions: "所有實角",
        variables: {
            α: { meaning: "第一個角" },
            β: { meaning: "第二個角" },
        },
    },
    "math.trig.triangle-area-sine": {
        name: "三角形面積（正弦公式）",
        description: "由兩邊及其夾角求三角形面積。",
        conditions: "C 是 a 與 b 的夾角",
        variables: {
            A: { meaning: "面積" },
            a: { meaning: "邊 a" },
            b: { meaning: "邊 b" },
            C: { meaning: "夾角" },
        },
    },
    "math.trig.euler": {
        name: "歐拉公式",
        description: "把複指數與三角函數聯繫起來。",
        conditions: "所有實角",
        variables: {
            θ: { meaning: "角度" },
            i: { meaning: "虛數單位" },
        },
    },
    "math.calculus.power-rule": {
        name: "冪次法則",
        description: "冪函數的導數。",
        conditions: "x 在 x^n 的定義域內",
        variables: {
            x: { meaning: "變數" },
            n: { meaning: "指數" },
        },
    },
    "math.calculus.product-rule": {
        name: "乘積法則",
        description: "乘積的導數。",
        conditions: "u 與 v 可微分",
        variables: {
            u: { meaning: "第一個因子" },
            v: { meaning: "第二個因子" },
        },
    },
    "math.calculus.quotient-rule": {
        name: "商法則",
        description: "商的導數。",
        conditions: "v \\neq 0；u 與 v 可微分",
        variables: {
            u: { meaning: "分子" },
            v: { meaning: "分母" },
        },
    },
    "math.calculus.chain-rule": {
        name: "連鎖法則",
        description: "複合函數的導數。",
        conditions: "y 對 u 可微分，u 對 x 可微分",
        variables: {
            y: { meaning: "外層函數值" },
            x: { meaning: "輸入" },
            u: { meaning: "內層函數值" },
        },
    },
    "math.calculus.sin-derivative": {
        name: "正弦函數的導數",
        description: "正弦函數的導數。",
        conditions: "x 以弧度為單位",
        variables: {
            x: { meaning: "角度" },
        },
    },
    "math.calculus.exp-derivative": {
        name: "指數函數的導數",
        description: "指數函數的導數等於它本身。",
        conditions: "所有實數 x",
        variables: {
            x: { meaning: "變數" },
        },
    },
    "math.calculus.ln-derivative": {
        name: "對數函數的導數",
        description: "自然對數的導數。",
        conditions: "x > 0",
        variables: {
            x: { meaning: "變數" },
        },
    },
    "math.calculus.integral-power": {
        name: "冪函數的不定積分",
        description: "冪函數的原函數。",
        conditions: "n \\neq -1",
        variables: {
            x: { meaning: "變數" },
            n: { meaning: "指數" },
            C: { meaning: "積分常數" },
        },
    },
    "math.calculus.integration-by-parts": {
        name: "分部積分法",
        description: "反過來使用乘積法則。",
        conditions: "u 與 v 連續可微分",
        variables: {
            u: { meaning: "第一個函數" },
            v: { meaning: "第二個函數" },
        },
    },
    "math.calculus.fundamental-theorem": {
        name: "微積分基本定理",
        description: "用原函數計算定積分。",
        conditions: "f 在 [a, b] 上連續；F' = f",
        variables: {
            a: { meaning: "下限" },
            b: { meaning: "上限" },
            f: { meaning: "被積函數" },
            F: { meaning: "原函數" },
            x: { meaning: "變數" },
        },
    },
    "math.calculus.taylor": {
        name: "泰勒級數",
        description: "光滑函數在某點附近的展開式。",
        conditions: "f 在 a 附近無窮次可微分",
        variables: {
            f: { meaning: "函數" },
            x: { meaning: "求值點" },
            n: { meaning: "求和索引" },
            a: { meaning: "展開點" },
        },
    },
    "math.calculus.limit-derivative": {
        name: "導數的極限定義",
        description: "導數作為差商的極限。",
        conditions: "極限存在",
        variables: {
            f: { meaning: "函數" },
            x: { meaning: "點" },
            h: { meaning: "增量" },
        },
    },
    "math.calculus.lhopital": {
        name: "洛必達法則",
        description: "計算不定式商的極限。",
        conditions: "0/0 或 \\infty/\\infty 型；在 c 附近 g'(x) \\neq 0",
        variables: {
            x: { meaning: "變數" },
            c: { meaning: "極限點" },
            f: { meaning: "分子" },
            g: { meaning: "分母" },
        },
    },
    "math.calculus.volume-revolution": {
        name: "旋轉體的體積",
        description: "繞 x 軸的圓盤法。",
        conditions: "f 在 [a, b] 上連續且非負",
        variables: {
            V: { meaning: "體積" },
            a: { meaning: "下限" },
            b: { meaning: "上限" },
            f: { meaning: "輪廓半徑" },
            x: { meaning: "位置" },
        },
    },
    "math.calculus.partial-derivative": {
        name: "偏導數",
        description: "對某一個變數的導數。",
        conditions: "極限存在",
        variables: {
            f: { meaning: "二元函數" },
            x: { meaning: "第一個變數" },
            y: { meaning: "第二個變數" },
            h: { meaning: "增量" },
        },
    },
    "math.series.geometric-infinite": {
        name: "無窮等比級數",
        description: "無窮等比級數之和。",
        conditions: "|r| < 1",
        variables: {
            a: { meaning: "首項" },
            r: { meaning: "公比" },
            n: { meaning: "索引" },
        },
    },
    "math.series.sum-integers": {
        name: "前 n 個整數之和",
        description: "三角形數公式。",
        conditions: "n \\geq 1，且為整數",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.sum-squares": {
        name: "前 n 個平方數之和",
        description: "平方和的封閉形式。",
        conditions: "n \\geq 1，且為整數",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.sum-cubes": {
        name: "前 n 個立方數之和",
        description: "立方和等於三角形數的平方。",
        conditions: "n \\geq 1，且為整數",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.binomial-theorem": {
        name: "二項式定理",
        description: "二項式冪的展開式。",
        conditions: "n 為非負整數",
        variables: {
            x: { meaning: "首項" },
            y: { meaning: "第二項" },
            n: { meaning: "非負整數次冪" },
            k: { meaning: "求和索引" },
        },
    },
    "math.series.exp": {
        name: "指數級數",
        description: "指數函數的麥克勞林級數。",
        conditions: "所有實數 x",
        variables: {
            x: { meaning: "指數" },
            n: { meaning: "索引" },
        },
    },
    "math.series.sin": {
        name: "正弦級數",
        description: "正弦函數的麥克勞林級數。",
        conditions: "所有實數 x",
        variables: {
            x: { meaning: "角度" },
            n: { meaning: "索引" },
        },
    },
    "math.series.cos": {
        name: "餘弦級數",
        description: "餘弦函數的麥克勞林級數。",
        conditions: "所有實數 x",
        variables: {
            x: { meaning: "角度" },
            n: { meaning: "索引" },
        },
    },
    "math.series.basel": {
        name: "巴塞爾問題",
        description: "p = 2 時 p 級數的值。",
        conditions: "絕對收斂",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.series.harmonic": {
        name: "調和級數",
        description: "調和級數的部分和。",
        conditions: "無窮調和級數發散",
        variables: {
            H: { meaning: "調和數" },
            n: { meaning: "項數" },
            k: { meaning: "索引" },
        },
    },
    "math.probability.complement": {
        name: "對立事件公式",
        description: "事件不發生的機率。",
        conditions: "A 為可測事件",
        variables: {
            P: { meaning: "機率" },
            A: { meaning: "事件" },
        },
    },
    "math.probability.addition": {
        name: "機率加法公式",
        description: "事件並集的機率。",
        conditions: "任意事件",
        variables: {
            A: { meaning: "第一個事件" },
            B: { meaning: "第二個事件" },
        },
    },
    "math.probability.conditional": {
        name: "條件機率",
        description: "在 B 發生的條件下 A 發生的機率。",
        conditions: "P(B) > 0",
        variables: {
            A: { meaning: "事件 A" },
            B: { meaning: "條件事件" },
        },
    },
    "math.probability.multiplication": {
        name: "機率乘法公式",
        description: "聯合事件的機率。",
        conditions: "P(B) > 0",
        variables: {
            A: { meaning: "第一個事件" },
            B: { meaning: "第二個事件" },
        },
    },
    "math.probability.bayes": {
        name: "貝氏定理",
        description: "用證據更新先驗機率。",
        conditions: "P(B) > 0",
        variables: {
            A: { meaning: "假設" },
            B: { meaning: "證據" },
        },
    },
    "math.probability.total": {
        name: "全機率公式",
        description: "由分割求邊際機率。",
        conditions: "事件 A_i 兩兩不相交且構成完備事件組",
        variables: {
            B: { meaning: "事件" },
            A: { meaning: "分割事件" },
            i: { meaning: "分割索引" },
        },
    },
    "math.probability.binomial": {
        name: "二項分布",
        description: "n 次獨立試驗中成功 k 次的機率。",
        conditions: "0 \\leq p \\leq 1；k = 0, 1, \\ldots, n",
        variables: {
            X: { meaning: "隨機變數" },
            k: { meaning: "成功次數" },
            n: { meaning: "試驗次數" },
            p: { meaning: "成功機率" },
        },
    },
    "math.probability.poisson": {
        name: "卜瓦松分布",
        description: "固定區間內發生 k 次事件的機率。",
        conditions: "\\lambda > 0；k \\geq 0 且為整數",
        variables: {
            X: { meaning: "隨機變數" },
            k: { meaning: "事件次數" },
            λ: { meaning: "平均速率" },
        },
    },
    "math.probability.expected-value": {
        name: "期望值（離散型）",
        description: "離散型隨機變數的機率加權平均。",
        conditions: "\\sum_i p_i = 1",
        variables: {
            E: { meaning: "期望值" },
            X: { meaning: "隨機變數" },
            x: { meaning: "結果值" },
            p: { meaning: "結果機率" },
            i: { meaning: "結果索引" },
        },
    },
    "math.probability.variance": {
        name: "變異數",
        description: "偏離平均數的平方的期望。",
        conditions: "二階矩有限",
        variables: {
            X: { meaning: "隨機變數" },
            E: { meaning: "期望值" },
            μ: { meaning: "平均數" },
        },
    },
    "math.probability.uniform": {
        name: "連續均勻分布密度",
        description: "區間上均勻分布隨機變數的密度。",
        conditions: "a < b 且 a \\leq x \\leq b",
        variables: {
            f: { meaning: "密度" },
            x: { meaning: "值" },
            a: { meaning: "下界" },
            b: { meaning: "上界" },
        },
    },
    "math.probability.exponential": {
        name: "指數分布密度",
        description: "卜瓦松過程等待時間的密度。",
        conditions: "\\lambda > 0，x \\geq 0",
        variables: {
            f: { meaning: "密度" },
            x: { meaning: "時間" },
            λ: { meaning: "速率" },
        },
    },
    "math.probability.normal": {
        name: "常態分布密度",
        description: "高斯分布的機率密度。",
        conditions: "\\sigma > 0",
        variables: {
            f: { meaning: "密度" },
            x: { meaning: "值" },
            σ: { meaning: "標準差" },
            μ: { meaning: "平均數" },
        },
    },
    "math.probability.combinations": {
        name: "組合數",
        description: "n 元集合的 k 元子集個數。",
        conditions: "0 \\leq k \\leq n，且為整數",
        variables: {
            n: { meaning: "元素總數" },
            k: { meaning: "選取的元素" },
        },
    },
    "math.probability.permutations": {
        name: "排列數",
        description: "從 n 個元素中有序選取 k 個的數目。",
        conditions: "0 \\leq k \\leq n，且為整數",
        variables: {
            P: { meaning: "排列數" },
            n: { meaning: "元素總數" },
            k: { meaning: "選取的元素" },
        },
    },
    "math.algebra.square-difference": {
        name: "差的平方",
        description: "差的平方展開式。",
        conditions: "在任意交換環中成立",
        variables: {
            a: { meaning: "首項" },
            b: { meaning: "第二項" },
        },
    },
    "math.algebra.sum-cubes": {
        name: "立方和",
        description: "兩個立方之和的因式分解。",
        conditions: "在任意交換環中成立",
        variables: {
            a: { meaning: "首項" },
            b: { meaning: "第二項" },
        },
    },
    "math.algebra.difference-cubes": {
        name: "立方差",
        description: "兩個立方之差的因式分解。",
        conditions: "在任意交換環中成立",
        variables: {
            a: { meaning: "首項" },
            b: { meaning: "第二項" },
        },
    },
    "math.algebra.power-difference": {
        name: "冪的差",
        description: "同次冪之差的因式分解。",
        conditions: "n 為正整數",
        variables: {
            a: { meaning: "第一個底數" },
            b: { meaning: "第二個底數" },
            n: { meaning: "指數" },
        },
    },
    "math.algebra.cubic-identity": {
        name: "三次恆等式",
        description: "因式分解中使用的對稱三次恆等式。",
        conditions: "在任意交換環中成立",
        variables: {
            a: { meaning: "首項" },
            b: { meaning: "第二項" },
            c: { meaning: "第三項" },
        },
    },
    "math.algebra.vieta-quadratic": {
        name: "韋達定理（二次）",
        description: "二次方程式兩根之和與積。",
        conditions: "a \\neq 0；x_1 與 x_2 是 ax^2 + bx + c = 0 的根",
        variables: {
            x_1: { meaning: "第一個根" },
            x_2: { meaning: "第二個根" },
            a: { meaning: "首項係數" },
            b: { meaning: "一次項係數" },
            c: { meaning: "常數項" },
        },
    },
    "math.algebra.quotient-powers": {
        name: "同底數冪的除法",
        description: "同底數冪相除，指數相減。",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "底數" },
            m: { meaning: "分子指數" },
            n: { meaning: "分母指數" },
        },
    },
    "math.algebra.power-of-power": {
        name: "冪的乘方",
        description: "冪的乘方，指數相乘。",
        conditions: "指數為負時 a \\neq 0",
        variables: {
            a: { meaning: "底數" },
            m: { meaning: "內層指數" },
            n: { meaning: "外層指數" },
        },
    },
    "math.algebra.power-of-product": {
        name: "積的乘方",
        description: "積的乘方等於各因式的乘方之積。",
        conditions: "整數指數時成立；實指數要求 a, b > 0",
        variables: {
            a: { meaning: "第一個因子" },
            b: { meaning: "第二個因子" },
            n: { meaning: "指數" },
        },
    },
    "math.algebra.negative-exponent": {
        name: "負指數",
        description: "負指數表示取倒數的冪。",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "底數" },
            n: { meaning: "指數" },
        },
    },
    "math.algebra.rational-exponent": {
        name: "分數指數",
        description: "分數指數就是根式。",
        conditions: "n \\neq 0；n 為偶數時 a \\geq 0",
        variables: {
            a: { meaning: "底數" },
            m: { meaning: "分子" },
            n: { meaning: "分母" },
        },
    },
    "math.algebra.complex-fraction": {
        name: "繁分數的除法",
        description: "除以一個分數等於乘以它的倒數。",
        conditions: "b、c、d \\neq 0",
        variables: {
            a: { meaning: "上方分式的分子" },
            b: { meaning: "上方分式的分母" },
            c: { meaning: "下方分式的分子" },
            d: { meaning: "下方分式的分母" },
        },
    },
    "math.algebra.binomial-product": {
        name: "二項式乘積",
        description: "展開兩個一次因式的乘積。",
        conditions: "在任意交換環中成立",
        variables: {
            x: { meaning: "公共項" },
            a: { meaning: "第一個常數" },
            b: { meaning: "第二個常數" },
        },
    },
    "math.algebra.cube-difference": {
        name: "差的立方",
        description: "差的立方展開式。",
        conditions: "在任意交換環中成立",
        variables: {
            a: { meaning: "首項" },
            b: { meaning: "第二項" },
        },
    },
    "math.algebra.reciprocal-sum": {
        name: "倒數之和",
        description: "兩個倒數項相加。",
        conditions: "a、b \\neq 0",
        variables: {
            a: { meaning: "第一個分母" },
            b: { meaning: "第二個分母" },
        },
    },
    "math.algebra.sqrt-product": {
        name: "積的平方根",
        description: "對非負因數，平方根可以分別取。",
        conditions: "a \\geq 0, b \\geq 0",
        variables: {
            a: { meaning: "第一個因子" },
            b: { meaning: "第二個因子" },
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
            a: { meaning: "被開方數" },
        },
    },
    "math.algebra.abs-product": {
        name: "乘積的絕對值",
        description: "絕對值的乘積等於乘積的絕對值。",
        conditions: "所有實數 a 和 b",
        variables: {
            a: { meaning: "第一個因子" },
            b: { meaning: "第二個因子" },
        },
    },
    "math.algebra.completing-square": {
        name: "配方法",
        description: "把二次二項式改寫為平移後的平方。",
        conditions: "所有實數 b",
        variables: {
            x: { meaning: "變數" },
            b: { meaning: "一次項係數" },
        },
    },
    "math.algebra.vertex-form": {
        name: "拋物線的頂點式",
        description: "頂點在 (h, k) 的拋物線。",
        conditions: "a \\neq 0",
        variables: {
            y: { meaning: "輸出" },
            a: { meaning: "縱向伸縮係數" },
            x: { meaning: "輸入" },
            h: { meaning: "頂點橫座標" },
            k: { meaning: "頂點縱座標" },
        },
    },
    "math.algebra.axis-symmetry": {
        name: "對稱軸",
        description: "拋物線的鉛直對稱軸。",
        conditions: "a \\neq 0",
        variables: {
            x: { meaning: "對稱軸位置" },
            b: { meaning: "一次項係數" },
            a: { meaning: "首項係數" },
        },
    },
    "math.algebra.remainder-theorem": {
        name: "餘式定理",
        description: "多項式除以一次因式。",
        conditions: "p 為實係數多項式",
        variables: {
            p: { meaning: "多項式" },
            x: { meaning: "變數" },
            a: { meaning: "除式的根" },
            q: { meaning: "商多項式" },
        },
    },
    "math.algebra.factor-theorem": {
        name: "因式定理",
        description: "根對應一個一次因式。",
        conditions: "p 為關於 x 的多項式",
        variables: {
            p: { meaning: "多項式" },
            a: { meaning: "候選根" },
            x: { meaning: "變數" },
        },
    },
    "math.algebra.rational-root": {
        name: "有理根定理",
        description: "整係數多項式的可能有理根。",
        conditions: "p 與 q 為互質整數；多項式為整係數",
        variables: {
            x: { meaning: "候選根" },
            p: { meaning: "分子" },
            q: { meaning: "分母" },
            a_0: { meaning: "常數項" },
            a_n: { meaning: "首項係數" },
        },
    },
    "math.algebra.fta": {
        name: "代數基本定理",
        description: "每個非常數多項式在複數體上都能分解為一次因式。",
        conditions: "n \\geq 1；根按重數計",
        variables: {
            p: { meaning: "多項式" },
            x: { meaning: "變數" },
            a_n: { meaning: "首項係數" },
            n: { meaning: "次數" },
            i: { meaning: "根的索引" },
            r_i: { meaning: "根" },
        },
    },
    "math.algebra.vieta-sum": {
        name: "韋達定理（根之和）",
        description: "n 次多項式各根之和。",
        conditions: "a_n \\neq 0",
        variables: {
            i: { meaning: "根的索引" },
            n: { meaning: "次數" },
            x_i: { meaning: "根" },
            "a_{n-1}": { meaning: "次首項係數" },
            a_n: { meaning: "首項係數" },
        },
    },
    "math.algebra.vieta-product": {
        name: "韋達定理（根之積）",
        description: "n 次多項式各根之積。",
        conditions: "a_n \\neq 0",
        variables: {
            i: { meaning: "根的索引" },
            n: { meaning: "次數" },
            x_i: { meaning: "根" },
            a_0: { meaning: "常數項" },
            a_n: { meaning: "首項係數" },
        },
    },
    "math.algebra.zero-exponent": {
        name: "零指數",
        description: "任何非零底數的零次冪都等於 1。",
        conditions: "a \\neq 0",
        variables: {
            a: { meaning: "底數" },
        },
    },
    "math.algebra.sqrt-square": {
        name: "平方的平方根",
        description: "主平方根給出絕對值。",
        conditions: "所有實數 a",
        variables: {
            a: { meaning: "實數" },
        },
    },
    "math.log.identity-zero": {
        name: "1 的對數",
        description: "1 的對數在任意底數下都等於 0。",
        conditions: "b > 0, b \\neq 1",
        variables: {
            b: { meaning: "底數" },
        },
    },
    "math.log.base": {
        name: "底數的對數",
        description: "一個數在它自身底數下的對數等於 1。",
        conditions: "b > 0, b \\neq 1",
        variables: {
            b: { meaning: "底數" },
        },
    },
    "math.log.inverse-power": {
        name: "底數冪的對數",
        description: "對數與同底數的指數運算互為逆運算。",
        conditions: "b > 0, b \\neq 1",
        variables: {
            b: { meaning: "底數" },
            x: { meaning: "指數" },
        },
    },
    "math.log.exponential-inverse": {
        name: "對數的指數",
        description: "同底數的指數運算與對數運算互為逆運算。",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "底數" },
            x: { meaning: "自變數" },
        },
    },
    "math.log.reciprocal-base": {
        name: "倒數對數",
        description: "交換底數與真數，對數取倒數。",
        conditions: "x > 0, x \\neq 1, y > 0, y \\neq 1",
        variables: {
            x: { meaning: "第一個底數" },
            y: { meaning: "第二個底數" },
        },
    },
    "math.log.reciprocal-argument": {
        name: "倒數的對數",
        description: "真數取倒數，對數變號。",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "底數" },
            x: { meaning: "自變數" },
        },
    },
    "math.log.root": {
        name: "根式的對數",
        description: "根式化為對數除以根指數。",
        conditions: "b > 0, b \\neq 1, x > 0, n \\neq 0",
        variables: {
            b: { meaning: "底數" },
            n: { meaning: "根的索引" },
            x: { meaning: "自變數" },
        },
    },
    "math.log.e-ln": {
        name: "自然對數的指數",
        description: "指數函數與自然對數互為逆運算。",
        conditions: "x > 0",
        variables: {
            x: { meaning: "自變數" },
        },
    },
    "math.log.ln-exp": {
        name: "指數的自然對數",
        description: "自然對數與指數函數互為逆運算。",
        conditions: "所有實數 x",
        variables: {
            x: { meaning: "指數" },
        },
    },
    "math.log.power-base": {
        name: "冪底數的對數",
        description: "底數上的指數會把對數相除。",
        conditions: "b > 0, b \\neq 1, x > 0, n \\neq 0",
        variables: {
            b: { meaning: "底數" },
            n: { meaning: "底數指數" },
            x: { meaning: "自變數" },
        },
    },
    "math.log.product-one": {
        name: "對數乘積恆等式",
        description: "互為倒數底數的對數之積等於 1。",
        conditions: "a > 0, a \\neq 1, b > 0, b \\neq 1",
        variables: {
            b: { meaning: "第一個底數" },
            a: { meaning: "第二個底數" },
        },
    },
    "math.log.reciprocal-base-base": {
        name: "倒數底數的對數",
        description: "底數取倒數，對數變號。",
        conditions: "b > 0, b \\neq 1, x > 0",
        variables: {
            b: { meaning: "底數" },
            x: { meaning: "自變數" },
        },
    },
    "math.log.integral": {
        name: "對數的積分定義",
        description: "自然對數作為雙曲線下的面積。",
        conditions: "x > 0",
        variables: {
            x: { meaning: "上限" },
            t: { meaning: "積分變數" },
        },
    },
    "math.log.e-limit": {
        name: "歐拉數的極限表示",
        description: "自然對數的底數的一個極限表示。",
        conditions: "n \\to \\infty",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.ineq.triangle-abs": {
        name: "三角不等式（絕對值）",
        description: "和的絕對值不超過絕對值之和。",
        conditions: "所有實數 a 和 b",
        variables: {
            a: { meaning: "第一個實數" },
            b: { meaning: "第二個實數" },
        },
    },
    "math.ineq.reverse-triangle": {
        name: "反向三角不等式",
        description: "絕對值之差的下界。",
        conditions: "所有實數 a 和 b",
        variables: {
            a: { meaning: "第一個實數" },
            b: { meaning: "第二個實數" },
        },
    },
    "math.ineq.am-gm": {
        name: "算幾不等式（兩項）",
        description: "算術平均不小於幾何平均。",
        conditions: "a, b \\geq 0；若且唯若 a = b 時取等號",
        variables: {
            a: { meaning: "第一個非負數" },
            b: { meaning: "第二個非負數" },
        },
    },
    "math.ineq.am-gm-n": {
        name: "算幾不等式（n 項）",
        description: "有限多個非負數的算術平均上界。",
        conditions: "a_i \\geq 0，n \\geq 1 且為整數",
        variables: {
            n: { meaning: "項數" },
            i: { meaning: "索引" },
            a_i: { meaning: "項" },
        },
    },
    "math.ineq.cauchy-schwarz": {
        name: "柯西－史瓦茲不等式",
        description: "給出內積平方的上界。",
        conditions: "實數列；若且唯若成比例時取等號",
        variables: {
            i: { meaning: "索引" },
            n: { meaning: "項數" },
            a_i: { meaning: "第一個數列項" },
            b_i: { meaning: "第二個數列項" },
        },
    },
    "math.ineq.abs-less": {
        name: "絕對值小於",
        description: "把絕對值上界化為雙重不等式。",
        conditions: "a > 0",
        variables: {
            x: { meaning: "實數" },
            a: { meaning: "界限" },
        },
    },
    "math.ineq.abs-greater": {
        name: "絕對值大於",
        description: "把絕對值下界分成兩條射線。",
        conditions: "a \\geq 0",
        variables: {
            x: { meaning: "實數" },
            a: { meaning: "界限" },
        },
    },
    "math.ineq.markov": {
        name: "馬可夫不等式",
        description: "非負隨機變數的尾部機率上界。",
        conditions: "X 非負；a > 0",
        variables: {
            P: { meaning: "機率" },
            X: { meaning: "隨機變數" },
            a: { meaning: "閾值" },
            E: { meaning: "期望值" },
        },
    },
    "math.ineq.chebyshev": {
        name: "柴比雪夫不等式",
        description: "用標準差給出偏離平均數的機率上界。",
        conditions: "k > 0；變異數有限",
        variables: {
            P: { meaning: "機率" },
            X: { meaning: "隨機變數" },
            μ: { meaning: "平均數" },
            σ: { meaning: "標準差" },
            k: { meaning: "偏差倍數" },
        },
    },
    "math.ineq.bernoulli": {
        name: "伯努利不等式",
        description: "1 加 x 的冪的線性下界。",
        conditions: "x \\geq -1，n \\geq 1 且為整數",
        variables: {
            x: { meaning: "實數" },
            n: { meaning: "整數指數" },
        },
    },
    "math.ineq.jensen-convex": {
        name: "詹森不等式",
        description: "凸函數在區間中點處的值不超過弦上的值。",
        conditions: "f 在包含 x 和 y 的區間上為凸函數",
        variables: {
            f: { meaning: "凸函數" },
            x: { meaning: "第一個點" },
            y: { meaning: "第二個點" },
        },
    },
    "math.ineq.reciprocal-sum": {
        name: "倒數和不等式",
        description: "正數與其倒數之和不小於 2。",
        conditions: "x, y > 0",
        variables: {
            x: { meaning: "第一個正數" },
            y: { meaning: "第二個正數" },
        },
    },
    "math.ineq.vector-triangle": {
        name: "三角不等式（向量）",
        description: "和的範數不超過範數之和。",
        conditions: "賦範向量空間",
        variables: {
            u: { meaning: "第一向量" },
            v: { meaning: "第二向量" },
        },
    },
    "math.ineq.exponential": {
        name: "指數不等式",
        description: "指數函數在原點處不低於其切線。",
        conditions: "所有實數 x",
        variables: {
            x: { meaning: "實指數" },
        },
    },
    "math.geometry.square-area": {
        name: "正方形的面積",
        description: "由邊長求正方形的面積。",
        conditions: "歐氏平面",
        variables: {
            A: { meaning: "面積" },
            s: { meaning: "邊長" },
        },
    },
    "math.geometry.square-perimeter": {
        name: "正方形的周長",
        description: "由邊長求正方形的周長。",
        conditions: "歐氏平面",
        variables: {
            P: { meaning: "周長" },
            s: { meaning: "邊長" },
        },
    },
    "math.geometry.rectangle-perimeter": {
        name: "長方形的周長",
        description: "長方形的周長。",
        conditions: "歐氏平面",
        variables: {
            P: { meaning: "周長" },
            l: { meaning: "長度" },
            w: { meaning: "寬度" },
        },
    },
    "math.geometry.triangle-perimeter": {
        name: "三角形的周長",
        description: "由三邊求三角形的周長。",
        conditions: "a、b、c 滿足三角不等式",
        variables: {
            P: { meaning: "周長" },
            a: { meaning: "邊 a" },
            b: { meaning: "邊 b" },
            c: { meaning: "邊 c" },
        },
    },
    "math.geometry.parallelogram-area": {
        name: "平行四邊形的面積",
        description: "由底和對應的高求面積。",
        conditions: "b 與 h 互相垂直",
        variables: {
            A: { meaning: "面積" },
            b: { meaning: "底數" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.rhombus-area": {
        name: "菱形的面積",
        description: "由兩條對角線求面積。",
        conditions: "對角線互相垂直",
        variables: {
            A: { meaning: "面積" },
            d_1: { meaning: "第一條對角線" },
            d_2: { meaning: "第二條對角線" },
        },
    },
    "math.geometry.kite-area": {
        name: "鳶形的面積",
        description: "由兩條互相垂直的對角線求面積。",
        conditions: "對角線互相垂直",
        variables: {
            A: { meaning: "面積" },
            p: { meaning: "第一條對角線" },
            q: { meaning: "第二條對角線" },
        },
    },
    "math.geometry.equilateral-triangle-area": {
        name: "正三角形的面積",
        description: "由邊長求正三角形的面積。",
        conditions: "歐氏平面",
        variables: {
            A: { meaning: "面積" },
            a: { meaning: "邊長" },
        },
    },
    "math.geometry.triangle-inradius": {
        name: "三角形的內切圓半徑",
        description: "用內切圓半徑和半周長表示面積。",
        conditions: "r 為內切圓半徑；s = (a+b+c)/2",
        variables: {
            A: { meaning: "面積" },
            r: { meaning: "內切圓半徑" },
            s: { meaning: "半周長" },
        },
    },
    "math.geometry.triangle-circumradius": {
        name: "三角形的外接圓半徑",
        description: "由三邊和面積求外接圓半徑。",
        conditions: "非退化三角形",
        variables: {
            R: { meaning: "外接圓半徑" },
            a: { meaning: "邊 a" },
            b: { meaning: "邊 b" },
            c: { meaning: "邊 c" },
            A: { meaning: "面積" },
        },
    },
    "math.geometry.triangle-median": {
        name: "三角形中線的長度",
        description: "由另外兩邊求邊 a 上的中線。",
        conditions: "三邊為 a、b、c 的三角形",
        variables: {
            m_a: { meaning: "邊 a 上的中線" },
            a: { meaning: "邊 a" },
            b: { meaning: "邊 b" },
            c: { meaning: "邊 c" },
        },
    },
    "math.geometry.angle-bisector": {
        name: "角平分線的長度",
        description: "邊 a 所對角的內角平分線。",
        conditions: "三邊為 a、b、c 的三角形",
        variables: {
            l_a: { meaning: "角平分線長度" },
            a: { meaning: "邊 a" },
            b: { meaning: "邊 b" },
            c: { meaning: "邊 c" },
        },
    },
    "math.geometry.cube-volume": {
        name: "正方體的體積",
        description: "由稜長求正方體的體積。",
        conditions: "歐氏空間",
        variables: {
            V: { meaning: "體積" },
            a: { meaning: "稜長" },
        },
    },
    "math.geometry.cube-surface": {
        name: "正方體的表面積",
        description: "由稜長求正方體的表面積。",
        conditions: "歐氏空間",
        variables: {
            S: { meaning: "表面積" },
            a: { meaning: "稜長" },
        },
    },
    "math.geometry.box-volume": {
        name: "長方體的體積",
        description: "長方體的體積。",
        conditions: "歐氏空間",
        variables: {
            V: { meaning: "體積" },
            l: { meaning: "長度" },
            w: { meaning: "寬度" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.pyramid-volume": {
        name: "稜錐的體積",
        description: "底面積乘高的三分之一。",
        conditions: "任意稜錐或圓錐",
        variables: {
            V: { meaning: "體積" },
            B: { meaning: "底面積" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.tetrahedron-volume": {
        name: "正四面體的體積",
        description: "由稜長求正四面體的體積。",
        conditions: "歐氏空間",
        variables: {
            V: { meaning: "體積" },
            a: { meaning: "稜長" },
        },
    },
    "math.geometry.torus-volume": {
        name: "環面的體積",
        description: "由大半徑和小半徑求環面的體積。",
        conditions: "r < R",
        variables: {
            V: { meaning: "體積" },
            R: { meaning: "大半徑" },
            r: { meaning: "小半徑" },
        },
    },
    "math.geometry.torus-surface": {
        name: "環面的表面積",
        description: "環面的表面積。",
        conditions: "r < R",
        variables: {
            S: { meaning: "表面積" },
            R: { meaning: "大半徑" },
            r: { meaning: "小半徑" },
        },
    },
    "math.geometry.chord": {
        name: "圓的弦長",
        description: "由半徑和到圓心的距離求弦長。",
        conditions: "0 \\leq d < r",
        variables: {
            c: { meaning: "弦長" },
            r: { meaning: "半徑" },
            d: { meaning: "到圓心的距離" },
        },
    },
    "math.geometry.arc-length": {
        name: "弧長",
        description: "圓心角以弧度表示的圓弧長度。",
        conditions: "θ 以弧度為單位",
        variables: {
            s: { meaning: "弧長" },
            r: { meaning: "半徑" },
            θ: { meaning: "圓心角" },
        },
    },
    "math.geometry.segment-area": {
        name: "弓形的面積",
        description: "弦與其弧之間的面積。",
        conditions: "0 \\leq \\theta \\leq 2\\pi",
        variables: {
            A: { meaning: "面積" },
            r: { meaning: "半徑" },
            θ: { meaning: "圓心角" },
        },
    },
    "math.geometry.cone-lateral": {
        name: "圓錐的側面積",
        description: "由底面半徑和母線求側面積。",
        conditions: "直圓錐",
        variables: {
            S: { meaning: "側面積" },
            r: { meaning: "底面半徑" },
            l: { meaning: "母線" },
        },
    },
    "math.geometry.cylinder-lateral": {
        name: "圓柱的側面積",
        description: "直圓柱的側面積。",
        conditions: "直圓柱",
        variables: {
            S: { meaning: "側面積" },
            r: { meaning: "半徑" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.cylinder-total": {
        name: "圓柱的表面積",
        description: "側面積加上兩個底面圓的面積。",
        conditions: "直圓柱",
        variables: {
            S: { meaning: "表面積" },
            r: { meaning: "半徑" },
            h: { meaning: "高度" },
        },
    },
    "math.geometry.frustum-volume": {
        name: "圓台的體積",
        description: "圓台的體積。",
        conditions: "直圓台",
        variables: {
            V: { meaning: "體積" },
            h: { meaning: "高度" },
            R: { meaning: "下底半徑" },
            r: { meaning: "上底半徑" },
        },
    },
    "math.geometry.annulus-area": {
        name: "環帶的面積",
        description: "兩個同心圓之間的面積。",
        conditions: "R > r",
        variables: {
            A: { meaning: "面積" },
            R: { meaning: "外半徑" },
            r: { meaning: "內半徑" },
        },
    },
    "math.geometry.polygon-perimeter": {
        name: "正多邊形的周長",
        description: "由邊數和邊長求周長。",
        conditions: "n \\geq 3，且為整數",
        variables: {
            P: { meaning: "周長" },
            n: { meaning: "邊數" },
            s: { meaning: "邊長" },
        },
    },
    "math.geometry.polygon-apothem": {
        name: "正多邊形的邊心距",
        description: "中心到邊的距離。",
        conditions: "n \\geq 3，且為整數",
        variables: {
            a: { meaning: "邊心距" },
            s: { meaning: "邊長" },
            n: { meaning: "邊數" },
        },
    },
    "math.geometry.polygon-angle-sum": {
        name: "多邊形的內角和",
        description: "內角和的弧度值。",
        conditions: "n \\geq 3，且為整數",
        variables: {
            S: { meaning: "內角和" },
            n: { meaning: "邊數" },
        },
    },
    "math.geometry.polygon-exterior": {
        name: "正多邊形的外角",
        description: "正 n 邊形的外角。",
        conditions: "n \\geq 3，且為整數",
        variables: {
            θ: { meaning: "外角" },
            n: { meaning: "邊數" },
        },
    },
    "math.geometry.euler-polyhedron": {
        name: "歐拉多面體公式",
        description: "凸多面體的頂點數、稜數和面數。",
        conditions: "凸多面體",
        variables: {
            V: { meaning: "頂點數" },
            E: { meaning: "稜數" },
            F: { meaning: "面數" },
        },
    },
    "math.geometry.right-triangle-inradius": {
        name: "直角三角形的內切圓半徑",
        description: "由兩直角邊和斜邊求內切圓半徑。",
        conditions: "直角邊為 a、b，斜邊為 c 的直角三角形",
        variables: {
            r: { meaning: "內切圓半徑" },
            a: { meaning: "直角邊 a" },
            b: { meaning: "直角邊 b" },
            c: { meaning: "斜邊" },
        },
    },
    "math.geometry.ellipse-perimeter": {
        name: "橢圓的周長（拉馬努金）",
        description: "拉馬努金二階近似。",
        conditions: "a \\geq b > 0；近似公式",
        variables: {
            P: { meaning: "周長" },
            a: { meaning: "半長軸" },
            b: { meaning: "半短軸" },
        },
    },
    "math.geometry.hemisphere-volume": {
        name: "半球的體積",
        description: "球體積的一半。",
        conditions: "歐氏空間",
        variables: {
            V: { meaning: "體積" },
            r: { meaning: "半徑" },
        },
    },
    "math.geometry.hemisphere-surface": {
        name: "半球的表面積",
        description: "曲面部分加上平的底面。",
        conditions: "實心半球",
        variables: {
            S: { meaning: "表面積" },
            r: { meaning: "半徑" },
        },
    },
    "math.trig.sum-cosine": {
        name: "兩角和公式（餘弦）",
        description: "兩角之和的餘弦。",
        conditions: "所有實角",
        variables: {
            α: { meaning: "第一個角" },
            β: { meaning: "第二個角" },
        },
    },
    "math.trig.sum-tangent": {
        name: "兩角和公式（正切）",
        description: "兩角之和的正切。",
        conditions: "1 - \\tan\\alpha\\tan\\beta \\neq 0",
        variables: {
            α: { meaning: "第一個角" },
            β: { meaning: "第二個角" },
        },
    },
    "math.trig.difference-sine": {
        name: "兩角差公式（正弦）",
        description: "兩角之差的正弦。",
        conditions: "所有實角",
        variables: {
            α: { meaning: "第一個角" },
            β: { meaning: "第二個角" },
        },
    },
    "math.trig.difference-cosine": {
        name: "兩角差公式（餘弦）",
        description: "兩角之差的餘弦。",
        conditions: "所有實角",
        variables: {
            α: { meaning: "第一個角" },
            β: { meaning: "第二個角" },
        },
    },
    "math.trig.sum-to-product-sin": {
        name: "和差化積（正弦）",
        description: "把正弦之和化為乘積。",
        conditions: "所有實角",
        variables: {
            α: { meaning: "第一個角" },
            β: { meaning: "第二個角" },
        },
    },
    "math.trig.sum-to-product-cos": {
        name: "和差化積（餘弦）",
        description: "把餘弦之和化為乘積。",
        conditions: "所有實角",
        variables: {
            α: { meaning: "第一個角" },
            β: { meaning: "第二個角" },
        },
    },
    "math.trig.diff-to-product-cos": {
        name: "和差化積（餘弦差）",
        description: "把餘弦之差化為乘積。",
        conditions: "所有實角",
        variables: {
            α: { meaning: "第一個角" },
            β: { meaning: "第二個角" },
        },
    },
    "math.trig.product-sin-sin": {
        name: "積化和差（正弦乘正弦）",
        description: "把正弦之積表示為餘弦之差。",
        conditions: "所有實角",
        variables: {
            α: { meaning: "第一個角" },
            β: { meaning: "第二個角" },
        },
    },
    "math.trig.product-cos-cos": {
        name: "積化和差（餘弦乘餘弦）",
        description: "把餘弦之積表示為餘弦之和。",
        conditions: "所有實角",
        variables: {
            α: { meaning: "第一個角" },
            β: { meaning: "第二個角" },
        },
    },
    "math.trig.sec-square": {
        name: "正割平方恆等式",
        description: "聯繫正切與正割。",
        conditions: "\\cos\\theta \\neq 0",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.csc-square": {
        name: "餘割平方恆等式",
        description: "聯繫餘切與餘割。",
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
        name: "半角公式（餘弦）",
        description: "半角的餘弦。",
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
        conditions: "所有實角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.triple-angle-cosine": {
        name: "三倍角公式（餘弦）",
        description: "三倍角的餘弦。",
        conditions: "所有實角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.sine-squared": {
        name: "降冪公式（正弦平方）",
        description: "把正弦平方化為一次式。",
        conditions: "所有實角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.cosine-squared": {
        name: "降冪公式（餘弦平方）",
        description: "把餘弦平方化為一次式。",
        conditions: "所有實角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.arcsin-arccos": {
        name: "反正弦加反餘弦",
        description: "互補的反三角函數。",
        conditions: "-1 \\leq x \\leq 1",
        variables: {
            x: { meaning: "自變數" },
        },
    },
    "math.trig.sin-arccos": {
        name: "反餘弦的正弦",
        description: "正弦與反餘弦的複合。",
        conditions: "-1 \\leq x \\leq 1",
        variables: {
            x: { meaning: "自變數" },
        },
    },
    "math.trig.hyperbolic-identity": {
        name: "雙曲平方恆等式",
        description: "雙曲函數中與平方關係式對應的恆等式。",
        conditions: "所有實數 x",
        variables: {
            x: { meaning: "實自變數" },
        },
    },
    "math.trig.hyperbolic-sum": {
        name: "雙曲角加法公式（正弦）",
        description: "雙曲和的正弦。",
        conditions: "所有實數 x 和 y",
        variables: {
            x: { meaning: "第一個自變數" },
            y: { meaning: "第二個自變數" },
        },
    },
    "math.trig.hyperbolic-tangent": {
        name: "雙曲正切",
        description: "用雙曲正弦和餘弦表示正切。",
        conditions: "所有實數 x",
        variables: {
            x: { meaning: "實自變數" },
        },
    },
    "math.trig.cotangent-def": {
        name: "餘切的定義",
        description: "餘切是餘弦與正弦之比。",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.secant-def": {
        name: "正割的定義",
        description: "正割是餘弦的倒數。",
        conditions: "\\cos\\theta \\neq 0",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.cosecant-def": {
        name: "餘割的定義",
        description: "餘割是正弦的倒數。",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.negative-sine": {
        name: "正弦的奇對稱性",
        description: "正弦是奇函數。",
        conditions: "所有實角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.negative-cosine": {
        name: "餘弦的偶對稱性",
        description: "餘弦是偶函數。",
        conditions: "所有實角",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.cofunction-tangent": {
        name: "餘函數恆等式（正切）",
        description: "餘角的正切。",
        conditions: "\\sin\\theta \\neq 0",
        variables: {
            θ: { meaning: "角度" },
        },
    },
    "math.trig.law-of-tangents": {
        name: "正切定理",
        description: "把三角形的邊與半角正切聯繫起來。",
        conditions: "任意三角形",
        variables: {
            a: { meaning: "邊 a" },
            b: { meaning: "邊 b" },
            A: { meaning: "邊 a 所對的角" },
            B: { meaning: "邊 b 所對的角" },
        },
    },
    "math.calculus.cos-derivative": {
        name: "餘弦函數的導數",
        description: "餘弦函數的導數。",
        conditions: "x 以弧度為單位",
        variables: {
            x: { meaning: "角度" },
        },
    },
    "math.calculus.tan-derivative": {
        name: "正切函數的導數",
        description: "正切函數的導數。",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "角度" },
        },
    },
    "math.calculus.cot-derivative": {
        name: "餘切函數的導數",
        description: "餘切函數的導數。",
        conditions: "\\sin x \\neq 0",
        variables: {
            x: { meaning: "角度" },
        },
    },
    "math.calculus.sec-derivative": {
        name: "正割函數的導數",
        description: "正割函數的導數。",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "角度" },
        },
    },
    "math.calculus.csc-derivative": {
        name: "餘割函數的導數",
        description: "餘割函數的導數。",
        conditions: "\\sin x \\neq 0",
        variables: {
            x: { meaning: "角度" },
        },
    },
    "math.calculus.arcsin-derivative": {
        name: "反正弦的導數",
        description: "反正弦的導數。",
        conditions: "|x| < 1",
        variables: {
            x: { meaning: "自變數" },
        },
    },
    "math.calculus.arctan-derivative": {
        name: "反正切的導數",
        description: "反正切的導數。",
        conditions: "所有實數 x",
        variables: {
            x: { meaning: "自變數" },
        },
    },
    "math.calculus.log-base-derivative": {
        name: "一般對數函數的導數",
        description: "任意底數對數的導數。",
        conditions: "x > 0，a > 0，a \\neq 1",
        variables: {
            x: { meaning: "自變數" },
            a: { meaning: "底數" },
        },
    },
    "math.calculus.exp-base-derivative": {
        name: "一般指數函數的導數",
        description: "任意底數指數函數的導數。",
        conditions: "a > 0",
        variables: {
            a: { meaning: "底數" },
            x: { meaning: "指數" },
        },
    },
    "math.calculus.sqrt-derivative": {
        name: "平方根函數的導數",
        description: "主平方根的導數。",
        conditions: "x > 0",
        variables: {
            x: { meaning: "被開方數" },
        },
    },
    "math.calculus.sinh-derivative": {
        name: "雙曲正弦的導數",
        description: "雙曲正弦的導數。",
        conditions: "所有實數 x",
        variables: {
            x: { meaning: "實自變數" },
        },
    },
    "math.calculus.cosh-derivative": {
        name: "雙曲餘弦的導數",
        description: "雙曲餘弦的導數。",
        conditions: "所有實數 x",
        variables: {
            x: { meaning: "實自變數" },
        },
    },
    "math.calculus.integral-sin": {
        name: "正弦的不定積分",
        description: "正弦函數的原函數。",
        conditions: "x 以弧度為單位",
        variables: {
            x: { meaning: "角度" },
            C: { meaning: "積分常數" },
        },
    },
    "math.calculus.integral-cos": {
        name: "餘弦的不定積分",
        description: "餘弦函數的原函數。",
        conditions: "x 以弧度為單位",
        variables: {
            x: { meaning: "角度" },
            C: { meaning: "積分常數" },
        },
    },
    "math.calculus.integral-exp": {
        name: "指數函數的不定積分",
        description: "指數函數的原函數。",
        conditions: "所有實數 x",
        variables: {
            x: { meaning: "指數" },
            C: { meaning: "積分常數" },
        },
    },
    "math.calculus.integral-reciprocal": {
        name: "倒數的不定積分",
        description: "x 分之一的原函數。",
        conditions: "x \\neq 0",
        variables: {
            x: { meaning: "變數" },
            C: { meaning: "積分常數" },
        },
    },
    "math.calculus.integral-sec-squared": {
        name: "正割平方的不定積分",
        description: "正割平方的原函數。",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "角度" },
            C: { meaning: "積分常數" },
        },
    },
    "math.calculus.integral-tan": {
        name: "正切的不定積分",
        description: "正切函數的原函數。",
        conditions: "\\cos x \\neq 0",
        variables: {
            x: { meaning: "角度" },
            C: { meaning: "積分常數" },
        },
    },
    "math.calculus.integral-reversal": {
        name: "積分上下限互換",
        description: "交換上下限，積分變號。",
        conditions: "f 在 [a, b] 上可積",
        variables: {
            a: { meaning: "下限" },
            b: { meaning: "上限" },
            f: { meaning: "被積函數" },
            x: { meaning: "變數" },
        },
    },
    "math.calculus.newton-raphson": {
        name: "牛頓-拉夫森疊代",
        description: "由線性化得到的二次收斂求根法。",
        conditions: "f 可微分；f'(x_n) \\neq 0；初值接近單根",
        variables: {
            "x_{n+1}": { meaning: "下一次疊代值" },
            x_n: { meaning: "目前疊代值" },
            f: { meaning: "函數" },
            n: { meaning: "疊代索引" },
        },
    },
    "math.calculus.mean-value": {
        name: "均值定理",
        description: "平均斜率在區間內部某點取到。",
        conditions: "f 在 [a, b] 上連續，在 (a, b) 內可微分",
        variables: {
            f: { meaning: "函數" },
            c: { meaning: "中間點" },
            b: { meaning: "右端點" },
            a: { meaning: "左端點" },
        },
    },
    "math.calculus.rolle": {
        name: "羅爾定理",
        description: "兩端點函數值相等時必有水平切線。",
        conditions: "f 在 [a, b] 上連續，在 (a, b) 內可微分",
        variables: {
            f: { meaning: "函數" },
            a: { meaning: "左端點" },
            b: { meaning: "右端點" },
            c: { meaning: "臨界點" },
        },
    },
    "math.calculus.riemann-sum": {
        name: "定積分的黎曼和表示",
        description: "積分作為矩形和的極限。",
        conditions: "f 在 [a, b] 上可積；Δx = (b-a)/n",
        variables: {
            a: { meaning: "下限" },
            b: { meaning: "上限" },
            f: { meaning: "被積函數" },
            x: { meaning: "變數" },
            n: { meaning: "子區間數" },
            i: { meaning: "子區間索引" },
            x_i: { meaning: "樣本點" },
            Δ: { meaning: "子區間寬度" },
        },
    },
    "math.calculus.arc-length": {
        name: "曲線的弧長",
        description: "曲線 y = f(x) 的長度。",
        conditions: "f 在 [a, b] 上連續可微分",
        variables: {
            L: { meaning: "弧長" },
            a: { meaning: "下限" },
            b: { meaning: "上限" },
            f: { meaning: "曲線" },
            x: { meaning: "位置" },
        },
    },
    "math.calculus.surface-revolution": {
        name: "旋轉曲面面積",
        description: "曲線繞 x 軸旋轉掃出的曲面面積。",
        conditions: "f \\geq 0 且連續可微分",
        variables: {
            S: { meaning: "表面積" },
            a: { meaning: "下限" },
            b: { meaning: "上限" },
            f: { meaning: "輪廓" },
            x: { meaning: "位置" },
        },
    },
    "math.calculus.average-value": {
        name: "函數的平均值",
        description: "函數在區間上的平均高度。",
        conditions: "a < b；f 可積",
        variables: {
            f: { meaning: "函數" },
            a: { meaning: "下限" },
            b: { meaning: "上限" },
            x: { meaning: "變數" },
        },
    },
    "math.calculus.p-integral": {
        name: "收斂的 p 積分",
        description: "尾部廣義積分的值。",
        conditions: "p > 1",
        variables: {
            x: { meaning: "變數" },
            p: { meaning: "指數" },
        },
    },
    "math.calculus.gaussian-integral": {
        name: "高斯積分",
        description: "標準高斯鐘形曲線下的面積。",
        conditions: "絕對收斂",
        variables: {
            x: { meaning: "變數" },
        },
    },
    "math.calculus.gamma-factorial": {
        name: "整數處的伽瑪函數",
        description: "把階乘推廣為伽瑪函數。",
        conditions: "n 為正整數",
        variables: {
            Γ: { meaning: "伽瑪函數" },
            n: { meaning: "正整數" },
        },
    },
    "math.calculus.inverse-derivative": {
        name: "反函數的導數",
        description: "函數與其反函數的斜率互為倒數。",
        conditions: "f 可微分且 f'(x) \\neq 0；y = f(x)",
        variables: {
            f: { meaning: "可逆函數" },
            y: { meaning: "輸出值" },
            x: { meaning: "輸入值" },
        },
    },
    "math.calculus.implicit-derivative": {
        name: "隱函數微分",
        description: "等值線 F(x, y) = 0 的斜率。",
        conditions: "F 可微分；F_y \\neq 0",
        variables: {
            x: { meaning: "第一個變數" },
            y: { meaning: "第二個變數" },
            F_x: { meaning: "對 x 的偏導數" },
            F_y: { meaning: "對 y 的偏導數" },
        },
    },
    "math.calculus.gradient": {
        name: "純量場的梯度",
        description: "平面內偏導數構成的向量。",
        conditions: "f 可微分",
        variables: {
            f: { meaning: "純量場" },
            x: { meaning: "第一個座標" },
            y: { meaning: "第二個座標" },
            i: { meaning: "x 方向的單位向量" },
            j: { meaning: "y 方向的單位向量" },
        },
    },
    "math.calculus.directional-derivative": {
        name: "方向導數",
        description: "沿單位方向的變化率。",
        conditions: "\\lVert u \\rVert = 1；f 可微分",
        variables: {
            D: { meaning: "方向導數" },
            u: { meaning: "單位方向" },
            f: { meaning: "純量場" },
        },
    },
    "math.calculus.divergence": {
        name: "向量場的散度",
        description: "度量源密度的純量場。",
        conditions: "F 連續可微分",
        variables: {
            F: { meaning: "向量場" },
            x: { meaning: "第一個座標" },
            y: { meaning: "第二個座標" },
            z: { meaning: "第三個座標" },
        },
    },
    "math.calculus.laplacian": {
        name: "拉普拉斯算子",
        description: "各純二階偏導數之和。",
        conditions: "f 二階可微分",
        variables: {
            f: { meaning: "純量場" },
            x: { meaning: "第一個座標" },
            y: { meaning: "第二個座標" },
        },
    },
    "math.calculus.second-derivative-test": {
        name: "二階導數判別法",
        description: "用海森行列式判定臨界點類型。",
        conditions: "f 的臨界點；D > 0 且 f_{xx} > 0 時為極小值",
        variables: {
            D: { meaning: "判別式" },
            "f_{xx}": { meaning: "對 x 的二階偏導數" },
            "f_{yy}": { meaning: "對 y 的二階偏導數" },
            "f_{xy}": { meaning: "混合偏導數" },
        },
    },
    "math.calculus.lagrange-multiplier": {
        name: "拉格朗日乘子條件",
        description: "約束最佳解的駐點條件。",
        conditions: "在約束 g = 0 上 \\nabla g \\neq 0",
        variables: {
            f: { meaning: "目標函數" },
            λ: { meaning: "乘子" },
            g: { meaning: "約束條件" },
        },
    },
    "math.calculus.substitution": {
        name: "代換積分法",
        description: "反過來使用連鎖法則。",
        conditions: "g 連續可微分",
        variables: {
            f: { meaning: "外層函數" },
            g: { meaning: "內層函數" },
            x: { meaning: "變數" },
            u: { meaning: "代換變數" },
        },
    },
    "math.calculus.radius-convergence": {
        name: "收斂半徑",
        description: "由相鄰係數之比求收斂半徑。",
        conditions: "極限存在；關於 x 的冪級數",
        variables: {
            R: { meaning: "收斂半徑" },
            n: { meaning: "索引" },
            a_n: { meaning: "係數" },
            "a_{n+1}": { meaning: "下一個係數" },
        },
    },
    "math.calculus.sin-x-limit": {
        name: "重要三角極限",
        description: "當 x 趨於 0 時正弦與 x 等價。",
        conditions: "x 以弧度為單位",
        variables: {
            x: { meaning: "角度" },
        },
    },
    "math.series.sum-fourth-powers": {
        name: "前 n 個四次方數之和",
        description: "四次方和的封閉形式。",
        conditions: "n \\geq 1，且為整數",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.binomial-sum": {
        name: "二項式係數之和",
        description: "n 元集合的子集總數。",
        conditions: "n \\geq 0，且為整數",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "集合大小" },
        },
    },
    "math.series.alternating-binomial": {
        name: "交錯二項式係數和",
        description: "對每個正整數 n 都等於 0。",
        conditions: "n \\geq 1，且為整數",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.weighted-binomial": {
        name: "加權二項式係數和",
        description: "拋公平硬幣時正面次數的期望按結果加權。",
        conditions: "n \\geq 1，且為整數",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.squared-binomial": {
        name: "二項式係數平方和",
        description: "中心二項式係數恆等式。",
        conditions: "n \\geq 0，且為整數",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.vandermonde": {
        name: "范德蒙卷積",
        description: "從兩個合併的集合中選取 r 個元素。",
        conditions: "非負整數；範圍外的項為零",
        variables: {
            k: { meaning: "拆分索引" },
            m: { meaning: "第一個集合的大小" },
            n: { meaning: "第二個集合的大小" },
            r: { meaning: "選取的元素" },
        },
    },
    "math.series.ln": {
        name: "對數級數",
        description: "自然對數的墨卡托級數。",
        conditions: "-1 < x \\leq 1",
        variables: {
            x: { meaning: "自變數偏移" },
            n: { meaning: "索引" },
        },
    },
    "math.series.arctan": {
        name: "反正切級數",
        description: "反正切的格雷戈里級數。",
        conditions: "|x| \\leq 1",
        variables: {
            x: { meaning: "自變數" },
            n: { meaning: "索引" },
        },
    },
    "math.series.geometric-derivative": {
        name: "等比級數的導數",
        description: "求導後的等比級數。",
        conditions: "|x| < 1",
        variables: {
            n: { meaning: "索引" },
            x: { meaning: "比值" },
        },
    },
    "math.series.binomial": {
        name: "二項級數",
        description: "實指數的廣義二項式展開。",
        conditions: "α 非整數時 |x| < 1",
        variables: {
            x: { meaning: "自變數" },
            α: { meaning: "指數" },
            n: { meaning: "索引" },
        },
    },
    "math.series.cosh": {
        name: "雙曲餘弦級數",
        description: "雙曲餘弦的麥克勞林級數。",
        conditions: "所有實數 x",
        variables: {
            x: { meaning: "自變數" },
            n: { meaning: "索引" },
        },
    },
    "math.series.sinh": {
        name: "雙曲正弦級數",
        description: "雙曲正弦的麥克勞林級數。",
        conditions: "所有實數 x",
        variables: {
            x: { meaning: "自變數" },
            n: { meaning: "索引" },
        },
    },
    "math.series.leibniz-pi": {
        name: "萊布尼茨圓周率級數",
        description: "奇數倒數交錯級數。",
        conditions: "條件收斂",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.series.telescoping": {
        name: "伸縮級數",
        description: "消去中間項後只剩一個極限項的級數。",
        conditions: "絕對收斂",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.series.odd-reciprocal-squares": {
        name: "奇數倒數的平方和",
        description: "奇數倒數平方之和等於八分之 pi 的平方。",
        conditions: "絕對收斂",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.series.zeta-four": {
        name: "倒數四次方和",
        description: "黎曼 zeta 函數在 4 處的值。",
        conditions: "絕對收斂",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.series.ratio-test": {
        name: "比值審斂法",
        description: "當 L < 1 時絕對收斂，當 L > 1 時發散。",
        conditions: "極限存在；最終 a_n \\neq 0",
        variables: {
            L: { meaning: "比值的極限" },
            n: { meaning: "索引" },
            "a_{n+1}": { meaning: "下一項" },
            a_n: { meaning: "目前項" },
        },
    },
    "math.series.root-test": {
        name: "根值審斂法",
        description: "當 L < 1 時絕對收斂，當 L > 1 時發散。",
        conditions: "極限存在",
        variables: {
            L: { meaning: "根的極限" },
            n: { meaning: "索引" },
            a_n: { meaning: "項" },
        },
    },
    "math.series.p-series": {
        name: "p 級數",
        description: "若且唯若指數大於 1 時收斂。",
        conditions: "若且唯若 p > 1 時收斂",
        variables: {
            n: { meaning: "索引" },
            p: { meaning: "指數" },
        },
    },
    "math.series.alternating-estimate": {
        name: "交錯級數餘項估計",
        description: "截斷誤差不超過第一個被捨去的項。",
        conditions: "a_n 為正且單調遞減趨於 0",
        variables: {
            S: { meaning: "級數和" },
            S_n: { meaning: "部分和" },
            n: { meaning: "項數" },
            "a_{n+1}": { meaning: "第一個被捨去的項" },
        },
    },
    "math.series.telescoping-partial": {
        name: "部分伸縮和",
        description: "相鄰乘積倒數的有限和。",
        conditions: "n \\geq 1，且為整數",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
        },
    },
    "math.series.arithmetico-geometric": {
        name: "差比數列求和",
        description: "對一次因子與等比項之積求和。",
        conditions: "r \\neq 1",
        variables: {
            k: { meaning: "索引" },
            n: { meaning: "上限" },
            r: { meaning: "公比" },
        },
    },
    "math.series.wallis": {
        name: "沃利斯乘積",
        description: "收斂到二分之 pi 的無窮乘積。",
        conditions: "收斂",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.series.alternating-harmonic": {
        name: "交錯調和級數",
        description: "等於 ln 2 的條件收斂級數。",
        conditions: "條件收斂",
        variables: {
            n: { meaning: "索引" },
        },
    },
    "math.probability.empty-event": {
        name: "空事件的機率",
        description: "不可能事件的機率為零。",
        conditions: "柯爾莫哥洛夫公理",
        variables: {
            P: { meaning: "機率" },
        },
    },
    "math.probability.unit-bound": {
        name: "機率的上界",
        description: "任何事件的機率都不超過 1。",
        conditions: "柯爾莫哥洛夫公理",
        variables: {
            P: { meaning: "機率" },
            A: { meaning: "事件" },
        },
    },
    "math.probability.difference": {
        name: "集合差的機率",
        description: "從事件中去掉交集部分。",
        conditions: "任意事件",
        variables: {
            P: { meaning: "機率" },
            A: { meaning: "第一個事件" },
            B: { meaning: "第二個事件" },
        },
    },
    "math.probability.independence": {
        name: "事件的獨立性",
        description: "定義隨機獨立性。",
        conditions: "當 A 與 B 獨立時按定義成立",
        variables: {
            P: { meaning: "機率" },
            A: { meaning: "第一個事件" },
            B: { meaning: "第二個事件" },
        },
    },
    "math.probability.variance-identity": {
        name: "用矩表示的變異數",
        description: "二階矩減去平均數的平方。",
        conditions: "二階矩有限",
        variables: {
            X: { meaning: "隨機變數" },
            E: { meaning: "期望值" },
        },
    },
    "math.probability.standard-deviation": {
        name: "標準差",
        description: "變異數的平方根。",
        conditions: "變異數有限",
        variables: {
            σ: { meaning: "標準差" },
            X: { meaning: "隨機變數" },
        },
    },
    "math.probability.covariance": {
        name: "共變異數",
        description: "中心化偏差乘積的期望。",
        conditions: "二階矩有限",
        variables: {
            X: { meaning: "第一個變數" },
            Y: { meaning: "第二個變數" },
            μ: { meaning: "平均數" },
            E: { meaning: "期望值" },
        },
    },
    "math.probability.correlation": {
        name: "相關係數",
        description: "取值在 [-1, 1] 的歸一化共變異數。",
        conditions: "\\sigma_X > 0，\\sigma_Y > 0",
        variables: {
            ρ: { meaning: "相關係數" },
            X: { meaning: "第一個變數" },
            Y: { meaning: "第二個變數" },
            σ: { meaning: "標準差" },
        },
    },
    "math.probability.geometric": {
        name: "幾何分布",
        description: "直到第一次成功所需的試驗次數。",
        conditions: "0 < p \\leq 1；k \\geq 1 且為整數",
        variables: {
            X: { meaning: "隨機變數" },
            k: { meaning: "試驗序號" },
            p: { meaning: "成功機率" },
        },
    },
    "math.probability.negative-binomial": {
        name: "負二項分布",
        description: "直到第 r 次成功所需的試驗次數。",
        conditions: "0 < p \\leq 1；k \\geq r 且為整數",
        variables: {
            X: { meaning: "隨機變數" },
            k: { meaning: "試驗總數" },
            r: { meaning: "需要的成功次數" },
            p: { meaning: "成功機率" },
        },
    },
    "math.probability.hypergeometric": {
        name: "超幾何分布",
        description: "不放回抽樣時的成功次數。",
        conditions: "0 \\leq k \\leq K；n-k \\leq N-K",
        variables: {
            X: { meaning: "隨機變數" },
            k: { meaning: "觀測到的成功次數" },
            K: { meaning: "母體中的成功數" },
            N: { meaning: "母體大小" },
            n: { meaning: "樣本數" },
        },
    },
    "math.probability.exponential-cdf": {
        name: "指數累積分布函數",
        description: "等待時間的累積分布。",
        conditions: "\\lambda > 0，x \\geq 0",
        variables: {
            F: { meaning: "分布函數" },
            x: { meaning: "時間" },
            λ: { meaning: "速率" },
        },
    },
    "math.probability.standardize": {
        name: "標準化",
        description: "把常態變數化為標準常態變數。",
        conditions: "\\sigma > 0",
        variables: {
            Z: { meaning: "標準分數" },
            X: { meaning: "隨機變數" },
            μ: { meaning: "平均數" },
            σ: { meaning: "標準差" },
        },
    },
    "math.probability.uniform-mean": {
        name: "均勻分布的平均數",
        description: "均勻區間的中心。",
        conditions: "a < b",
        variables: {
            E: { meaning: "期望值" },
            X: { meaning: "隨機變數" },
            a: { meaning: "下界" },
            b: { meaning: "上界" },
        },
    },
    "math.probability.uniform-variance": {
        name: "均勻分布的變異數",
        description: "均勻分布的離散程度。",
        conditions: "a < b",
        variables: {
            X: { meaning: "隨機變數" },
            a: { meaning: "下界" },
            b: { meaning: "上界" },
        },
    },
    "math.probability.binomial-mean": {
        name: "二項分布的平均數",
        description: "n 次試驗中的期望成功次數。",
        conditions: "0 \\leq p \\leq 1",
        variables: {
            E: { meaning: "期望值" },
            X: { meaning: "隨機變數" },
            n: { meaning: "試驗次數" },
            p: { meaning: "成功機率" },
        },
    },
    "math.probability.binomial-variance": {
        name: "二項分布的變異數",
        description: "二項分布的離散程度。",
        conditions: "0 \\leq p \\leq 1",
        variables: {
            X: { meaning: "隨機變數" },
            n: { meaning: "試驗次數" },
            p: { meaning: "成功機率" },
        },
    },
    "math.probability.poisson-mean": {
        name: "卜瓦松分布的平均數",
        description: "期望次數等於速率。",
        conditions: "\\lambda > 0",
        variables: {
            E: { meaning: "期望值" },
            X: { meaning: "隨機變數" },
            λ: { meaning: "平均速率" },
        },
    },
    "math.probability.poisson-variance": {
        name: "卜瓦松分布的變異數",
        description: "計數變異數等於速率。",
        conditions: "\\lambda > 0",
        variables: {
            X: { meaning: "隨機變數" },
            λ: { meaning: "平均速率" },
        },
    },
    "math.probability.memoryless": {
        name: "無記憶性",
        description: "指數分布不記得已經過去的時間。",
        conditions: "X 服從指數分布",
        variables: {
            P: { meaning: "機率" },
            X: { meaning: "等待時間" },
            s: { meaning: "已經過的時間" },
            t: { meaning: "額外時間" },
        },
    },
    "math.probability.total-expectation": {
        name: "全期望公式",
        description: "對條件變數逐層取期望。",
        conditions: "X 可積",
        variables: {
            E: { meaning: "期望值" },
            X: { meaning: "隨機變數" },
            Y: { meaning: "條件變數" },
        },
    },
    "math.probability.cdf-definition": {
        name: "累積分布函數",
        description: "隨機變數不超過 x 的機率。",
        conditions: "單調、右連續，極限為 0 和 1",
        variables: {
            F: { meaning: "分布函數" },
            x: { meaning: "閾值" },
            P: { meaning: "機率" },
            X: { meaning: "隨機變數" },
        },
    },
    "math.combinatorics.factorial-recurrence": {
        name: "階乘遞推",
        description: "把階乘化為前一個階乘。",
        conditions: "n \\geq 1，且為整數",
        variables: {
            n: { meaning: "正整數" },
        },
    },
    "math.combinatorics.binomial-symmetry": {
        name: "二項式係數的對稱性",
        description: "選 k 個等於選其餘的。",
        conditions: "0 \\leq k \\leq n，且為整數",
        variables: {
            n: { meaning: "元素總數" },
            k: { meaning: "選取的元素" },
        },
    },
    "math.combinatorics.pascal": {
        name: "帕斯卡法則",
        description: "由上一列構造每個係數。",
        conditions: "1 \\leq k \\leq n-1，且為整數",
        variables: {
            n: { meaning: "行" },
            k: { meaning: "列中的位置" },
        },
    },
    "math.combinatorics.multinomial": {
        name: "多項式係數",
        description: "把 n 個元素分成 m 個有標號組的方法數。",
        conditions: "k_1 + k_2 + \\cdots + k_m = n",
        variables: {
            n: { meaning: "元素總數" },
            k_1: { meaning: "第一組大小" },
            k_2: { meaning: "第二組大小" },
            k_m: { meaning: "最後一組大小" },
            m: { meaning: "組數" },
        },
    },
    "math.combinatorics.circular-permutations": {
        name: "圓排列",
        description: "n 個不同元素圍成一圈的排列。",
        conditions: "n \\geq 1 且為整數；旋轉視為相同",
        variables: {
            n: { meaning: "元素個數" },
        },
    },
    "math.combinatorics.derangements": {
        name: "錯排",
        description: "沒有不動點的排列。",
        conditions: "n \\geq 0，且為整數",
        variables: {
            D_n: { meaning: "錯排數" },
            n: { meaning: "元素個數" },
            k: { meaning: "索引" },
        },
    },
    "math.combinatorics.derangement-recurrence": {
        name: "錯排遞推",
        description: "無不動點排列數的遞推。",
        conditions: "n \\geq 2 且為整數；D_1 = 0，D_2 = 1",
        variables: {
            D_n: { meaning: "錯排數" },
            n: { meaning: "元素個數" },
        },
    },
    "math.combinatorics.stars-bars": {
        name: "星與條法",
        description: "把 n 個相同物品放入 k 個盒子的分配數。",
        conditions: "n \\geq 0、k \\geq 1 且為整數",
        variables: {
            n: { meaning: "物品數" },
            k: { meaning: "箱子數" },
        },
    },
    "math.combinatorics.subsets": {
        name: "子集個數",
        description: "n 元集合全部子集的個數。",
        conditions: "n \\geq 0，且為整數",
        variables: {
            n: { meaning: "集合大小" },
        },
    },
    "math.combinatorics.stirling-second": {
        name: "第二類史特林數",
        description: "把 n 元集合分成 k 個非空區塊的劃分數。",
        conditions: "0 \\leq k \\leq n，且為整數",
        variables: {
            S: { meaning: "史特林數" },
            n: { meaning: "集合大小" },
            k: { meaning: "區塊數" },
            j: { meaning: "索引" },
        },
    },
    "math.combinatorics.catalan": {
        name: "卡塔蘭數",
        description: "計數平衡括號串以及許多其他結構。",
        conditions: "n \\geq 0，且為整數",
        variables: {
            C_n: { meaning: "卡塔蘭數" },
            n: { meaning: "階" },
        },
    },
    "math.combinatorics.fibonacci": {
        name: "費波那契遞推",
        description: "每一項都是前兩項之和。",
        conditions: "n \\geq 2 且為整數；F_0 = 0，F_1 = 1",
        variables: {
            F_n: { meaning: "費波那契項" },
            n: { meaning: "索引" },
        },
    },
    "math.combinatorics.binet": {
        name: "比內公式",
        description: "費波那契數的封閉形式。",
        conditions: "n \\geq 0 且為整數；φ = (1+√5)/2",
        variables: {
            F_n: { meaning: "費波那契項" },
            φ: { meaning: "黃金比" },
            n: { meaning: "索引" },
        },
    },
    "math.combinatorics.hockey-stick": {
        name: "曲棍球棒恆等式",
        description: "帕斯卡三角的一列之和等於下一個元素。",
        conditions: "0 \\leq r \\leq n，且為整數",
        variables: {
            i: { meaning: "索引" },
            r: { meaning: "固定的下標" },
            n: { meaning: "上限" },
        },
    },
    "math.combinatorics.binomial-ratio": {
        name: "二項式係數之比",
        description: "聯繫相鄰的二項式係數。",
        conditions: "1 \\leq k \\leq n，且為整數",
        variables: {
            n: { meaning: "元素總數" },
            k: { meaning: "選取的元素" },
        },
    },
    "math.combinatorics.handshake": {
        name: "握手引理",
        description: "從 n 個元素中取無序對的數目。",
        conditions: "n \\geq 2，且為整數",
        variables: {
            n: { meaning: "人數" },
        },
    },
    "math.combinatorics.inclusion-exclusion": {
        name: "容斥原理（兩個集合）",
        description: "兩個集合聯集的基數。",
        conditions: "有限集合",
        variables: {
            A: { meaning: "第一個集合" },
            B: { meaning: "第二個集合" },
        },
    },
    "math.combinatorics.bell-recurrence": {
        name: "貝爾數遞推",
        description: "計數 n+1 元集合的劃分數。",
        conditions: "n \\geq 0 且為整數；B_0 = 1",
        variables: {
            B: { meaning: "貝爾數" },
            n: { meaning: "集合大小" },
            k: { meaning: "索引" },
        },
    },
    "math.linalg.det-2x2": {
        name: "二階行列式",
        description: "平面線性映射的有向面積伸縮因子。",
        conditions: "體上的方陣",
        variables: {
            a: { meaning: "左上元素" },
            b: { meaning: "右上元素" },
            c: { meaning: "左下元素" },
            d: { meaning: "右下元素" },
        },
    },
    "math.linalg.inverse-2x2": {
        name: "二階矩陣的逆",
        description: "二階矩陣逆的封閉形式。",
        conditions: "ad - bc \\neq 0",
        variables: {
            A: { meaning: "矩陣" },
            a: { meaning: "左上元素" },
            b: { meaning: "右上元素" },
            c: { meaning: "左下元素" },
            d: { meaning: "右下元素" },
        },
    },
    "math.linalg.eigen-equation": {
        name: "特徵值方程式",
        description: "矩陣只對該向量進行伸縮。",
        conditions: "v \\neq 0",
        variables: {
            A: { meaning: "矩陣" },
            v: { meaning: "特徵向量" },
            λ: { meaning: "特徵值" },
        },
    },
    "math.linalg.characteristic": {
        name: "特徵多項式",
        description: "特徵值是這個行列式的根。",
        conditions: "方陣 A",
        variables: {
            A: { meaning: "矩陣" },
            λ: { meaning: "特徵值" },
            I: { meaning: "單位矩陣" },
        },
    },
    "math.linalg.trace": {
        name: "矩陣的跡",
        description: "對角元素之和。",
        conditions: "方陣",
        variables: {
            A: { meaning: "矩陣" },
            i: { meaning: "對角索引" },
            "a_{ii}": { meaning: "對角元素" },
        },
    },
    "math.linalg.det-product": {
        name: "乘積的行列式",
        description: "行列式具有乘性。",
        conditions: "同階方陣",
        variables: {
            A: { meaning: "第一個矩陣" },
            B: { meaning: "第二個矩陣" },
        },
    },
    "math.linalg.det-inverse": {
        name: "逆矩陣的行列式",
        description: "矩陣取逆，行列式取倒數。",
        conditions: "\\det(A) \\neq 0",
        variables: {
            A: { meaning: "可逆矩陣" },
        },
    },
    "math.linalg.det-transpose": {
        name: "轉置矩陣的行列式",
        description: "轉置不改變行列式。",
        conditions: "方陣",
        variables: {
            A: { meaning: "方陣" },
        },
    },
    "math.linalg.rank-nullity": {
        name: "秩-零化度定理",
        description: "像與核的維度之和等於定義域的維度。",
        conditions: "A 是 n 列的矩陣",
        variables: {
            A: { meaning: "線性映射" },
            n: { meaning: "定義域維度" },
        },
    },
    "math.linalg.cramer": {
        name: "克拉默法則",
        description: "用行列式求解方陣線性聯立方程式。",
        conditions: "\\det(A) \\neq 0",
        variables: {
            x_i: { meaning: "解的分量" },
            A_i: { meaning: "替換了列的矩陣" },
            A: { meaning: "係數矩陣" },
        },
    },
    "math.linalg.diagonalization": {
        name: "對角化",
        description: "把可對角化矩陣分解為特徵資料。",
        conditions: "A 有特徵向量基底",
        variables: {
            A: { meaning: "矩陣" },
            P: { meaning: "特徵向量矩陣" },
            D: { meaning: "特徵值對角矩陣" },
        },
    },
    "math.linalg.eigen-sum": {
        name: "特徵值之和",
        description: "特徵值之和等於跡。",
        conditions: "按代數重數計數的方陣",
        variables: {
            i: { meaning: "索引" },
            n: { meaning: "矩陣階數" },
            λ: { meaning: "特徵值" },
            A: { meaning: "矩陣" },
        },
    },
    "math.linalg.eigen-product": {
        name: "特徵值之積",
        description: "特徵值之積等於行列式。",
        conditions: "按代數重數計數的方陣",
        variables: {
            i: { meaning: "索引" },
            n: { meaning: "矩陣階數" },
            λ: { meaning: "特徵值" },
            A: { meaning: "矩陣" },
        },
    },
    "math.linalg.cayley-hamilton": {
        name: "凱萊-哈密頓定理",
        description: "每個矩陣都滿足自身的特徵多項式。",
        conditions: "體上的方陣",
        variables: {
            p: { meaning: "特徵多項式" },
            A: { meaning: "矩陣" },
        },
    },
    "math.linalg.rank-product": {
        name: "乘積的秩",
        description: "相乘不會增大秩。",
        conditions: "形狀相容",
        variables: {
            A: { meaning: "第一個矩陣" },
            B: { meaning: "第二個矩陣" },
        },
    },
    "math.linalg.lu": {
        name: "LU 分解",
        description: "把矩陣分解為下三角和上三角矩陣。",
        conditions: "各階順序主子式非零（不選主元）",
        variables: {
            A: { meaning: "矩陣" },
            L: { meaning: "下三角矩陣" },
            U: { meaning: "上三角矩陣" },
        },
    },
    "math.linalg.svd": {
        name: "奇異值分解",
        description: "正交因子與奇異值對角陣的分解。",
        conditions: "實矩陣或複矩陣；U 與 V 正交",
        variables: {
            A: { meaning: "矩陣" },
            U: { meaning: "左奇異向量" },
            Σ: { meaning: "奇異值矩陣" },
            V: { meaning: "右奇異向量" },
        },
    },
    "math.linalg.positive-definite": {
        name: "正定性",
        description: "對稱矩陣滿足此條件時為正定。",
        conditions: "x \\neq 0；所有特徵值為正",
        variables: {
            x: { meaning: "非零向量" },
            A: { meaning: "對稱矩陣" },
        },
    },
    "math.linalg.det-triangular": {
        name: "三角矩陣的行列式",
        description: "行列式等於對角元素之積。",
        conditions: "二階上三角矩陣",
        variables: {
            a: { meaning: "第一個對角元素" },
            b: { meaning: "非對角元素" },
            c: { meaning: "第二個對角元素" },
        },
    },
    "math.linalg.trace-product": {
        name: "跡的循環性質",
        description: "跡在循環置換下不變。",
        conditions: "形狀相容，使兩個乘積均為方陣",
        variables: {
            A: { meaning: "第一個矩陣" },
            B: { meaning: "第二個矩陣" },
        },
    },
    "math.linalg.adjugate": {
        name: "用伴隨矩陣求逆",
        description: "用伴隨矩陣求逆。",
        conditions: "\\det(A) \\neq 0",
        variables: {
            A: { meaning: "可逆矩陣" },
        },
    },
    "math.linalg.qr": {
        name: "QR 分解",
        description: "把矩陣分解為正交矩陣和三角矩陣。",
        conditions: "A 列滿秩",
        variables: {
            A: { meaning: "矩陣" },
            Q: { meaning: "正交矩陣" },
            R: { meaning: "上三角矩陣" },
        },
    },
    "math.matrices.addition": {
        name: "矩陣加法",
        description: "元素按分量相加。",
        conditions: "A 與 B 形狀相同",
        variables: {
            A: { meaning: "第一個矩陣" },
            B: { meaning: "第二個矩陣" },
            i: { meaning: "列索引" },
            j: { meaning: "欄索引" },
            "a_{ij}": { meaning: "A 的元素" },
            "b_{ij}": { meaning: "B 的元素" },
        },
    },
    "math.matrices.multiplication": {
        name: "矩陣乘法",
        description: "第一個矩陣的行與第二個矩陣的列相乘。",
        conditions: "A 的行數等於 B 的列數",
        variables: {
            A: { meaning: "第一個矩陣" },
            B: { meaning: "第二個矩陣" },
            i: { meaning: "列索引" },
            j: { meaning: "欄索引" },
            k: { meaning: "求和索引" },
            "a_{ik}": { meaning: "A 的元素" },
            "b_{kj}": { meaning: "B 的元素" },
        },
    },
    "math.matrices.transpose-product": {
        name: "乘積的轉置",
        description: "轉置把因子的順序顛倒。",
        conditions: "形狀相容",
        variables: {
            A: { meaning: "第一個矩陣" },
            B: { meaning: "第二個矩陣" },
        },
    },
    "math.matrices.inverse-product": {
        name: "乘積的逆",
        description: "求逆把因子的順序顛倒。",
        conditions: "A 與 B 可逆",
        variables: {
            A: { meaning: "第一個矩陣" },
            B: { meaning: "第二個矩陣" },
        },
    },
    "math.matrices.rotation": {
        name: "旋轉矩陣",
        description: "平面內的逆時針旋轉。",
        conditions: "θ 以弧度為單位",
        variables: {
            R: { meaning: "旋轉矩陣" },
            θ: { meaning: "旋轉角" },
        },
    },
    "math.matrices.commutator": {
        name: "矩陣交換子",
        description: "度量交換性的缺失。",
        conditions: "同階方陣",
        variables: {
            A: { meaning: "第一個矩陣" },
            B: { meaning: "第二個矩陣" },
        },
    },
    "math.matrices.orthogonal": {
        name: "正交矩陣",
        description: "各列構成標準正交基。",
        conditions: "實方陣",
        variables: {
            Q: { meaning: "正交矩陣" },
            I: { meaning: "單位矩陣" },
        },
    },
    "math.matrices.symmetric": {
        name: "對稱矩陣",
        description: "等於其轉置的矩陣。",
        conditions: "方陣",
        variables: {
            A: { meaning: "矩陣" },
        },
    },
    "math.matrices.skew-symmetric": {
        name: "反對稱矩陣",
        description: "等於其轉置的相反數的矩陣。",
        conditions: "方陣；對角元素為零",
        variables: {
            A: { meaning: "矩陣" },
        },
    },
    "math.matrices.idempotent": {
        name: "冪等矩陣",
        description: "投影矩陣等於自身的平方。",
        conditions: "方陣",
        variables: {
            A: { meaning: "矩陣" },
        },
    },
    "math.matrices.nilpotent": {
        name: "冪零矩陣",
        description: "矩陣的某個冪為零矩陣。",
        conditions: "k 為正整數",
        variables: {
            A: { meaning: "矩陣" },
            k: { meaning: "冪零指數" },
        },
    },
    "math.matrices.diagonal-power": {
        name: "對角矩陣的冪",
        description: "對角矩陣求冪即對每個對角元素求冪。",
        conditions: "k 為非負整數",
        variables: {
            D: { meaning: "對角矩陣" },
            k: { meaning: "指數" },
            d_1: { meaning: "第一個對角元素" },
            d_n: { meaning: "最後一個對角元素" },
            n: { meaning: "矩陣階數" },
        },
    },
    "math.matrices.frobenius-norm": {
        name: "弗羅貝尼烏斯範數",
        description: "各元素的歐幾里得範數。",
        conditions: "任意實矩陣或複矩陣",
        variables: {
            A: { meaning: "矩陣" },
            i: { meaning: "列索引" },
            j: { meaning: "欄索引" },
            "a_{ij}": { meaning: "矩陣元素" },
        },
    },
    "math.matrices.vandermonde-determinant": {
        name: "范德蒙行列式",
        description: "兩個節點重合時行列式為零。",
        conditions: "節點互異時行列式非零",
        variables: {
            x_1: { meaning: "第一個節點" },
            x_2: { meaning: "第二個節點" },
            x_3: { meaning: "第三個節點" },
            i: { meaning: "列索引" },
            j: { meaning: "欄索引" },
        },
    },
    "math.vectors.dot-components": {
        name: "點積（分量形式）",
        description: "由座標計算內積。",
        conditions: "維度相同的向量",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
            i: { meaning: "索引" },
            n: { meaning: "維度" },
            a_i: { meaning: "a 的分量" },
            b_i: { meaning: "b 的分量" },
        },
    },
    "math.vectors.dot-geometric": {
        name: "點積（幾何形式）",
        description: "由長度和夾角計算內積。",
        conditions: "歐氏空間",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
            θ: { meaning: "兩向量夾角" },
        },
    },
    "math.vectors.cross-magnitude": {
        name: "叉積的模",
        description: "兩向量張成的平行四邊形的面積。",
        conditions: "三維歐氏空間",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
            θ: { meaning: "兩向量夾角" },
        },
    },
    "math.vectors.triple-product": {
        name: "混合積",
        description: "平行六面體的有向體積。",
        conditions: "三維歐氏空間",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
            c: { meaning: "第三向量" },
        },
    },
    "math.vectors.norm": {
        name: "歐幾里得範數",
        description: "由點積誘導的長度。",
        conditions: "歐氏空間",
        variables: {
            a: { meaning: "向量" },
            i: { meaning: "索引" },
            n: { meaning: "維度" },
            a_i: { meaning: "分量" },
        },
    },
    "math.vectors.unit": {
        name: "單位向量",
        description: "把向量歸一化為單位長度。",
        conditions: "u \\neq 0",
        variables: {
            u: { meaning: "向量" },
        },
    },
    "math.vectors.addition": {
        name: "向量加法",
        description: "向量按分量相加。",
        conditions: "維度相同的向量",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
            i: { meaning: "分量索引" },
        },
    },
    "math.vectors.scalar-multiplication": {
        name: "純量乘法",
        description: "純量對每個分量進行縮放。",
        conditions: "任意純量與向量",
        variables: {
            λ: { meaning: "純量" },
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
        description: "內積為零意味著正交。",
        conditions: "逆命題要求向量非零",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
        },
    },
    "math.vectors.distributive": {
        name: "點積的分配律",
        description: "內積對第二個變數是線性的。",
        conditions: "維度相同的向量",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
            c: { meaning: "第三向量" },
        },
    },
    "math.vectors.distance": {
        name: "向量間的距離",
        description: "差向量的長度。",
        conditions: "歐氏空間",
        variables: {
            d: { meaning: "距離" },
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
        },
    },
    "math.vectors.cross-anticommutative": {
        name: "叉積的反交換性",
        description: "交換因子順序會變號。",
        conditions: "三維歐氏空間",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
        },
    },
    "math.vectors.triple-product-expansion": {
        name: "向量三重積",
        description: "展開嵌套的叉積。",
        conditions: "三維歐氏空間",
        variables: {
            a: { meaning: "第一向量" },
            b: { meaning: "第二向量" },
            c: { meaning: "第三向量" },
        },
    },
    "math.numbertheory.division-algorithm": {
        name: "除法原理",
        description: "整數除法的商和餘數。",
        conditions: "a、q 為整數；b > 0",
        variables: {
            a: { meaning: "被除數" },
            b: { meaning: "除數" },
            q: { meaning: "商" },
            r: { meaning: "餘數" },
        },
    },
    "math.numbertheory.euclid": {
        name: "輾轉相除法",
        description: "透過輾轉相除求最大公因數。",
        conditions: "b \\neq 0；正整數",
        variables: {
            a: { meaning: "第一個整數" },
            b: { meaning: "第二個整數" },
        },
    },
    "math.numbertheory.lcm-gcd": {
        name: "最小公倍數與最大公因數之積",
        description: "最小公倍數與最大公因數之積。",
        conditions: "a, b > 0",
        variables: {
            a: { meaning: "第一個正整數" },
            b: { meaning: "第二個正整數" },
        },
    },
    "math.numbertheory.congruence": {
        name: "同餘的定義",
        description: "兩個整數之差可被整除時同餘。",
        conditions: "n > 0",
        variables: {
            a: { meaning: "第一個整數" },
            b: { meaning: "第二個整數" },
            n: { meaning: "模數" },
        },
    },
    "math.numbertheory.fermat-little": {
        name: "費馬小定理",
        description: "模質數時指數運算具有週期性。",
        conditions: "p 為質數",
        variables: {
            a: { meaning: "整數底數" },
            p: { meaning: "質數模數" },
        },
    },
    "math.numbertheory.euler-theorem": {
        name: "歐拉定理",
        description: "把費馬小定理推廣到合數模。",
        conditions: "gcd(a, n) = 1；n \\geq 1",
        variables: {
            a: { meaning: "整數底數" },
            φ: { meaning: "歐拉函數" },
            n: { meaning: "模數" },
        },
    },
    "math.numbertheory.wilson": {
        name: "威爾遜定理",
        description: "用階乘同餘刻畫質數。",
        conditions: "p 為質數",
        variables: {
            p: { meaning: "質數模數" },
        },
    },
    "math.numbertheory.divisor-sum": {
        name: "因數之和",
        description: "所有正因數之和。",
        conditions: "n \\geq 1",
        variables: {
            σ: { meaning: "因數之和" },
            n: { meaning: "正整數" },
            d: { meaning: "除數" },
        },
    },
    "math.numbertheory.totient-product": {
        name: "歐拉函數公式",
        description: "由質因數計算歐拉函數。",
        conditions: "n \\geq 1；對互異質因數求積",
        variables: {
            φ: { meaning: "歐拉函數" },
            n: { meaning: "正整數" },
            p: { meaning: "質因數" },
        },
    },
    "math.numbertheory.totient-sum": {
        name: "因數歐拉函數之和",
        description: "各因數的歐拉函數之和等於 n。",
        conditions: "n \\geq 1",
        variables: {
            d: { meaning: "除數" },
            n: { meaning: "正整數" },
            φ: { meaning: "歐拉函數" },
        },
    },
    "math.numbertheory.divisor-count": {
        name: "因數個數",
        description: "由質因數分解計算因數個數。",
        conditions: "n = p_1^{a_1}\\cdots p_k^{a_k}",
        variables: {
            τ: { meaning: "因數個數" },
            n: { meaning: "正整數" },
            k: { meaning: "質因數個數" },
            a_i: { meaning: "質因數的指數" },
        },
    },
    "math.numbertheory.sigma-prime-power": {
        name: "質數冪的因數和",
        description: "對質數各次冪求和所得的等比和。",
        conditions: "p 為質數，k \\geq 0 且為整數",
        variables: {
            σ: { meaning: "因數之和" },
            p: { meaning: "質數" },
            k: { meaning: "指數" },
        },
    },
    "math.numbertheory.pythagorean-triple": {
        name: "畢氏三元組的歐幾里得公式",
        description: "生成本原直角三角形。",
        conditions: "m > n > 0；本原畢氏三元組要求互質且奇偶性相反",
        variables: {
            a: { meaning: "第一條直角邊" },
            b: { meaning: "第二條直角邊" },
            c: { meaning: "斜邊" },
            m: { meaning: "較大的參數" },
            n: { meaning: "較小的參數" },
        },
    },
    "math.numbertheory.binomial-divisibility": {
        name: "二項式係數的質數整除性",
        description: "中間的二項式係數能被該質數整除。",
        conditions: "p 為質數；0 < k < p",
        variables: {
            p: { meaning: "質數" },
            k: { meaning: "索引" },
        },
    },
    "math.analytic.midpoint": {
        name: "線段的中點",
        description: "平面上兩點的中點。",
        conditions: "歐氏平面",
        variables: {
            M: { meaning: "中點" },
            x_1: { meaning: "第一個 x 座標" },
            x_2: { meaning: "第二個 x 座標" },
            y_1: { meaning: "第一個 y 座標" },
            y_2: { meaning: "第二個 y 座標" },
        },
    },
    "math.analytic.slope": {
        name: "直線的斜率",
        description: "兩點之間的縱座標增量與橫座標增量之比。",
        conditions: "x_1 \\neq x_2",
        variables: {
            m: { meaning: "斜率" },
            x_1: { meaning: "第一個 x 座標" },
            x_2: { meaning: "第二個 x 座標" },
            y_1: { meaning: "第一個 y 座標" },
            y_2: { meaning: "第二個 y 座標" },
        },
    },
    "math.analytic.slope-intercept": {
        name: "斜截式",
        description: "非鉛直直線的方程式。",
        conditions: "所有實數 x",
        variables: {
            y: { meaning: "因變數座標" },
            m: { meaning: "斜率" },
            x: { meaning: "自變數座標" },
            b: { meaning: "y 軸截距" },
        },
    },
    "math.analytic.point-slope": {
        name: "點斜式",
        description: "過某點且斜率已知的直線。",
        conditions: "所有實數 x",
        variables: {
            y: { meaning: "因變數座標" },
            y_1: { meaning: "點的 y 座標" },
            m: { meaning: "斜率" },
            x: { meaning: "自變數座標" },
            x_1: { meaning: "點的 x 座標" },
        },
    },
    "math.analytic.general-line": {
        name: "直線的一般式",
        description: "平面內直線的隱式形式。",
        conditions: "A 與 B 不同時為零",
        variables: {
            A: { meaning: "x 的係數" },
            B: { meaning: "y 的係數" },
            C: { meaning: "常數" },
            x: { meaning: "橫座標" },
            y: { meaning: "縱座標" },
        },
    },
    "math.analytic.point-line-distance": {
        name: "點到直線的距離",
        description: "點到直線的垂直距離。",
        conditions: "A 與 B 不同時為零",
        variables: {
            d: { meaning: "距離" },
            A: { meaning: "x 的係數" },
            B: { meaning: "y 的係數" },
            C: { meaning: "常數" },
            x_0: { meaning: "點的 x 座標" },
            y_0: { meaning: "點的 y 座標" },
        },
    },
    "math.analytic.circle": {
        name: "圓的方程式",
        description: "圓心在 (h, k) 的圓。",
        conditions: "r > 0",
        variables: {
            x: { meaning: "橫座標" },
            h: { meaning: "圓心橫座標" },
            y: { meaning: "縱座標" },
            k: { meaning: "圓心縱座標" },
            r: { meaning: "半徑" },
        },
    },
    "math.analytic.ellipse": {
        name: "橢圓的方程式",
        description: "中心在原點的橢圓。",
        conditions: "a, b > 0",
        variables: {
            x: { meaning: "橫座標" },
            a: { meaning: "半長軸" },
            y: { meaning: "縱座標" },
            b: { meaning: "半短軸" },
        },
    },
    "math.analytic.hyperbola": {
        name: "雙曲線的方程式",
        description: "沿 x 軸開口的雙曲線。",
        conditions: "a, b > 0",
        variables: {
            x: { meaning: "橫座標" },
            a: { meaning: "貫半軸" },
            y: { meaning: "縱座標" },
            b: { meaning: "共軛半軸" },
        },
    },
    "math.analytic.parabola": {
        name: "拋物線的方程式",
        description: "頂點為 (h, k)、焦參數為 p 的拋物線。",
        conditions: "p \\neq 0",
        variables: {
            x: { meaning: "橫座標" },
            h: { meaning: "頂點橫座標" },
            p: { meaning: "焦參數" },
            y: { meaning: "縱座標" },
            k: { meaning: "頂點縱座標" },
        },
    },
    "math.analytic.ellipse-eccentricity": {
        name: "橢圓的離心率",
        description: "介於圓與退化橢圓之間的形狀度量。",
        conditions: "0 < b \\leq a",
        variables: {
            e: { meaning: "離心率" },
            a: { meaning: "半長軸" },
            b: { meaning: "半短軸" },
        },
    },
    "math.analytic.hyperbola-asymptotes": {
        name: "雙曲線的漸近線",
        description: "遠離中心時趨近的直線。",
        conditions: "a > 0",
        variables: {
            y: { meaning: "縱座標" },
            a: { meaning: "貫半軸" },
            b: { meaning: "共軛半軸" },
            x: { meaning: "橫座標" },
        },
    },
    "math.analytic.perpendicular-lines": {
        name: "互相垂直的直線",
        description: "兩條互相垂直直線的斜率之積。",
        conditions: "兩條直線都不鉛直",
        variables: {
            m_1: { meaning: "第一條直線的斜率" },
            m_2: { meaning: "第二條直線的斜率" },
        },
    },
    "math.analytic.triangle-area-coordinates": {
        name: "由座標求三角形面積",
        description: "三角形的鞋帶公式。",
        conditions: "三個頂點不共線",
        variables: {
            A: { meaning: "面積" },
            x_1: { meaning: "第一個頂點的 x 座標" },
            x_2: { meaning: "第二個頂點的 x 座標" },
            x_3: { meaning: "第三個頂點的 x 座標" },
            y_1: { meaning: "第一個頂點的 y 座標" },
            y_2: { meaning: "第二個頂點的 y 座標" },
            y_3: { meaning: "第三個頂點的 y 座標" },
        },
    },
    "math.diffeq.exponential-solution": {
        name: "指數成長方程式",
        description: "最簡單的一階線性方程式。",
        conditions: "k 為常數",
        variables: {
            y: { meaning: "狀態" },
            x: { meaning: "自變數" },
            k: { meaning: "速率常數" },
            C: { meaning: "初始常數" },
        },
    },
    "math.diffeq.characteristic": {
        name: "特徵方程式",
        description: "二階線性常微分方程式的輔助方程式。",
        conditions: "a \\neq 0；常係數",
        variables: {
            a: { meaning: "二階導數係數" },
            r: { meaning: "特徵根" },
            b: { meaning: "一階導數係數" },
            c: { meaning: "函數項係數" },
        },
    },
    "math.diffeq.damped-oscillator": {
        name: "阻尼諧振子",
        description: "帶阻尼的質量-彈簧系統。",
        conditions: "m > 0；撇號表示對時間的導數",
        variables: {
            m: { meaning: "質量" },
            x: { meaning: "位移" },
            c: { meaning: "阻尼係數" },
            k: { meaning: "彈簧常數" },
        },
    },
    "math.diffeq.harmonic": {
        name: "簡諧振子",
        description: "角頻率為 omega 的無阻尼振子。",
        conditions: "\\omega > 0",
        variables: {
            x: { meaning: "位移" },
            ω: { meaning: "角頻率" },
        },
    },
    "math.diffeq.logistic": {
        name: "邏輯斯諦方程式",
        description: "有環境容納量的族群成長。",
        conditions: "r, K > 0",
        variables: {
            P: { meaning: "族群數量" },
            t: { meaning: "時間" },
            r: { meaning: "成長率" },
            K: { meaning: "環境容納量" },
        },
    },
    "math.diffeq.newton-cooling": {
        name: "牛頓冷卻定律",
        description: "溫度趨於環境溫度。",
        conditions: "k > 0",
        variables: {
            T: { meaning: "溫度" },
            t: { meaning: "時間" },
            k: { meaning: "冷卻常數" },
            T_a: { meaning: "環境溫度" },
        },
    },
    "math.diffeq.newton-cooling-solution": {
        name: "牛頓冷卻方程式的解",
        description: "指數式趨近環境溫度。",
        conditions: "k > 0",
        variables: {
            T: { meaning: "溫度" },
            t: { meaning: "時間" },
            T_a: { meaning: "環境溫度" },
            T_0: { meaning: "初始溫度" },
            k: { meaning: "冷卻常數" },
        },
    },
    "math.diffeq.radioactive-decay": {
        name: "放射性衰變",
        description: "不穩定原子核數的指數衰減。",
        conditions: "\\lambda > 0",
        variables: {
            N: { meaning: "原子核數" },
            t: { meaning: "時間" },
            N_0: { meaning: "初始數量" },
            λ: { meaning: "衰變常數" },
        },
    },
    "math.diffeq.separation": {
        name: "分離變數法",
        description: "把可分離方程式拆成兩個積分。",
        conditions: "g(y) \\neq 0",
        variables: {
            y: { meaning: "因變數" },
            x: { meaning: "自變數" },
            f: { meaning: "x 的函數" },
            g: { meaning: "y 的函數" },
        },
    },
    "math.diffeq.wronskian": {
        name: "朗斯基行列式",
        description: "檢驗解是否線性無關的行列式。",
        conditions: "各解可微分",
        variables: {
            W: { meaning: "朗斯基行列式" },
            y_1: { meaning: "第一個解" },
            y_2: { meaning: "第二個解" },
        },
    },
    "math.diffeq.integrating-factor": {
        name: "積分因子",
        description: "使線性常微分方程式成為恰當方程式的因數。",
        conditions: "p 連續",
        variables: {
            μ: { meaning: "積分因子" },
            x: { meaning: "自變數" },
            p: { meaning: "係數函數" },
        },
    },
    "math.diffeq.exact": {
        name: "恰當微分方程式",
        description: "勢函數存在的可積性條件。",
        conditions: "M 與 N 在單連通區域上連續可微分",
        variables: {
            M: { meaning: "第一個分量" },
            N: { meaning: "第二個分量" },
            x: { meaning: "第一個變數" },
            y: { meaning: "第二個變數" },
        },
    },
    "math.diffeq.heat": {
        name: "熱傳導方程式",
        description: "溫度或濃度的擴散。",
        conditions: "\\alpha > 0",
        variables: {
            u: { meaning: "場" },
            t: { meaning: "時間" },
            α: { meaning: "擴散率" },
            x: { meaning: "位置" },
        },
    },
    "math.diffeq.logistic-solution": {
        name: "邏輯斯諦方程式的解",
        description: "S 形族群曲線。",
        conditions: "0 < P_0 < K；r > 0",
        variables: {
            P: { meaning: "族群數量" },
            t: { meaning: "時間" },
            K: { meaning: "環境容納量" },
            P_0: { meaning: "初始族群數量" },
            r: { meaning: "成長率" },
        },
    },
};

export default { locale, formulas };
