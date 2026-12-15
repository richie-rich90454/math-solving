import type { FormulaOverlay, OverlayLocale } from "../types.js";

const locale: OverlayLocale = "zh-Hant";

const formulas: Record<string, FormulaOverlay> = {
    "chem.stoich.avogadro": {
        name: "物質的量",
        description: "由粒子數求物質的量。",
        conditions: "N_A 為亞佛加厥常數，6.022×10²³ mol⁻¹",
        variables: {
            n: { meaning: "物質的量" },
            N: { meaning: "粒子數" },
        },
    },
    "chem.stoich.molar-mass": {
        name: "由質量求物質的量",
        description: "由質量與莫耳質量求物質的量。",
        conditions: "純物質",
        variables: {
            n: { meaning: "物質的量" },
            m: { meaning: "質量" },
            M: { meaning: "莫耳質量" },
        },
    },
    "chem.stoich.molarity": {
        name: "體積莫耳濃度",
        description: "以莫耳每體積表示的濃度。",
        conditions: "溶液體積",
        variables: {
            c: { meaning: "濃度" },
            n: { meaning: "物質的量" },
            V: { meaning: "體積" },
        },
    },
    "chem.stoich.dilution": {
        name: "稀釋",
        description: "稀釋溶液時溶質守恆。",
        conditions: "前後溶質的量相同",
        variables: {
            c: { meaning: "濃度" },
            V: { meaning: "體積" },
        },
    },
    "chem.stoich.mass-percent": {
        name: "質量百分數",
        description: "質量組成。",
        conditions: "均勻溶液",
        variables: {
            w: { meaning: "質量分率" },
            m: { meaning: "質量" },
        },
    },
    "chem.stoich.percent-yield": {
        name: "百分產率",
        description: "反應的產率。",
        conditions: "由限量試劑得到的理論質量",
        variables: {
            Y: { meaning: "百分產率" },
            m: { meaning: "質量" },
        },
    },
    "chem.stoich.mole-fraction": {
        name: "莫耳分率",
        description: "混合物中某一組分的占比。",
        conditions: "莫耳分率之和等於 1",
        variables: {
            x: { meaning: "莫耳分率" },
            n: { meaning: "物質的量" },
            i: { meaning: "分量索引" },
        },
    },
    "chem.stoich.molarity-mass": {
        name: "由質量求體積莫耳濃度",
        description: "由溶解質量求濃度。",
        conditions: "溶液體積",
        variables: {
            c: { meaning: "濃度" },
            m: { meaning: "質量" },
            M: { meaning: "莫耳質量" },
            V: { meaning: "體積" },
        },
    },
    "chem.gas.boyle-temperature": {
        name: "波以耳溫度",
        description: "實際氣體表現為理想氣體的溫度。",
        conditions: "凡得瓦氣體；壓縮因子趨近於 1",
        variables: {
            T: { meaning: "波以耳溫度" },
            a: { meaning: "吸引參數" },
            R: { meaning: "氣體常數" },
            b: { meaning: "莫耳排除體積" },
        },
    },
    "chem.gas.joule-thomson": {
        name: "焦耳-湯木生係數",
        description: "等焓膨脹時的溫度變化。",
        conditions: "等焓節流",
        variables: {
            μ: { meaning: "焦耳-湯木生係數" },
            T: { meaning: "溫度" },
            P: { meaning: "壓力" },
            H: { meaning: "焓" },
        },
    },
    "chem.gas.knudsen-number": {
        name: "克努森數",
        description: "相對於特徵長度的平均自由徑。",
        conditions: "稀薄氣體動力學",
        variables: {
            Kn: { meaning: "克努森數" },
            λ: { meaning: "平均自由徑" },
            L: { meaning: "特徵長度" },
        },
    },
    "chem.gas.collision-frequency": {
        name: "碰撞頻率",
        description: "單位時間內每個分子的碰撞次數。",
        conditions: "硬球氣體",
        variables: {
            z: { meaning: "碰撞頻率" },
            d: { meaning: "碰撞直徑" },
            v: { meaning: "平均速率" },
            N: { meaning: "分子數" },
            V: { meaning: "體積" },
        },
    },
    "chem.gas.mass-to-mole-fraction": {
        name: "由質量分率求莫耳分率",
        description: "將質量分率換算為莫耳分率。",
        conditions: "已知組成的混合物",
        variables: {
            x: { meaning: "莫耳分率" },
            w: { meaning: "質量分率" },
            M: { meaning: "莫耳質量" },
            i: { meaning: "分量索引" },
        },
    },
    "chem.gas.dalton": {
        name: "道耳頓分壓定律",
        description: "不反應混合物的總壓。",
        conditions: "理想氣體混合物",
        variables: {
            P: { meaning: "分壓" },
            i: { meaning: "分量索引" },
        },
    },
    "chem.gas.graham": {
        name: "格雷姆擴散定律",
        description: "兩種氣體的瀉流速率之比。",
        conditions: "相同的溫度與壓力",
        variables: {
            r: { meaning: "瀉流速率" },
            M: { meaning: "莫耳質量" },
        },
    },
    "chem.gas.molar-volume": {
        name: "莫耳體積",
        description: "每莫耳所占體積。",
        conditions: "給定條件下的理想氣體",
        variables: {
            V: { meaning: "體積" },
            n: { meaning: "物質的量" },
        },
    },
    "chem.thermo.trouton": {
        name: "特魯頓規則",
        description: "汽化熵大致恆定。",
        conditions: "許多非締合液體",
        variables: {
            H: { meaning: "汽化焓" },
            T: { meaning: "常壓沸點" },
        },
    },
    "chem.thermo.enthalpy": {
        name: "反應焓",
        description: "反應的焓變。",
        conditions: "定壓",
        variables: {
            H: { meaning: "焓" },
        },
    },
    "chem.thermo.hess": {
        name: "赫斯定律",
        description: "焓與路徑無關。",
        conditions: "標準生成焓",
        variables: {
            H: { meaning: "焓" },
        },
    },
    "chem.thermo.bond-energy": {
        name: "由鍵能求焓",
        description: "由鍵能估算的焓變。",
        conditions: "平均鍵能；氣相",
        variables: {
            H: { meaning: "焓" },
            D: { meaning: "鍵解離能" },
        },
    },
    "chem.thermo.gibbs": {
        name: "吉布斯自由能",
        description: "定溫定壓下的自發性。",
        conditions: "定溫定壓",
        variables: {
            G: { meaning: "吉布斯自由能" },
            H: { meaning: "焓" },
            T: { meaning: "溫度" },
            S: { meaning: "熵" },
        },
    },
    "chem.thermo.gibbs-k": {
        name: "吉布斯自由能與平衡",
        description: "將自由能與平衡常數聯繫起來。",
        conditions: "標準態自由能",
        variables: {
            G: { meaning: "吉布斯自由能" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
            K: { meaning: "平衡常數" },
        },
    },
    "chem.thermo.gibbs-emf": {
        name: "吉布斯自由能與電池電動勢",
        description: "由電化學電池獲得的自由能。",
        conditions: "可逆電池",
        variables: {
            G: { meaning: "吉布斯自由能" },
            n: { meaning: "轉移的電子數" },
            F: { meaning: "法拉第常數" },
            E: { meaning: "電池電位" },
        },
    },
    "chem.thermo.calorimetry": {
        name: "量熱法",
        description: "由量熱計熱容量求熱量。",
        conditions: "熱容量恆定",
        variables: {
            q: { meaning: "熱量" },
            C: { meaning: "熱容量" },
            T: { meaning: "溫度" },
        },
    },
    "chem.thermo.entropy": {
        name: "熵變",
        description: "可逆過程的熵。",
        conditions: "可逆；T 以克耳文計",
        variables: {
            S: { meaning: "熵" },
            q: { meaning: "熱量" },
            T: { meaning: "溫度" },
        },
    },
    "chem.eq.constant": {
        name: "平衡常數",
        description: "產物與反應物活度之比。",
        conditions: "對平衡時的 aA + bB ⇌ cC + dD",
        variables: {
            K: { meaning: "平衡常數" },
            A: { meaning: "反應物 A" },
            B: { meaning: "反應物 B" },
            C: { meaning: "產物 C" },
            D: { meaning: "產物 D" },
            a: { meaning: "化學計量係數" },
            b: { meaning: "化學計量係數" },
            c: { meaning: "化學計量係數" },
            d: { meaning: "化學計量係數" },
        },
    },
    "chem.eq.kp-kc": {
        name: "Kp 與 Kc",
        description: "將壓力形式與濃度形式的平衡常數聯繫起來。",
        conditions: "理想氣體行為",
        variables: {
            K: { meaning: "平衡常數" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
            n: { meaning: "氣體莫耳數變化" },
        },
    },
    "chem.eq.ph": {
        name: "pH",
        description: "氫離子活度的負對數。",
        conditions: "25 °C 的水溶液",
        variables: {
            H: { meaning: "氫離子濃度" },
        },
    },
    "chem.eq.poh": {
        name: "pOH",
        description: "氫氧根活度的負對數。",
        conditions: "25 °C 的水溶液",
        variables: {
            O: { meaning: "氫氧根濃度" },
            H: { meaning: "OH 中的氫原子" },
        },
    },
    "chem.eq.ka": {
        name: "酸解離常數",
        description: "弱酸的強度。",
        conditions: "稀水溶液",
        variables: {
            K: { meaning: "酸常數" },
            H: { meaning: "氫離子濃度" },
            A: { meaning: "共軛鹼濃度" },
        },
    },
    "chem.eq.kb": {
        name: "鹼解離常數",
        description: "弱鹼的強度。",
        conditions: "稀水溶液",
        variables: {
            K: { meaning: "鹼常數" },
            B: { meaning: "鹼濃度" },
            H: { meaning: "BH⁺ 中的氫" },
            O: { meaning: "氫氧根濃度" },
        },
    },
    "chem.eq.henderson": {
        name: "亨德森-哈塞爾巴爾赫",
        description: "緩衝溶液的 pH。",
        conditions: "弱酸及其共軛鹼",
        variables: {
            H: { meaning: "氫離子活度" },
            K: { meaning: "酸常數" },
            A: { meaning: "共軛鹼濃度" },
        },
    },
    "chem.eq.kw": {
        name: "水的自偶游離",
        description: "水的離子積。",
        conditions: "純水；25 °C 時 K_w = 10⁻¹⁴",
        variables: {
            K: { meaning: "離子積常數" },
            H: { meaning: "氫離子濃度" },
            O: { meaning: "氫氧根濃度" },
        },
    },
    "chem.eq.ksp": {
        name: "溶度積",
        description: "微溶鹽的平衡。",
        conditions: "A_aB_b 的飽和溶液",
        variables: {
            K: { meaning: "溶度積" },
            A: { meaning: "陽離子濃度" },
            B: { meaning: "陰離子濃度" },
            a: { meaning: "化學計量係數" },
            b: { meaning: "化學計量係數" },
        },
    },
    "chem.sol.molality": {
        name: "重量莫耳濃度",
        description: "每公斤溶劑中溶質的莫耳數。",
        conditions: "溶劑質量（公斤）",
        variables: {
            m: { meaning: "重量莫耳濃度" },
            n: { meaning: "物質的量" },
        },
    },
    "chem.sol.raoult": {
        name: "拉烏爾定律",
        description: "溶液的蒸氣壓。",
        conditions: "理想溶液；P° 為純組分的蒸氣壓",
        variables: {
            P: { meaning: "分壓" },
            x: { meaning: "莫耳分率" },
        },
    },
    "chem.sol.osmotic": {
        name: "滲透壓",
        description: "半透膜兩側的壓力。",
        conditions: "稀溶液；T 以克耳文計",
        variables: {
            π: { meaning: "滲透壓" },
            M: { meaning: "體積莫耳濃度" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
        },
    },
    "chem.sol.freezing": {
        name: "凝固點下降",
        description: "凝固點的降低。",
        conditions: "稀理想溶液",
        variables: {
            T: { meaning: "溫度變化" },
            K: { meaning: "凝固點下降常數" },
            m: { meaning: "重量莫耳濃度" },
        },
    },
    "chem.sol.boiling": {
        name: "沸點上升",
        description: "沸點的上升。",
        conditions: "稀理想溶液",
        variables: {
            T: { meaning: "溫度變化" },
            K: { meaning: "沸點上升常數" },
            m: { meaning: "重量莫耳濃度" },
        },
    },
    "chem.sol.ppm": {
        name: "百萬分率",
        description: "按質量計的痕量濃度。",
        conditions: "質量比；稀溶液",
        variables: {
            m: { meaning: "質量" },
        },
    },
    "chem.kin.rate-law": {
        name: "速率方程式",
        description: "由濃度求反應速率。",
        conditions: "基元或經驗級數",
        variables: {
            r: { meaning: "速率" },
            k: { meaning: "速率常數" },
            A: { meaning: "反應物 A 的濃度" },
            B: { meaning: "反應物 B 的濃度" },
            m: { meaning: "對 A 的級數" },
            n: { meaning: "對 B 的級數" },
        },
    },
    "chem.kin.half-first": {
        name: "半衰期（一級）",
        description: "一級反應的半衰期。",
        conditions: "一級動力學",
        variables: {
            t: { meaning: "半衰期" },
            k: { meaning: "速率常數" },
        },
    },
    "chem.kin.half-zero": {
        name: "半衰期（零級）",
        description: "零級反應的半衰期。",
        conditions: "零級動力學",
        variables: {
            t: { meaning: "半衰期" },
            A: { meaning: "初始濃度" },
            k: { meaning: "速率常數" },
        },
    },
    "chem.kin.half-second": {
        name: "半衰期（二級）",
        description: "二級反應的半衰期。",
        conditions: "二級動力學",
        variables: {
            t: { meaning: "半衰期" },
            k: { meaning: "速率常數" },
            A: { meaning: "初始濃度" },
        },
    },
    "chem.kin.arrhenius": {
        name: "阿瑞尼斯方程式",
        description: "速率常數的溫度依賴性。",
        conditions: "T 以克耳文計",
        variables: {
            k: { meaning: "速率常數" },
            A: { meaning: "指前因子" },
            E: { meaning: "活化能" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
        },
    },
    "chem.kin.integrated-first": {
        name: "一級積分速率方程式",
        description: "一級反應的濃度隨時間變化。",
        conditions: "一級動力學",
        variables: {
            A: { meaning: "濃度" },
            k: { meaning: "速率常數" },
            t: { meaning: "時間" },
        },
    },
    "chem.electro.nernst": {
        name: "能斯特方程式",
        description: "非標準條件下的電池電位。",
        conditions: "可逆電化學電池",
        variables: {
            E: { meaning: "電池電位" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
            n: { meaning: "轉移的電子數" },
            F: { meaning: "法拉第常數" },
            Q: { meaning: "反應商" },
        },
    },
    "chem.electro.faraday-mass": {
        name: "法拉第電解定律",
        description: "電荷沉積的質量。",
        conditions: "定量電解",
        variables: {
            m: { meaning: "質量" },
            Q: { meaning: "電荷" },
            M: { meaning: "莫耳質量" },
            n: { meaning: "每個離子的電子數" },
            F: { meaning: "法拉第常數" },
        },
    },
    "chem.stoich.ppb": {
        name: "十億分率",
        description: "以十億分率表示的痕量質量分率。",
        conditions: "稀均勻溶液",
        variables: {
            m: { meaning: "質量" },
        },
    },
    "chem.stoich.mass-concentration": {
        name: "質量濃度",
        description: "單位體積溶液中溶質的質量。",
        conditions: "均勻溶液",
        variables: {
            c: { meaning: "質量濃度" },
            m: { meaning: "質量" },
            V: { meaning: "體積" },
        },
    },
    "chem.stoich.volume-percent": {
        name: "體積百分數",
        description: "體積組成。",
        conditions: "液體或氣體混合物",
        variables: {
            φ: { meaning: "體積分率" },
            V: { meaning: "體積" },
        },
    },
    "chem.stoich.normality": {
        name: "當量濃度",
        description: "單位體積中溶質的當量數。",
        conditions: "當量濃度",
        variables: {
            N: { meaning: "當量濃度" },
            n: { meaning: "當量數" },
            V: { meaning: "體積" },
        },
    },
    "chem.stoich.equivalents": {
        name: "當量數",
        description: "由質量與當量質量求當量數。",
        conditions: "滴定分析",
        variables: {
            n: { meaning: "當量數" },
            m: { meaning: "質量" },
            E: { meaning: "當量質量" },
        },
    },
    "chem.stoich.solute-mass": {
        name: "溶質質量",
        description: "由質量分率求溶質質量。",
        conditions: "均勻溶液",
        variables: {
            m: { meaning: "質量" },
            w: { meaning: "質量分率" },
        },
    },
    "chem.stoich.mixing": {
        name: "混合兩份溶液",
        description: "混合兩份同一溶質的溶液後的濃度。",
        conditions: "溶質之間不反應；體積可加",
        variables: {
            c: { meaning: "濃度" },
            V: { meaning: "體積" },
        },
    },
    "chem.stoich.titration": {
        name: "滴定關係",
        description: "將滴定劑體積與待測物的量聯繫起來。",
        conditions: "等當點處的完全反應",
        variables: {
            n: { meaning: "待測物或滴定劑的物質的量" },
            c: { meaning: "濃度" },
            V: { meaning: "體積" },
        },
    },
    "chem.stoich.molarity-from-percent": {
        name: "由質量百分數求體積莫耳濃度",
        description: "由密度與質量分率求體積莫耳濃度。",
        conditions: "已知溶液密度與組成",
        variables: {
            c: { meaning: "體積莫耳濃度" },
            ρ: { meaning: "密度" },
            w: { meaning: "質量分率" },
            M: { meaning: "莫耳質量" },
        },
    },
    "chem.stoich.mole-fraction-molality": {
        name: "由重量莫耳濃度求莫耳分率",
        description: "已知重量莫耳濃度時的溶質莫耳分率。",
        conditions: "二元溶液",
        variables: {
            x: { meaning: "溶質的莫耳分率" },
            m: { meaning: "重量莫耳濃度" },
            M: { meaning: "溶劑的莫耳質量" },
        },
    },
    "chem.stoich.molality-from-fraction": {
        name: "由莫耳分率求重量莫耳濃度",
        description: "由溶質莫耳分率求重量莫耳濃度。",
        conditions: "二元溶液",
        variables: {
            m: { meaning: "重量莫耳濃度" },
            x: { meaning: "莫耳分率" },
            M: { meaning: "溶劑的莫耳質量" },
        },
    },
    "chem.stoich.molarity-from-molality": {
        name: "由重量莫耳濃度求體積莫耳濃度",
        description: "利用溶液密度將重量莫耳濃度換算為體積莫耳濃度。",
        conditions: "已知溶液密度",
        variables: {
            c: { meaning: "體積莫耳濃度" },
            ρ: { meaning: "溶液密度" },
            m: { meaning: "重量莫耳濃度" },
            M: { meaning: "溶質的莫耳質量" },
        },
    },
    "chem.stoich.henry": {
        name: "亨利定律",
        description: "氣體溶解度與其莫耳分率成正比。",
        conditions: "稀溶液；低壓",
        variables: {
            p: { meaning: "溶質的分壓" },
            K: { meaning: "亨利常數" },
            x: { meaning: "液相中的莫耳分率" },
        },
    },
    "chem.stoich.partial-volume": {
        name: "阿馬加定律",
        description: "氣體混合物中某組分的分體積。",
        conditions: "理想氣體混合物",
        variables: {
            V: { meaning: "分體積" },
            x: { meaning: "莫耳分率" },
            i: { meaning: "分量索引" },
        },
    },
    "chem.stoich.gas-density-molar": {
        name: "由莫耳質量求氣體密度",
        description: "由莫耳質量與莫耳體積求密度。",
        conditions: "已知莫耳體積的任意氣體",
        variables: {
            ρ: { meaning: "密度" },
            M: { meaning: "莫耳質量" },
            V: { meaning: "莫耳體積" },
        },
    },
    "chem.stoich.gas-density-ideal": {
        name: "理想氣體密度",
        description: "由壓力與溫度求理想氣體的密度。",
        conditions: "理想氣體行為",
        variables: {
            ρ: { meaning: "密度" },
            P: { meaning: "壓力" },
            M: { meaning: "莫耳質量" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
        },
    },
    "chem.stoich.solvent-mass": {
        name: "溶劑質量",
        description: "由差減法求溶劑質量。",
        conditions: "二元溶液",
        variables: {
            m: { meaning: "質量" },
        },
    },
    "chem.stoich.solution-density": {
        name: "溶液的密度",
        description: "單位體積溶液的質量。",
        conditions: "均勻溶液",
        variables: {
            ρ: { meaning: "密度" },
            m: { meaning: "溶液質量" },
            V: { meaning: "溶液體積" },
        },
    },
    "chem.stoich.osmolarity": {
        name: "滲透濃度",
        description: "滲透活性粒子濃度。",
        conditions: "稀溶液；假定完全解離",
        variables: {
            "c_{osm}": { meaning: "滲透濃度" },
            i: { meaning: "凡特荷夫因子" },
            c: { meaning: "體積莫耳濃度" },
        },
    },
    "chem.gas.vdw-second-virial": {
        name: "第二維里係數（凡得瓦）",
        description: "由凡得瓦參數得到的低壓修正。",
        conditions: "凡得瓦氣體",
        variables: {
            B: { meaning: "第二維里係數" },
            b: { meaning: "莫耳排除體積" },
            a: { meaning: "吸引參數" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
        },
    },
    "chem.gas.critical-constants": {
        name: "臨界常數關係",
        description: "將三個臨界常數聯繫起來。",
        conditions: "在臨界點",
        variables: {
            P: { meaning: "臨界壓力" },
            V: { meaning: "臨界莫耳體積" },
            Z: { meaning: "臨界壓縮因子" },
            R: { meaning: "氣體常數" },
            T: { meaning: "臨界溫度" },
        },
    },
    "chem.gas.critical-pressure": {
        name: "臨界壓力（凡得瓦）",
        description: "由凡得瓦參數求臨界壓力。",
        conditions: "凡得瓦氣體",
        variables: {
            P: { meaning: "臨界壓力" },
            a: { meaning: "吸引參數" },
            b: { meaning: "莫耳排除體積" },
        },
    },
    "chem.gas.critical-volume": {
        name: "臨界莫耳體積（凡得瓦）",
        description: "由排除體積求臨界莫耳體積。",
        conditions: "凡得瓦氣體",
        variables: {
            V: { meaning: "臨界莫耳體積" },
            b: { meaning: "莫耳排除體積" },
        },
    },
    "chem.gas.critical-temperature": {
        name: "臨界溫度（凡得瓦）",
        description: "由凡得瓦參數求臨界溫度。",
        conditions: "凡得瓦氣體",
        variables: {
            T: { meaning: "臨界溫度" },
            a: { meaning: "吸引參數" },
            R: { meaning: "氣體常數" },
            b: { meaning: "莫耳排除體積" },
        },
    },
    "chem.gas.critical-z": {
        name: "臨界壓縮因子（凡得瓦）",
        description: "凡得瓦氣體的普適臨界壓縮因子。",
        conditions: "凡得瓦氣體",
        variables: {
            Z: { meaning: "臨界壓縮因子" },
        },
    },
    "chem.gas.reduced-equation": {
        name: "對比狀態方程式",
        description: "以對比變數表示的凡得瓦方程式。",
        conditions: "對應狀態；r 表示除以臨界值",
        variables: {
            P: { meaning: "對比壓力" },
            V: { meaning: "對比體積" },
            T: { meaning: "對比溫度" },
        },
    },
    "chem.gas.virial": {
        name: "維里狀態方程式",
        description: "壓縮因子按莫耳體積的冪展開。",
        conditions: "中等壓力；在第三維里係數處截斷",
        variables: {
            Z: { meaning: "壓縮因子" },
            B: { meaning: "第二維里係數" },
            C: { meaning: "第三維里係數" },
            V: { meaning: "莫耳體積" },
        },
    },
    "chem.gas.thermal-wavelength": {
        name: "熱德布羅意波長",
        description: "溫度 T 下分子的量子長度尺度。",
        conditions: "非相對論理想氣體",
        variables: {
            λ: { meaning: "熱波長" },
            h: { meaning: "普朗克常數" },
            m: { meaning: "分子質量" },
            k: { meaning: "波茲曼常數" },
            T: { meaning: "溫度" },
        },
    },
    "chem.gas.most-probable-speed": {
        name: "最概然速率",
        description: "速率分布的峰值。",
        conditions: "馬克士威-波茲曼分布",
        variables: {
            v: { meaning: "最概然速率" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
            M: { meaning: "莫耳質量" },
        },
    },
    "chem.gas.maxwell-boltzmann": {
        name: "馬克士威-波茲曼分布",
        description: "分子速率的機率密度。",
        conditions: "熱平衡中的理想氣體",
        variables: {
            f: { meaning: "機率密度" },
            v: { meaning: "速率" },
            M: { meaning: "莫耳質量" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
        },
    },
    "chem.gas.mean-free-path": {
        name: "平均自由徑",
        description: "分子碰撞之間的平均距離。",
        conditions: "硬球氣體",
        variables: {
            λ: { meaning: "平均自由徑" },
            k: { meaning: "波茲曼常數" },
            T: { meaning: "溫度" },
            d: { meaning: "碰撞直徑" },
            P: { meaning: "壓力" },
        },
    },
    "chem.gas.knudsen-effusion": {
        name: "克努森瀉流速率",
        description: "粒子通過小孔的瀉流速率。",
        conditions: "孔口遠小於平均自由徑",
        variables: {
            N: { meaning: "瀉流粒子數" },
            t: { meaning: "時間" },
            P: { meaning: "壓力" },
            A: { meaning: "孔口面積" },
            m: { meaning: "分子質量" },
            k: { meaning: "波茲曼常數" },
            T: { meaning: "溫度" },
        },
    },
    "chem.gas.barometric": {
        name: "氣壓公式",
        description: "壓力隨高度的變化。",
        conditions: "等溫大氣；理想氣體",
        variables: {
            P: { meaning: "高度 h 處的壓力" },
            P_0: { meaning: "海平面壓力" },
            M: { meaning: "空氣的莫耳質量" },
            g: { meaning: "重力加速度" },
            h: { meaning: "高度" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
        },
    },
    "chem.gas.adiabatic-process": {
        name: "絕熱過程",
        description: "理想氣體的可逆絕熱膨脹。",
        conditions: "可逆；無熱交換",
        variables: {
            P: { meaning: "壓力" },
            V: { meaning: "體積" },
            γ: { meaning: "熱容量比" },
        },
    },
    "chem.thermo.entropy-isobaric": {
        name: "定壓下的熵變",
        description: "定壓加熱時的熵變。",
        conditions: "C_p 恆定；無相變",
        variables: {
            S: { meaning: "熵" },
            n: { meaning: "物質的量" },
            C: { meaning: "定壓莫耳熱容量" },
            T: { meaning: "溫度" },
        },
    },
    "chem.gas.adiabatic-work": {
        name: "絕熱功",
        description: "可逆絕熱過程中所作的功。",
        conditions: "理想氣體；可逆絕熱路徑",
        variables: {
            W: { meaning: "功" },
            n: { meaning: "物質的量" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
            γ: { meaning: "熱容量比" },
        },
    },
    "chem.gas.mixture-molar-mass": {
        name: "混合物的莫耳質量",
        description: "依莫耳分率加權的各組分莫耳質量平均值。",
        conditions: "氣體混合物",
        variables: {
            M: { meaning: "莫耳質量" },
            x: { meaning: "莫耳分率" },
            i: { meaning: "分量索引" },
        },
    },
    "chem.gas.partial-pressure": {
        name: "分壓",
        description: "由莫耳分率求組分分壓。",
        conditions: "理想氣體混合物",
        variables: {
            P: { meaning: "分壓" },
            x: { meaning: "莫耳分率" },
            i: { meaning: "分量索引" },
        },
    },
    "chem.gas.mean-kinetic-energy": {
        name: "平均平動動能",
        description: "每個分子的平均動能。",
        conditions: "理想氣體；三個平動自由度",
        variables: {
            E: { meaning: "平均動能" },
            k: { meaning: "波茲曼常數" },
            T: { meaning: "溫度" },
        },
    },
    "chem.gas.wet-gas": {
        name: "排水集氣法收集的氣體壓力",
        description: "對測得壓力作水蒸氣校正。",
        conditions: "被水蒸氣飽和的氣體",
        variables: {
            P: { meaning: "壓力" },
        },
    },
    "chem.thermo.first-law": {
        name: "熱力學第一定律（化學形式）",
        description: "由熱量與功求內能變化。",
        conditions: "封閉系統；以對系統作功為正的符號約定",
        variables: {
            U: { meaning: "內能" },
            q: { meaning: "熱量" },
            w: { meaning: "功" },
        },
    },
    "chem.thermo.enthalpy-change": {
        name: "隨氣體莫耳數變化的焓變",
        description: "將反應焓與內能聯繫起來。",
        conditions: "定溫定壓",
        variables: {
            H: { meaning: "焓" },
            U: { meaning: "內能" },
            n: { meaning: "氣體莫耳數變化" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
        },
    },
    "chem.thermo.pv-work": {
        name: "壓力-體積功",
        description: "在定外壓下膨脹所作的功。",
        conditions: "定外壓下的不可逆過程",
        variables: {
            w: { meaning: "功" },
            P: { meaning: "外壓" },
            V: { meaning: "體積" },
        },
    },
    "chem.thermo.reversible-work": {
        name: "可逆功",
        description: "可逆體積變化所作的功。",
        conditions: "可逆路徑",
        variables: {
            w: { meaning: "功" },
            P: { meaning: "壓力" },
            V: { meaning: "體積" },
        },
    },
    "chem.thermo.kirchhoff": {
        name: "克希何夫定律",
        description: "反應焓的溫度依賴性。",
        conditions: "T₁ 與 T₂ 之間無相變",
        variables: {
            H: { meaning: "焓" },
            T: { meaning: "溫度" },
            C: { meaning: "熱容量變化" },
        },
    },
    "chem.thermo.phase-entropy": {
        name: "相變熵",
        description: "可逆轉變時的熵變。",
        conditions: "平衡相變",
        variables: {
            S: { meaning: "熵" },
            H: { meaning: "焓" },
            T: { meaning: "轉變溫度" },
        },
    },
    "chem.thermo.entropy-gas": {
        name: "理想氣體膨脹的熵變",
        description: "等溫膨脹的熵變。",
        conditions: "理想氣體；等溫",
        variables: {
            S: { meaning: "熵" },
            n: { meaning: "物質的量" },
            R: { meaning: "氣體常數" },
            V: { meaning: "體積" },
        },
    },
    "chem.thermo.entropy-mixing": {
        name: "混合熵",
        description: "混合理想組分時獲得的熵。",
        conditions: "理想混合物",
        variables: {
            S: { meaning: "熵" },
            n: { meaning: "總物質的量" },
            R: { meaning: "氣體常數" },
            x: { meaning: "莫耳分率" },
            i: { meaning: "分量索引" },
        },
    },
    "chem.thermo.chemical-potential": {
        name: "化學勢",
        description: "組分 i 的偏莫耳吉布斯自由能。",
        conditions: "T、P 及其他組分物質的量恆定",
        variables: {
            μ: { meaning: "化學勢" },
            G: { meaning: "吉布斯自由能" },
            n: { meaning: "物質的量" },
            T: { meaning: "溫度" },
            P: { meaning: "壓力" },
        },
    },
    "chem.thermo.gibbs-helmholtz": {
        name: "吉布斯-亥姆霍茲方程式",
        description: "吉布斯自由能的溫度依賴性。",
        conditions: "定壓",
        variables: {
            G: { meaning: "吉布斯自由能" },
            T: { meaning: "溫度" },
            H: { meaning: "焓" },
            P: { meaning: "壓力" },
        },
    },
    "chem.thermo.maxwell-relation": {
        name: "馬克士威關係式",
        description: "由亥姆霍茲自由能得到的交叉導數恆等式。",
        conditions: "封閉的簡單可壓縮系統",
        variables: {
            S: { meaning: "熵" },
            V: { meaning: "體積" },
            T: { meaning: "溫度" },
            P: { meaning: "壓力" },
        },
    },
    "chem.thermo.clausius-clapeyron": {
        name: "克勞修斯-克拉珀龍方程式",
        description: "蒸氣壓隨溫度的變化。",
        conditions: "汽化焓恆定；理想蒸氣",
        variables: {
            P: { meaning: "蒸氣壓" },
            H: { meaning: "汽化焓" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
        },
    },
    "chem.thermo.vant-hoff": {
        name: "凡特荷夫方程式",
        description: "平衡常數的溫度依賴性。",
        conditions: "假定標準態焓恆定",
        variables: {
            K: { meaning: "平衡常數" },
            T: { meaning: "溫度" },
            H: { meaning: "標準反應焓" },
            R: { meaning: "氣體常數" },
        },
    },
    "chem.thermo.gibbs-nonstandard": {
        name: "任意組成下的吉布斯自由能",
        description: "非標準條件下的反應吉布斯自由能。",
        conditions: "定溫定壓",
        variables: {
            G: { meaning: "反應吉布斯自由能" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
            Q: { meaning: "反應商" },
        },
    },
    "chem.thermo.entropy-reaction": {
        name: "標準反應熵",
        description: "由標準莫耳熵求熵變。",
        conditions: "標準條件；表列熵值",
        variables: {
            S: { meaning: "標準莫耳熵" },
        },
    },
    "chem.thermo.mayer": {
        name: "邁耶關係式",
        description: "理想氣體莫耳熱容量之差。",
        conditions: "理想氣體",
        variables: {
            C: { meaning: "熱容量" },
            n: { meaning: "物質的量" },
            R: { meaning: "氣體常數" },
        },
    },
    "chem.thermo.internal-energy-ideal": {
        name: "理想氣體的內能變化",
        description: "由溫度變化求內能。",
        conditions: "理想氣體；C_v 恆定",
        variables: {
            U: { meaning: "內能" },
            n: { meaning: "物質的量" },
            C: { meaning: "定容莫耳熱容量" },
            T: { meaning: "溫度" },
        },
    },
    "chem.thermo.enthalpy-ideal": {
        name: "理想氣體的焓變",
        description: "由溫度變化求焓。",
        conditions: "理想氣體；C_p 恆定",
        variables: {
            H: { meaning: "焓" },
            n: { meaning: "物質的量" },
            C: { meaning: "定壓莫耳熱容量" },
            T: { meaning: "溫度" },
        },
    },
    "chem.thermo.adiabatic-tv": {
        name: "絕熱溫度-體積關係",
        description: "可逆絕熱過程中的溫度變化。",
        conditions: "理想氣體；可逆絕熱",
        variables: {
            T: { meaning: "溫度" },
            V: { meaning: "體積" },
            γ: { meaning: "熱容量比" },
        },
    },
    "chem.thermo.universe-entropy": {
        name: "宇宙熵",
        description: "以總熵變表示的熱力學第二定律。",
        conditions: "自發過程的總熵為正",
        variables: {
            S: { meaning: "熵" },
        },
    },
    "chem.thermo.fuel-cell-efficiency": {
        name: "燃料電池效率",
        description: "單位燃燒熱所能得到的最大電功。",
        conditions: "可逆電化學轉化",
        variables: {
            η: { meaning: "效率" },
            G: { meaning: "反應吉布斯自由能" },
            H: { meaning: "反應焓" },
        },
    },
    "chem.thermo.cop": {
        name: "性能係數",
        description: "冰箱單位功所提供的冷卻量。",
        conditions: "可逆冰箱或熱泵",
        variables: {
            Q: { meaning: "從冷源取出的熱量" },
            W: { meaning: "輸入功" },
        },
    },
    "chem.thermo.born-haber": {
        name: "波恩-哈伯循環",
        description: "分解為離子步驟的生成焓。",
        conditions: "離子固體的形成；各項均以每莫耳化學式單位計",
        variables: {
            H: { meaning: "焓" },
            I: { meaning: "游離能" },
            D: { meaning: "鍵解離能" },
            E: { meaning: "電子親和能" },
            U: { meaning: "晶格能" },
        },
    },
    "chem.thermo.lattice-born-lande": {
        name: "波恩-朗德方程式",
        description: "離子晶體的晶格能。",
        conditions: "靜電模型；排斥指數 n",
        variables: {
            U: { meaning: "晶格能" },
            N: { meaning: "亞佛加厥常數" },
            M: { meaning: "馬德隆常數" },
            z: { meaning: "電荷數" },
            e: { meaning: "基本電荷" },
            ε: { meaning: "真空介電常數" },
            r: { meaning: "離子間距" },
            n: { meaning: "波恩指數" },
        },
    },
    "chem.thermo.dulong-petit": {
        name: "杜隆-珀蒂定律",
        description: "固體的高溫莫耳熱容量。",
        conditions: "古典極限；高溫",
        variables: {
            C: { meaning: "定容莫耳熱容量" },
            R: { meaning: "氣體常數" },
        },
    },
    "chem.thermo.debye-heat-capacity": {
        name: "德拜熱容量",
        description: "固體的低溫熱容量。",
        conditions: "T 遠低於德拜溫度",
        variables: {
            C: { meaning: "熱容量" },
            n: { meaning: "物質的量" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
            Θ: { meaning: "德拜溫度" },
        },
    },
    "chem.kin.integrated-zero": {
        name: "零級積分速率方程式",
        description: "零級反應的濃度隨時間變化。",
        conditions: "零級動力學",
        variables: {
            A: { meaning: "濃度" },
            k: { meaning: "速率常數" },
            t: { meaning: "時間" },
        },
    },
    "chem.kin.integrated-second": {
        name: "二級積分速率方程式",
        description: "二級反應的濃度隨時間變化。",
        conditions: "對單一反應物的二級",
        variables: {
            A: { meaning: "濃度" },
            k: { meaning: "速率常數" },
            t: { meaning: "時間" },
        },
    },
    "chem.kin.arrhenius-two-point": {
        name: "阿瑞尼斯方程式（兩點式）",
        description: "兩個溫度下的速率常數。",
        conditions: "活化能恆定",
        variables: {
            k: { meaning: "速率常數" },
            E: { meaning: "活化能" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
        },
    },
    "chem.kin.rate-stoichiometric": {
        name: "由濃度求反應速率",
        description: "由某反應物的消耗定義的速率。",
        conditions: "封閉反應體積",
        variables: {
            r: { meaning: "反應速率" },
            a: { meaning: "化學計量係數" },
            A: { meaning: "反應物濃度" },
            t: { meaning: "時間" },
        },
    },
    "chem.kin.steady-state": {
        name: "穩態中間體",
        description: "活性中間體的濃度。",
        conditions: "對 I 的穩態近似",
        variables: {
            I: { meaning: "中間體濃度" },
            k: { meaning: "速率常數" },
            S: { meaning: "底物濃度" },
        },
    },
    "chem.kin.michaelis-menten": {
        name: "米氏方程式",
        description: "酵素反應速率。",
        conditions: "單一底物；快速平衡",
        variables: {
            v: { meaning: "反應速率" },
            V: { meaning: "最大速率" },
            S: { meaning: "底物濃度" },
            K: { meaning: "米氏常數" },
        },
    },
    "chem.kin.lineweaver-burk": {
        name: "賴恩威弗-伯克圖",
        description: "米氏方程式的倒數形式。",
        conditions: "單一底物的酵素動力學",
        variables: {
            v: { meaning: "反應速率" },
            K: { meaning: "米氏常數" },
            V: { meaning: "最大速率" },
            S: { meaning: "底物濃度" },
        },
    },
    "chem.kin.relaxation-time": {
        name: "弛豫時間",
        description: "快速平衡的弛豫。",
        conditions: "對平衡的小微擾",
        variables: {
            τ: { meaning: "弛豫時間" },
            k: { meaning: "正向或逆向速率常數" },
        },
    },
    "chem.kin.eyring": {
        name: "艾林方程式",
        description: "過渡態理論的速率常數。",
        conditions: "過渡態理論；透射係數為 1",
        variables: {
            k: { meaning: "速率常數" },
            T: { meaning: "溫度" },
            h: { meaning: "普朗克常數" },
            G: { meaning: "活化吉布斯自由能" },
            R: { meaning: "氣體常數" },
        },
    },
    "chem.kin.eyring-hs": {
        name: "艾林活化參數",
        description: "由活化焓與活化熵求速率常數。",
        conditions: "過渡態理論",
        variables: {
            k: { meaning: "速率常數" },
            T: { meaning: "溫度" },
            h: { meaning: "普朗克常數" },
            S: { meaning: "活化熵" },
            R: { meaning: "氣體常數" },
            H: { meaning: "活化焓" },
        },
    },
    "chem.kin.smoluchowski": {
        name: "擴散控制的速率常數",
        description: "由擴散決定的上限。",
        conditions: "快速反應；球形反應物",
        variables: {
            k: { meaning: "擴散控制的速率常數" },
            R: { meaning: "反應距離" },
            D: { meaning: "擴散係數" },
            N: { meaning: "亞佛加厥常數" },
        },
    },
    "chem.kin.stokes-einstein": {
        name: "斯托克斯-愛因斯坦關係",
        description: "球形粒子的擴散係數。",
        conditions: "稀懸浮液；無滑移邊界",
        variables: {
            D: { meaning: "擴散係數" },
            T: { meaning: "溫度" },
            η: { meaning: "動力黏度" },
            r: { meaning: "粒子半徑" },
        },
    },
    "chem.kin.conversion": {
        name: "轉化分率",
        description: "已消耗反應物的比例。",
        conditions: "單一反應物",
        variables: {
            X: { meaning: "轉化率" },
            A: { meaning: "濃度" },
        },
    },
    "chem.kin.mean-lifetime": {
        name: "平均壽命（一級）",
        description: "衰變粒子的平均壽命。",
        conditions: "一級衰變",
        variables: {
            τ: { meaning: "平均壽命" },
            k: { meaning: "速率常數" },
        },
    },
    "chem.kin.equilibrium-rate": {
        name: "由速率常數求平衡",
        description: "由正、逆反應速率求平衡常數。",
        conditions: "基元對峙反應",
        variables: {
            K: { meaning: "平衡常數" },
            k: { meaning: "正向或逆向速率常數" },
        },
    },
    "chem.kin.appearance": {
        name: "產物的生成速率",
        description: "由產物濃度變化求生成速率。",
        conditions: "封閉反應體積",
        variables: {
            r: { meaning: "生成速率" },
            b: { meaning: "化學計量係數" },
            B: { meaning: "產物濃度" },
            t: { meaning: "時間" },
        },
    },
    "chem.eq.conjugate": {
        name: "共軛酸鹼關係",
        description: "酸的常數與其共軛鹼的常數相互關聯。",
        conditions: "水溶液；共軛對",
        variables: {
            K: { meaning: "平衡常數" },
        },
    },
    "chem.eq.pka": {
        name: "pKa",
        description: "酸常數的負對數。",
        conditions: "稀水溶液",
        variables: {
            K: { meaning: "酸常數" },
        },
    },
    "chem.eq.ph-poh": {
        name: "pH 與 pOH",
        description: "pH 與 pOH 之和等於 pKw。",
        conditions: "任意溫度下的水溶液",
        variables: {
            pH: { meaning: "pH 值" },
            pOH: { meaning: "pOH 值" },
            K: { meaning: "水的離子積" },
        },
    },
    "chem.eq.weak-acid-ph": {
        name: "弱酸的 pH",
        description: "一元弱酸的近似 pH。",
        conditions: "Ka 遠小於 c；忽略水的自偶游離",
        variables: {
            pH: { meaning: "pH 值" },
            K: { meaning: "酸常數" },
            c: { meaning: "分析濃度" },
        },
    },
    "chem.eq.weak-base-poh": {
        name: "弱鹼的 pOH",
        description: "弱鹼的近似 pOH。",
        conditions: "Kb 遠小於 c",
        variables: {
            pOH: { meaning: "pOH 值" },
            K: { meaning: "鹼常數" },
            c: { meaning: "分析濃度" },
        },
    },
    "chem.eq.ostwald-dilution": {
        name: "奧斯特瓦爾德稀釋定律",
        description: "由解離度求酸常數。",
        conditions: "弱電解質",
        variables: {
            K: { meaning: "酸常數" },
            α: { meaning: "解離度" },
            c: { meaning: "分析濃度" },
        },
    },
    "chem.eq.degree-dissociation": {
        name: "解離度",
        description: "弱酸的解離分率。",
        conditions: "弱酸；α 很小",
        variables: {
            α: { meaning: "解離度" },
            K: { meaning: "酸常數" },
            c: { meaning: "分析濃度" },
        },
    },
    "chem.eq.percent-ionization": {
        name: "游離百分數",
        description: "游離分率（百分比）。",
        conditions: "一元酸",
        variables: {
            α: { meaning: "游離百分數" },
            H: { meaning: "氫離子濃度" },
            c: { meaning: "初始濃度" },
        },
    },
    "chem.eq.amphiprotic": {
        name: "兩性物質的 pH",
        description: "兩性鹽的 pHi。",
        conditions: "濃度遠大於 Ka",
        variables: {
            pH: { meaning: "pH 值" },
            K: { meaning: "逐級酸常數" },
        },
    },
    "chem.eq.salt-weak-acid": {
        name: "弱酸鹽的 pH",
        description: "共軛鹼的水解。",
        conditions: "25 °C 的水溶液",
        variables: {
            pH: { meaning: "pH 值" },
            K: { meaning: "共軛酸的酸常數" },
            c: { meaning: "鹽濃度" },
        },
    },
    "chem.eq.hydrolysis": {
        name: "水解度",
        description: "鹽的水解分率。",
        conditions: "弱酸強鹼鹽",
        variables: {
            h: { meaning: "水解度" },
            K: { meaning: "平衡常數" },
            c: { meaning: "鹽濃度" },
        },
    },
    "chem.eq.molar-solubility": {
        name: "AB2 型鹽的莫耳溶解度",
        description: "由溶度積求溶解度。",
        conditions: "AB₂ 的飽和溶液",
        variables: {
            s: { meaning: "莫耳溶解度" },
            K: { meaning: "溶度積" },
        },
    },
    "chem.eq.ionic-strength": {
        name: "離子強度",
        description: "溶液中電場的量度。",
        conditions: "電解質溶液",
        variables: {
            I: { meaning: "離子強度" },
            c: { meaning: "濃度" },
            z: { meaning: "電荷數" },
            i: { meaning: "離子索引" },
        },
    },
    "chem.eq.debye-huckel": {
        name: "德拜-休克耳極限定律",
        description: "低濃度下的平均活度係數。",
        conditions: "極稀電解質；25 °C",
        variables: {
            γ: { meaning: "平均活度係數" },
            A: { meaning: "德拜-休克耳常數" },
            z: { meaning: "電荷數" },
            I: { meaning: "離子強度" },
        },
    },
    "chem.eq.activity": {
        name: "活度",
        description: "某物種的有效濃度。",
        conditions: "真實溶液",
        variables: {
            a: { meaning: "活度" },
            γ: { meaning: "活度係數" },
            c: { meaning: "濃度" },
        },
    },
    "chem.eq.mean-activity": {
        name: "平均離子活度",
        description: "電解質的平均活度。",
        conditions: "強電解質",
        variables: {
            a: { meaning: "平均活度" },
            γ: { meaning: "平均活度係數" },
            m: { meaning: "平均重量莫耳濃度" },
        },
    },
    "chem.eq.kp-expression": {
        name: "由分壓求 Kp",
        description: "壓力形式的平衡常數。",
        conditions: "對平衡時的 aA + bB ⇌ cC + dD",
        variables: {
            K: { meaning: "平衡常數" },
            P: { meaning: "分壓" },
            A: { meaning: "反應物 A" },
            B: { meaning: "反應物 B" },
            C: { meaning: "產物 C" },
            D: { meaning: "產物 D" },
            a: { meaning: "化學計量係數" },
            b: { meaning: "化學計量係數" },
            c: { meaning: "化學計量係數" },
            d: { meaning: "化學計量係數" },
        },
    },
    "chem.eq.buffer-capacity": {
        name: "緩衝容量",
        description: "緩衝溶液對 pH 變化的抵抗能力。",
        conditions: "緩衝區域",
        variables: {
            β: { meaning: "緩衝容量" },
            n: { meaning: "加入的強酸或強鹼的量" },
            pH: { meaning: "pH 值" },
        },
    },
    "chem.electro.cell-potential": {
        name: "標準電池電位",
        description: "由標準電極電位求電池電動勢。",
        conditions: "標準條件；伽凡尼電池",
        variables: {
            E: { meaning: "標準電極電位" },
        },
    },
    "chem.electro.emf-k": {
        name: "標準電動勢與平衡常數",
        description: "將電池電位與平衡常數聯繫起來。",
        conditions: "平衡時的可逆電池",
        variables: {
            E: { meaning: "標準電池電位" },
            R: { meaning: "氣體常數" },
            T: { meaning: "溫度" },
            n: { meaning: "轉移的電子數" },
            F: { meaning: "法拉第常數" },
            K: { meaning: "平衡常數" },
        },
    },
    "chem.electro.nernst-25": {
        name: "25 °C 時的能斯特方程式",
        description: "能斯特方程式的實用形式。",
        conditions: "25 °C；可逆電池",
        variables: {
            E: { meaning: "電池電位" },
            n: { meaning: "轉移的電子數" },
            Q: { meaning: "反應商" },
        },
    },
    "chem.electro.charge-current": {
        name: "由電流求電荷",
        description: "定電流下輸送的電荷。",
        conditions: "定電流",
        variables: {
            Q: { meaning: "電荷" },
            I: { meaning: "電流" },
            t: { meaning: "時間" },
        },
    },
    "chem.electro.charge-moles": {
        name: "電荷與電子",
        description: "每莫耳電子所攜帶的電荷。",
        conditions: "定量電解",
        variables: {
            Q: { meaning: "電荷" },
            n: { meaning: "電子的物質的量" },
            F: { meaning: "法拉第常數" },
        },
    },
    "chem.electro.electrolysis-time": {
        name: "電解時間",
        description: "定電流下通過給定電荷所需的時間。",
        conditions: "定電流；電流效率 100 %",
        variables: {
            t: { meaning: "時間" },
            n: { meaning: "電子的物質的量" },
            F: { meaning: "法拉第常數" },
            I: { meaning: "電流" },
        },
    },
    "chem.electro.electric-work": {
        name: "電功",
        description: "電化學電池所作的功。",
        conditions: "可逆電池",
        variables: {
            W: { meaning: "電功" },
            n: { meaning: "轉移的電子數" },
            F: { meaning: "法拉第常數" },
            E: { meaning: "電池電位" },
        },
    },
    "chem.electro.ionic-conductivity": {
        name: "由離子遷移率求導電率",
        description: "所有離子的貢獻之和。",
        conditions: "稀電解質；完全解離",
        variables: {
            κ: { meaning: "導電率" },
            z: { meaning: "電荷數" },
            u: { meaning: "離子遷移率" },
            F: { meaning: "法拉第常數" },
            c: { meaning: "濃度" },
            i: { meaning: "離子索引" },
        },
    },
    "chem.electro.conductivity": {
        name: "導電率",
        description: "依電導池幾何歸一化的電導。",
        conditions: "均勻電場；完全解離的電解質",
        variables: {
            κ: { meaning: "導電率" },
            G: { meaning: "電導" },
            l: { meaning: "電極間距" },
            A: { meaning: "電極面積" },
        },
    },
    "chem.electro.molar-conductivity": {
        name: "莫耳導電率",
        description: "單位濃度的導電率。",
        conditions: "電解質溶液",
        variables: {
            Λ: { meaning: "莫耳導電率" },
            κ: { meaning: "導電率" },
            c: { meaning: "濃度" },
        },
    },
    "chem.electro.degree-dissociation-conductivity": {
        name: "由導電率求解離度",
        description: "弱電解質的解離分率。",
        conditions: "弱電解質；已知極限導電率",
        variables: {
            α: { meaning: "解離度" },
            Λ: { meaning: "莫耳導電率" },
        },
    },
    "chem.electro.kohlrausch": {
        name: "科爾勞施定律",
        description: "由離子值求極限莫耳導電率。",
        conditions: "無限稀釋",
        variables: {
            Λ: { meaning: "極限莫耳導電率" },
            ν: { meaning: "每個化學式單位中的離子數" },
            λ: { meaning: "極限離子導電率" },
        },
    },
    "chem.electro.transport-number": {
        name: "遷移數",
        description: "陽離子所載電流的比例。",
        conditions: "二元電解質",
        variables: {
            t: { meaning: "遷移數" },
            λ: { meaning: "離子導電率" },
        },
    },
    "chem.electro.ionic-mobility": {
        name: "離子遷移率",
        description: "單位電場強度下的漂移速度。",
        conditions: "線性區間；稀溶液",
        variables: {
            u: { meaning: "離子遷移率" },
            v: { meaning: "漂移速度" },
            E: { meaning: "電場強度" },
        },
    },
    "chem.electro.power": {
        name: "電功率",
        description: "電池輸出的功率。",
        conditions: "電流與電位恆定",
        variables: {
            P: { meaning: "功率" },
            I: { meaning: "電流" },
            E: { meaning: "電池電位" },
        },
    },
    "chem.electro.equivalent": {
        name: "電化學當量",
        description: "單位電荷沉積的質量。",
        conditions: "定量電解",
        variables: {
            k: { meaning: "電化學當量" },
            M: { meaning: "莫耳質量" },
            n: { meaning: "每個離子的電子數" },
            F: { meaning: "法拉第常數" },
        },
    },
    "chem.electro.faraday-efficiency": {
        name: "法拉第效率",
        description: "用於生成目標產物的電荷比例。",
        conditions: "可能有競爭性電極反應",
        variables: {
            η: { meaning: "法拉第效率" },
            m: { meaning: "質量" },
        },
    },
    "chem.quant.planck-einstein": {
        name: "普朗克-愛因斯坦關係式",
        description: "由頻率求光子能量。",
        conditions: "單一光子",
        variables: {
            E: { meaning: "能量" },
            h: { meaning: "普朗克常數" },
            ν: { meaning: "頻率" },
        },
    },
    "chem.spec.molar-refraction": {
        name: "莫耳折射",
        description: "洛倫茲-洛倫茨莫耳折射。",
        conditions: "各向同性介質；鈉 D 線",
        variables: {
            R: { meaning: "莫耳折射" },
            n: { meaning: "折射率" },
            M: { meaning: "莫耳質量" },
            ρ: { meaning: "密度" },
        },
    },
    "chem.quant.hellmann-feynman": {
        name: "赫爾曼-費曼定理",
        description: "能量對參數的導數。",
        conditions: "精確歸一化本徵函數",
        variables: {
            E: { meaning: "能量" },
            λ: { meaning: "微擾參數" },
            ψ: { meaning: "波函數" },
            H: { meaning: "哈密頓算符" },
        },
    },
    "chem.quant.heisenberg": {
        name: "海森堡不確定性原理",
        description: "位置-動量彌散的下界。",
        conditions: "任意量子態",
        variables: {
            x: { meaning: "位置" },
            p: { meaning: "動量" },
        },
    },
    "chem.quant.hydrogen-degeneracy": {
        name: "氫原子能階的簡併度",
        description: "第 n 層（含自旋）的軌域數。",
        conditions: "類氫原子；無外場",
        variables: {
            g: { meaning: "簡併度" },
            n: { meaning: "主量子數" },
        },
    },
    "chem.quant.harmonic-oscillator": {
        name: "諧振子",
        description: "振動能階。",
        conditions: "拋物線位能",
        variables: {
            E: { meaning: "能量" },
            n: { meaning: "振動量子數" },
            ω: { meaning: "角頻率" },
        },
    },
    "chem.quant.rydberg": {
        name: "里德伯公式",
        description: "氫原子的發射波長。",
        conditions: "類氫原子；n₂ > n₁",
        variables: {
            λ: { meaning: "波長" },
            R: { meaning: "里德伯常數" },
            n: { meaning: "主量子數" },
        },
    },
    "chem.quant.bohr-radius": {
        name: "波耳半徑",
        description: "氫原子中最概然的電子半徑。",
        conditions: "氫原子；非相對論",
        variables: {
            a: { meaning: "波耳半徑" },
            ε: { meaning: "真空介電常數" },
            m: { meaning: "電子質量" },
            e: { meaning: "基本電荷" },
        },
    },
    "chem.quant.rotational-levels": {
        name: "剛性轉子能階",
        description: "雙原子分子的轉動能階。",
        conditions: "剛性轉子",
        variables: {
            E: { meaning: "能量" },
            I: { meaning: "轉動慣量" },
            J: { meaning: "轉動量子數" },
        },
    },
    "chem.quant.angular-momentum": {
        name: "軌道角動量",
        description: "軌道角動量的模平方。",
        conditions: "中心勢",
        variables: {
            L: { meaning: "角動量" },
            l: { meaning: "角動量量子數" },
        },
    },
    "chem.quant.angular-z": {
        name: "角動量的 z 分量",
        description: "角動量在 z 軸上的投影。",
        conditions: "中心勢；量子化投影",
        variables: {
            L: { meaning: "角動量" },
            m: { meaning: "磁量子數" },
        },
    },
    "chem.quant.kinetic-operator": {
        name: "動能算符",
        description: "動能的量子算符。",
        conditions: "位置表象",
        variables: {
            T: { meaning: "動能算符" },
            m: { meaning: "粒子質量" },
        },
    },
    "chem.quant.ehrenfest": {
        name: "艾倫費斯特定理",
        description: "期望值的演化。",
        conditions: "不顯含時間的可觀測量",
        variables: {
            A: { meaning: "可觀測量" },
            t: { meaning: "時間" },
            H: { meaning: "哈密頓算符" },
        },
    },
    "chem.quant.expectation": {
        name: "期望值",
        description: "測量可觀測量 A 的平均結果。",
        conditions: "歸一化態",
        variables: {
            A: { meaning: "可觀測量" },
            ψ: { meaning: "歸一化波函數" },
        },
    },
    "chem.quant.normalization": {
        name: "波函數歸一化",
        description: "總機率等於 1。",
        conditions: "束縛態",
        variables: {
            ψ: { meaning: "波函數" },
            τ: { meaning: "體積元" },
        },
    },
    "chem.quant.lcao": {
        name: "LCAO 分子軌域",
        description: "由原子軌域構成分子軌域。",
        conditions: "兩個基函數",
        variables: {
            ψ: { meaning: "分子軌域" },
            c: { meaning: "係數" },
            φ: { meaning: "原子軌域" },
        },
    },
    "chem.quant.variational": {
        name: "變分原理",
        description: "試探能量從上方給出基態的上界。",
        conditions: "任意歸一化試探波函數",
        variables: {
            E: { meaning: "能量" },
        },
    },
    "chem.quant.slater-determinant": {
        name: "斯萊特行列式",
        description: "反對稱的多電子波函數。",
        conditions: "費米子；正交歸一自旋軌域",
        variables: {
            Ψ: { meaning: "多電子波函數" },
            N: { meaning: "電子數" },
            χ: { meaning: "自旋軌域" },
            x: { meaning: "電子座標" },
        },
    },
    "chem.quant.tunneling": {
        name: "穿隧機率",
        description: "穿過矩形位能障的透射。",
        conditions: "WKB 近似；厚位能障",
        variables: {
            T: { meaning: "透射機率" },
            κ: { meaning: "勢壘內的衰減常數" },
            L: { meaning: "勢壘寬度" },
        },
    },
    "chem.quant.photoelectric": {
        name: "光電效應",
        description: "逸出電子的動能。",
        conditions: "單一光子；金屬表面",
        variables: {
            E: { meaning: "最大動能" },
            h: { meaning: "普朗克常數" },
            ν: { meaning: "光子頻率" },
            Φ: { meaning: "逸出功" },
        },
    },
    "chem.quant.einstein-a-coefficient": {
        name: "愛因斯坦 A 係數",
        description: "由受激輻射係數求自發輻射。",
        conditions: "各向同性輻射場",
        variables: {
            A: { meaning: "自發輻射係數" },
            h: { meaning: "普朗克常數" },
            ν: { meaning: "躍遷頻率" },
            c: { meaning: "光速" },
            B: { meaning: "受激輻射係數" },
        },
    },
    "chem.spec.beer-lambert": {
        name: "比爾-朗伯定律",
        description: "吸光度與濃度及光程成正比。",
        conditions: "稀溶液；單色光",
        variables: {
            A: { meaning: "吸光度" },
            ε: { meaning: "莫耳吸光係數" },
            c: { meaning: "濃度" },
            l: { meaning: "光程" },
        },
    },
    "chem.spec.transmittance": {
        name: "透射比",
        description: "透射光的比例。",
        conditions: "比爾-朗伯區間",
        variables: {
            T: { meaning: "透射比" },
            A: { meaning: "吸光度" },
        },
    },
    "chem.spec.absorbance": {
        name: "由光強求吸光度",
        description: "由入射光強與透射光強求吸光度。",
        conditions: "可忽略的散射",
        variables: {
            A: { meaning: "吸光度" },
            I: { meaning: "透射光強" },
            I_0: { meaning: "入射光強" },
        },
    },
    "chem.spec.wavenumber": {
        name: "波數",
        description: "波長的倒數。",
        conditions: "任意輻射",
        variables: {
            ν: { meaning: "波數" },
            λ: { meaning: "波長" },
        },
    },
    "chem.spec.frequency-wavelength": {
        name: "頻率與波長",
        description: "電磁輻射的頻率。",
        conditions: "真空或空氣",
        variables: {
            ν: { meaning: "頻率" },
            c: { meaning: "光速" },
            λ: { meaning: "波長" },
        },
    },
    "chem.spec.energy-wavenumber": {
        name: "由波數求能量",
        description: "以波數表示的光子能量。",
        conditions: "單一光子",
        variables: {
            E: { meaning: "能量" },
            h: { meaning: "普朗克常數" },
            c: { meaning: "光速" },
            ν: { meaning: "波數" },
        },
    },
    "chem.spec.rotational-constant": {
        name: "轉動常數",
        description: "雙原子分子的轉動常數。",
        conditions: "剛性轉子",
        variables: {
            B: { meaning: "轉動常數" },
            h: { meaning: "普朗克常數" },
            I: { meaning: "轉動慣量" },
            c: { meaning: "光速" },
        },
    },
    "chem.spec.rotational-spacing": {
        name: "轉動譜線間距",
        description: "微波轉動譜線的間距。",
        conditions: "剛性轉子；微波區",
        variables: {
            ν: { meaning: "波數" },
            B: { meaning: "轉動常數" },
        },
    },
    "chem.spec.vibrational-frequency": {
        name: "振動頻率",
        description: "雙原子分子的基頻振動。",
        conditions: "諧振子",
        variables: {
            ν: { meaning: "振動波數" },
            c: { meaning: "光速" },
            k: { meaning: "力常數" },
            μ: { meaning: "約化質量" },
        },
    },
    "chem.quant.translational-partition": {
        name: "平動配分函數",
        description: "體積 V 中粒子的平動狀態。",
        conditions: "理想氣體；高溫極限",
        variables: {
            q: { meaning: "配分函數" },
            m: { meaning: "粒子質量" },
            k: { meaning: "波茲曼常數" },
            T: { meaning: "溫度" },
            h: { meaning: "普朗克常數" },
            V: { meaning: "體積" },
        },
    },
    "chem.spec.nmr-shift": {
        name: "核磁共振化學位移",
        description: "以百萬分之幾表示的化學位移。",
        conditions: "參考物質，如 TMS",
        variables: {
            δ: { meaning: "化學位移" },
            ν: { meaning: "共振頻率" },
        },
    },
    "chem.spec.larmor": {
        name: "拉莫頻率",
        description: "磁場中的進動頻率。",
        conditions: "孤立原子核",
        variables: {
            ν: { meaning: "拉莫頻率" },
            γ: { meaning: "旋磁比" },
            B: { meaning: "磁通量密度" },
        },
    },
    "chem.spec.nmr-energy": {
        name: "核磁共振躍遷能量",
        description: "核自旋態之間的能階分裂。",
        conditions: "自旋 ½ 的原子核",
        variables: {
            E: { meaning: "能量" },
            γ: { meaning: "旋磁比" },
            B: { meaning: "磁通量密度" },
        },
    },
    "chem.spec.raman-shift": {
        name: "拉曼位移",
        description: "拉曼散射中的波數差。",
        conditions: "斯托克斯或反斯托克斯線",
        variables: {
            ν: { meaning: "波數" },
        },
    },
    "chem.spec.resolving-power": {
        name: "解析度",
        description: "分離相鄰質量的能力。",
        conditions: "質譜法",
        variables: {
            R: { meaning: "解析度" },
            m: { meaning: "質荷比" },
        },
    },
    "chem.spec.quantum-yield": {
        name: "螢光量子產率",
        description: "每個吸收光子所發射的光子數。",
        conditions: "穩態激發；無猝滅",
        variables: {
            Φ: { meaning: "量子產率" },
            k: { meaning: "速率常數" },
        },
    },
    "chem.spec.stern-volmer": {
        name: "斯特恩-福爾默方程式",
        description: "猝滅劑引起的螢光猝滅。",
        conditions: "動態猝滅；單一螢光團",
        variables: {
            I: { meaning: "螢光強度" },
            K: { meaning: "斯特恩-福爾默常數" },
            Q: { meaning: "猝滅劑濃度" },
        },
    },
    "chem.spec.anharmonic-oscillator": {
        name: "非諧振子",
        description: "莫斯型振動能階。",
        conditions: "雙原子分子；莫斯位能",
        variables: {
            E: { meaning: "能量" },
            ω: { meaning: "角頻率" },
            v: { meaning: "振動量子數" },
            x: { meaning: "非諧性常數" },
        },
    },
    "chem.org.alkane-combustion": {
        name: "烷類的完全燃燒",
        description: "飽和烴的配平燃燒反應。",
        conditions: "完全燃燒；氧氣過量",
        variables: {
            n: { meaning: "碳原子數" },
        },
    },
    "chem.org.combustion-general": {
        name: "烴的燃燒",
        description: "一般配平燃燒方程式。",
        conditions: "完全燃燒",
        variables: {
            x: { meaning: "碳原子數" },
            y: { meaning: "氫原子數" },
        },
    },
    "chem.org.alcohol-combustion": {
        name: "一級醇的燃燒",
        description: "飽和醇的配平燃燒反應。",
        conditions: "完全燃燒",
        variables: {
            n: { meaning: "碳原子數" },
        },
    },
    "chem.org.esterification": {
        name: "費雪酯化",
        description: "酸催化的酯化反應。",
        conditions: "酸催化劑；平衡反應",
        variables: {
            R: { meaning: "烷基或醯基" },
        },
    },
    "chem.org.saponification": {
        name: "皂化",
        description: "酯的鹼水解。",
        conditions: "鹼水溶液；不可逆",
        variables: {
            R: { meaning: "烷基或醯基" },
        },
    },
    "chem.org.hydrogenation": {
        name: "烯烴的加氫",
        description: "氫對雙鍵的加成。",
        conditions: "金屬催化劑；順式加成",
        variables: {
            n: { meaning: "碳原子數" },
        },
    },
    "chem.org.halogenation": {
        name: "烷類的自由基鹵化",
        description: "氫被鹵素取代。",
        conditions: "紫外光；自由基鏈反應",
        variables: {
            R: { meaning: "烷基" },
            X: { meaning: "鹵素原子" },
        },
    },
    "chem.org.alcohol-oxidation": {
        name: "一級醇的氧化",
        description: "醛的形成。",
        conditions: "溫和氧化劑；分離出醛",
        variables: {
            R: { meaning: "烷基" },
        },
    },
    "chem.org.aldehyde-oxidation": {
        name: "醛的氧化",
        description: "羧酸的形成。",
        conditions: "強氧化劑；酸性水溶液",
        variables: {
            R: { meaning: "烷基" },
        },
    },
    "chem.org.nitration": {
        name: "芳烴的硝化",
        description: "親電芳香取代。",
        conditions: "混酸；硝鎓離子親電試劑",
        variables: {
            Ar: { meaning: "芳基" },
        },
    },
    "chem.org.friedel-crafts": {
        name: "傅-克烷基化",
        description: "芳香環的烷基化。",
        conditions: "路易斯酸催化劑；碳陽離子中間體",
        variables: {
            Ar: { meaning: "芳基" },
            R: { meaning: "烷基" },
        },
    },
    "chem.org.grignard": {
        name: "格氏試劑對醛的加成",
        description: "碳碳鍵的形成。",
        conditions: "無水乙醚；隨後酸性後處理",
        variables: {
            R: { meaning: "烷基" },
            X: { meaning: "鹵素原子" },
        },
    },
    "chem.org.hydrohalogenation": {
        name: "烯烴的鹵化氫加成",
        description: "鹵化氫的加成。",
        conditions: "馬可尼可夫區域化學",
        variables: {
            n: { meaning: "碳原子數" },
            X: { meaning: "鹵素原子" },
        },
    },
    "chem.org.dehydration": {
        name: "醇的脫水",
        description: "脫水生成烯烴。",
        conditions: "強酸；加熱",
        variables: {
            n: { meaning: "碳原子數" },
        },
    },
    "chem.org.neutralization": {
        name: "多質子酸的中和",
        description: "完全的酸鹼反應。",
        conditions: "強鹼；完全中和",
        variables: {
            n: { meaning: "酸性質子數" },
            A: { meaning: "酸根陰離子" },
        },
    },
    "chem.org.amine-formation": {
        name: "由鹵化物生成胺",
        description: "氨的親核取代。",
        conditions: "過量氨；S_N2",
        variables: {
            R: { meaning: "烷基" },
            X: { meaning: "鹵素原子" },
        },
    },
    "chem.org.nitrile-hydrolysis": {
        name: "腈的水解",
        description: "腈轉化為羧酸。",
        conditions: "酸性或鹼性水解；加熱",
        variables: {
            R: { meaning: "烷基" },
        },
    },
    "chem.org.polymerization": {
        name: "乙烯的加成聚合反應",
        description: "聚乙烯的形成。",
        conditions: "自由基或配位引發劑",
        variables: {
            n: { meaning: "聚合度" },
        },
    },
    "chem.org.cracking": {
        name: "熱裂解",
        description: "將長鏈烷烴裂解為較短的烷烴。",
        conditions: "高溫；自由基機構",
        variables: {
            n: { meaning: "反應物中的碳原子數" },
            m: { meaning: "烷類產物中的碳原子數" },
        },
    },
    "chem.nuc.alpha-decay": {
        name: "α衰變",
        description: "α粒子的發射。",
        conditions: "重核種；A 和 Z 守恆",
        variables: {
            A: { meaning: "質量數" },
            Z: { meaning: "原子序" },
            α: { meaning: "α粒子" },
        },
    },
    "chem.nuc.beta-minus": {
        name: "β⁻衰變",
        description: "中子轉變為質子。",
        conditions: "富中子核種",
        variables: {
            A: { meaning: "質量數" },
            Z: { meaning: "原子序" },
            ν: { meaning: "電子反微中子" },
        },
    },
    "chem.nuc.beta-plus": {
        name: "β⁺衰變",
        description: "質子轉變為中子。",
        conditions: "富質子核種；要求 Q > 1.022 MeV",
        variables: {
            A: { meaning: "質量數" },
            Z: { meaning: "原子序" },
            ν: { meaning: "電子微中子" },
        },
    },
    "chem.nuc.gamma-decay": {
        name: "γ衰變",
        description: "激發態原子核的去激發。",
        conditions: "激發態；A 和 Z 不變",
        variables: {
            A: { meaning: "質量數" },
            Z: { meaning: "原子序" },
            γ: { meaning: "γ光子" },
        },
    },
    "chem.nuc.electron-capture": {
        name: "電子捕獲",
        description: "內層電子被原子核捕獲。",
        conditions: "與β⁺衰變競爭",
        variables: {
            A: { meaning: "質量數" },
            Z: { meaning: "原子序" },
            ν: { meaning: "電子微中子" },
        },
    },
    "chem.nuc.alpha-energy": {
        name: "α粒子動能",
        description: "發射出的α粒子的動能。",
        conditions: "兩體衰變；母核靜止",
        variables: {
            E: { meaning: "α粒子動能" },
            Q: { meaning: "衰變的 Q 值" },
            A: { meaning: "母核的質量數" },
        },
    },
    "chem.nuc.radioactive-power": {
        name: "放射性功率",
        description: "射源單位時間釋放的能量。",
        conditions: "活度與衰變能恆定",
        variables: {
            P: { meaning: "功率" },
            A: { meaning: "活度" },
            E: { meaning: "每次衰變的能量" },
        },
    },
    "chem.nuc.mass-defect": {
        name: "質量虧損",
        description: "核子與原子核之間的質量差。",
        conditions: "孤立原子核；忽略結合能",
        variables: {
            m: { meaning: "核子質量" },
            Z: { meaning: "質子數" },
            N: { meaning: "中子數" },
            M: { meaning: "原子核質量" },
        },
    },
    "chem.nuc.binding-energy": {
        name: "核結合能",
        description: "由質量虧損求每核子結合能。",
        conditions: "靜止的原子核",
        variables: {
            E: { meaning: "結合能" },
            A: { meaning: "質量數" },
            m: { meaning: "質量虧損" },
            c: { meaning: "光速" },
        },
    },
    "chem.nuc.q-value": {
        name: "核反應的 Q 值",
        description: "核反應中釋放的能量。",
        conditions: "靜止質量；放熱反應 Q > 0",
        variables: {
            Q: { meaning: "Q 值" },
            m: { meaning: "質量" },
            c: { meaning: "光速" },
        },
    },
    "chem.nuc.pair-production-threshold": {
        name: "對產生閾能",
        description: "產生電子-正子對所需的最小光子能量。",
        conditions: "重核場中的光子；1.022 MeV",
        variables: {
            E: { meaning: "閾能" },
            m: { meaning: "電子質量" },
            c: { meaning: "光速" },
        },
    },
    "chem.nuc.gamma-attenuation": {
        name: "γ射線衰減",
        description: "γ射線穿過物質時的強度。",
        conditions: "窄束幾何",
        variables: {
            I: { meaning: "透射光強" },
            μ: { meaning: "線性衰減係數" },
            x: { meaning: "吸收體厚度" },
        },
    },
    "chem.nuc.half-value-layer": {
        name: "半值層",
        description: "使輻射強度減半的厚度。",
        conditions: "窄束幾何",
        variables: {
            x: { meaning: "半值厚度" },
            μ: { meaning: "線性衰減係數" },
        },
    },
    "chem.nuc.equivalent-dose": {
        name: "等效劑量",
        description: "依輻射類型加權的生物劑量。",
        conditions: "輻射防護",
        variables: {
            H: { meaning: "等效劑量" },
            D: { meaning: "吸收劑量" },
            w: { meaning: "輻射加權因子" },
            R: { meaning: "輻射類型" },
        },
    },
    "chem.nuc.fusion-dt": {
        name: "氘-氚融合",
        description: "托卡馬克中的主要融合反應。",
        conditions: "Q = 17.6 MeV；需要電漿條件",
        variables: {
            E: { meaning: "釋放的能量" },
        },
    },
    "chem.nuc.effective-half-life": {
        name: "有效半衰期",
        description: "綜合物理衰變與生物清除。",
        conditions: "一級消除",
        variables: {
            t: { meaning: "半衰期" },
        },
    },
    "chem.nuc.specific-activity": {
        name: "比活度",
        description: "放射性核種單位質量的活度。",
        conditions: "無載體放射性核種",
        variables: {
            a: { meaning: "比活度" },
            λ: { meaning: "衰變常數" },
            N: { meaning: "亞佛加厥常數" },
            M: { meaning: "莫耳質量" },
        },
    },
};

export default { locale, formulas };
