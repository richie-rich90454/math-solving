import type { FormulaOverlay, OverlayLocale } from "../types.js";

const locale: OverlayLocale = "zh-Hans";

const formulas: Record<string, FormulaOverlay> = {
    "chem.stoich.avogadro": {
        name: "物质的量",
        description: "由粒子数求物质的量。",
        conditions: "N_A 为阿伏伽德罗常数，6.022×10²³ mol⁻¹",
        variables: {
            n: { meaning: "物质的量" },
            N: { meaning: "粒子数" },
        },
    },
    "chem.stoich.molar-mass": {
        name: "由质量求物质的量",
        description: "由质量和摩尔质量求物质的量。",
        conditions: "纯净物",
        variables: {
            n: { meaning: "物质的量" },
            m: { meaning: "质量" },
            M: { meaning: "摩尔质量" },
        },
    },
    "chem.stoich.molarity": {
        name: "体积摩尔浓度",
        description: "以摩尔每体积表示的浓度。",
        conditions: "溶液体积",
        variables: {
            c: { meaning: "浓度" },
            n: { meaning: "物质的量" },
            V: { meaning: "体积" },
        },
    },
    "chem.stoich.dilution": {
        name: "稀释",
        description: "稀释溶液时溶质守恒。",
        conditions: "前后溶质的量相同",
        variables: {
            c: { meaning: "浓度" },
            V: { meaning: "体积" },
        },
    },
    "chem.stoich.mass-percent": {
        name: "质量百分数",
        description: "质量组成。",
        conditions: "均匀溶液",
        variables: {
            w: { meaning: "质量分数" },
            m: { meaning: "质量" },
        },
    },
    "chem.stoich.percent-yield": {
        name: "百分产率",
        description: "反应的产率。",
        conditions: "由限量试剂得到的理论质量",
        variables: {
            Y: { meaning: "百分产率" },
            m: { meaning: "质量" },
        },
    },
    "chem.stoich.mole-fraction": {
        name: "摩尔分数",
        description: "混合物中某一组分的占比。",
        conditions: "摩尔分数之和等于 1",
        variables: {
            x: { meaning: "摩尔分数" },
            n: { meaning: "物质的量" },
            i: { meaning: "分量索引" },
        },
    },
    "chem.stoich.molarity-mass": {
        name: "由质量求体积摩尔浓度",
        description: "由溶解质量求浓度。",
        conditions: "溶液体积",
        variables: {
            c: { meaning: "浓度" },
            m: { meaning: "质量" },
            M: { meaning: "摩尔质量" },
            V: { meaning: "体积" },
        },
    },
    "chem.gas.boyle-temperature": {
        name: "玻意耳温度",
        description: "实际气体表现为理想气体的温度。",
        conditions: "范德瓦尔斯气体；压缩因子趋近于 1",
        variables: {
            T: { meaning: "玻意耳温度" },
            a: { meaning: "吸引参数" },
            R: { meaning: "气体常数" },
            b: { meaning: "摩尔排除体积" },
        },
    },
    "chem.gas.joule-thomson": {
        name: "焦耳-汤姆孙系数",
        description: "等焓膨胀时的温度变化。",
        conditions: "等焓节流",
        variables: {
            μ: { meaning: "焦耳-汤姆孙系数" },
            T: { meaning: "温度" },
            P: { meaning: "压强" },
            H: { meaning: "焓" },
        },
    },
    "chem.gas.knudsen-number": {
        name: "克努森数",
        description: "相对于特征长度的平均自由程。",
        conditions: "稀薄气体动力学",
        variables: {
            Kn: { meaning: "克努森数" },
            λ: { meaning: "平均自由程" },
            L: { meaning: "特征长度" },
        },
    },
    "chem.gas.collision-frequency": {
        name: "碰撞频率",
        description: "单位时间内每个分子的碰撞次数。",
        conditions: "硬球气体",
        variables: {
            z: { meaning: "碰撞频率" },
            d: { meaning: "碰撞直径" },
            v: { meaning: "平均速率" },
            N: { meaning: "分子数" },
            V: { meaning: "体积" },
        },
    },
    "chem.gas.mass-to-mole-fraction": {
        name: "由质量分数求摩尔分数",
        description: "将质量分数换算为摩尔分数。",
        conditions: "已知组成的混合物",
        variables: {
            x: { meaning: "摩尔分数" },
            w: { meaning: "质量分数" },
            M: { meaning: "摩尔质量" },
            i: { meaning: "分量索引" },
        },
    },
    "chem.gas.dalton": {
        name: "道尔顿分压定律",
        description: "不反应混合物的总压。",
        conditions: "理想气体混合物",
        variables: {
            P: { meaning: "分压" },
            i: { meaning: "分量索引" },
        },
    },
    "chem.gas.graham": {
        name: "格雷姆扩散定律",
        description: "两种气体的泻流速率之比。",
        conditions: "相同的温度和压强",
        variables: {
            r: { meaning: "泻流速率" },
            M: { meaning: "摩尔质量" },
        },
    },
    "chem.gas.molar-volume": {
        name: "摩尔体积",
        description: "每摩尔所占体积。",
        conditions: "给定条件下的理想气体",
        variables: {
            V: { meaning: "体积" },
            n: { meaning: "物质的量" },
        },
    },
    "chem.thermo.trouton": {
        name: "特鲁顿规则",
        description: "汽化熵大致恒定。",
        conditions: "许多非缔合液体",
        variables: {
            H: { meaning: "汽化焓" },
            T: { meaning: "常压沸点" },
        },
    },
    "chem.thermo.enthalpy": {
        name: "反应焓",
        description: "反应的焓变。",
        conditions: "恒压",
        variables: {
            H: { meaning: "焓" },
        },
    },
    "chem.thermo.hess": {
        name: "盖斯定律",
        description: "焓与路径无关。",
        conditions: "标准生成焓",
        variables: {
            H: { meaning: "焓" },
        },
    },
    "chem.thermo.bond-energy": {
        name: "由键能求焓",
        description: "由键能估算的焓变。",
        conditions: "平均键能；气相",
        variables: {
            H: { meaning: "焓" },
            D: { meaning: "键解离能" },
        },
    },
    "chem.thermo.gibbs": {
        name: "吉布斯自由能",
        description: "恒温恒压下的自发性。",
        conditions: "恒温恒压",
        variables: {
            G: { meaning: "吉布斯自由能" },
            H: { meaning: "焓" },
            T: { meaning: "温度" },
            S: { meaning: "熵" },
        },
    },
    "chem.thermo.gibbs-k": {
        name: "吉布斯自由能与平衡",
        description: "将自由能与平衡常数联系起来。",
        conditions: "标准态自由能",
        variables: {
            G: { meaning: "吉布斯自由能" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
            K: { meaning: "平衡常数" },
        },
    },
    "chem.thermo.gibbs-emf": {
        name: "吉布斯自由能与电池电动势",
        description: "由电化学电池获得的自由能。",
        conditions: "可逆电池",
        variables: {
            G: { meaning: "吉布斯自由能" },
            n: { meaning: "转移的电子数" },
            F: { meaning: "法拉第常数" },
            E: { meaning: "电池电势" },
        },
    },
    "chem.thermo.calorimetry": {
        name: "量热法",
        description: "由量热计热容求热量。",
        conditions: "热容恒定",
        variables: {
            q: { meaning: "热量" },
            C: { meaning: "热容" },
            T: { meaning: "温度" },
        },
    },
    "chem.thermo.entropy": {
        name: "熵变",
        description: "可逆过程的熵。",
        conditions: "可逆；T 以开尔文计",
        variables: {
            S: { meaning: "熵" },
            q: { meaning: "热量" },
            T: { meaning: "温度" },
        },
    },
    "chem.eq.constant": {
        name: "平衡常数",
        description: "产物与反应物活度之比。",
        conditions: "对平衡时的 aA + bB ⇌ cC + dD",
        variables: {
            K: { meaning: "平衡常数" },
            A: { meaning: "反应物 A" },
            B: { meaning: "反应物 B" },
            C: { meaning: "产物 C" },
            D: { meaning: "产物 D" },
            a: { meaning: "化学计量系数" },
            b: { meaning: "化学计量系数" },
            c: { meaning: "化学计量系数" },
            d: { meaning: "化学计量系数" },
        },
    },
    "chem.eq.kp-kc": {
        name: "Kp 与 Kc",
        description: "将压力形式与浓度形式的平衡常数联系起来。",
        conditions: "理想气体行为",
        variables: {
            K: { meaning: "平衡常数" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
            n: { meaning: "气体物质的量变化" },
        },
    },
    "chem.eq.ph": {
        name: "pH",
        description: "氢离子活度的负对数。",
        conditions: "25 °C 的水溶液",
        variables: {
            H: { meaning: "氢离子浓度" },
        },
    },
    "chem.eq.poh": {
        name: "pOH",
        description: "氢氧根活度的负对数。",
        conditions: "25 °C 的水溶液",
        variables: {
            O: { meaning: "氢氧根浓度" },
            H: { meaning: "OH 中的氢原子" },
        },
    },
    "chem.eq.ka": {
        name: "酸解离常数",
        description: "弱酸的强度。",
        conditions: "稀水溶液",
        variables: {
            K: { meaning: "酸常数" },
            H: { meaning: "氢离子浓度" },
            A: { meaning: "共轭碱浓度" },
        },
    },
    "chem.eq.kb": {
        name: "碱解离常数",
        description: "弱碱的强度。",
        conditions: "稀水溶液",
        variables: {
            K: { meaning: "碱常数" },
            B: { meaning: "碱浓度" },
            H: { meaning: "BH⁺ 中的氢" },
            O: { meaning: "氢氧根浓度" },
        },
    },
    "chem.eq.henderson": {
        name: "亨德森-哈塞尔巴尔赫",
        description: "缓冲溶液的 pH。",
        conditions: "弱酸及其共轭碱",
        variables: {
            H: { meaning: "氢离子活度" },
            K: { meaning: "酸常数" },
            A: { meaning: "共轭碱浓度" },
        },
    },
    "chem.eq.kw": {
        name: "水的自偶电离",
        description: "水的离子积。",
        conditions: "纯水；25 °C 时 K_w = 10⁻¹⁴",
        variables: {
            K: { meaning: "离子积常数" },
            H: { meaning: "氢离子浓度" },
            O: { meaning: "氢氧根浓度" },
        },
    },
    "chem.eq.ksp": {
        name: "溶度积",
        description: "微溶盐的平衡。",
        conditions: "A_aB_b 的饱和溶液",
        variables: {
            K: { meaning: "溶度积" },
            A: { meaning: "阳离子浓度" },
            B: { meaning: "阴离子浓度" },
            a: { meaning: "化学计量系数" },
            b: { meaning: "化学计量系数" },
        },
    },
    "chem.sol.molality": {
        name: "质量摩尔浓度",
        description: "每千克溶剂中溶质的物质的量。",
        conditions: "溶剂质量（千克）",
        variables: {
            m: { meaning: "质量摩尔浓度" },
            n: { meaning: "物质的量" },
        },
    },
    "chem.sol.raoult": {
        name: "拉乌尔定律",
        description: "溶液的蒸气压。",
        conditions: "理想溶液；P° 为纯组分的蒸气压",
        variables: {
            P: { meaning: "分压" },
            x: { meaning: "摩尔分数" },
        },
    },
    "chem.sol.osmotic": {
        name: "渗透压",
        description: "半透膜两侧的压强。",
        conditions: "稀溶液；T 以开尔文计",
        variables: {
            π: { meaning: "渗透压" },
            M: { meaning: "体积摩尔浓度" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
        },
    },
    "chem.sol.freezing": {
        name: "凝固点降低",
        description: "凝固点的降低。",
        conditions: "稀理想溶液",
        variables: {
            T: { meaning: "温度变化" },
            K: { meaning: "凝固点降低常数" },
            m: { meaning: "质量摩尔浓度" },
        },
    },
    "chem.sol.boiling": {
        name: "沸点升高",
        description: "沸点的升高。",
        conditions: "稀理想溶液",
        variables: {
            T: { meaning: "温度变化" },
            K: { meaning: "沸点升高常数" },
            m: { meaning: "质量摩尔浓度" },
        },
    },
    "chem.sol.ppm": {
        name: "百万分率",
        description: "按质量计的痕量浓度。",
        conditions: "质量比；稀溶液",
        variables: {
            m: { meaning: "质量" },
        },
    },
    "chem.kin.rate-law": {
        name: "速率方程",
        description: "由浓度求反应速率。",
        conditions: "基元或经验级数",
        variables: {
            r: { meaning: "速率" },
            k: { meaning: "速率常数" },
            A: { meaning: "反应物 A 的浓度" },
            B: { meaning: "反应物 B 的浓度" },
            m: { meaning: "对 A 的级数" },
            n: { meaning: "对 B 的级数" },
        },
    },
    "chem.kin.half-first": {
        name: "半衰期（一级）",
        description: "一级反应的半衰期。",
        conditions: "一级动力学",
        variables: {
            t: { meaning: "半衰期" },
            k: { meaning: "速率常数" },
        },
    },
    "chem.kin.half-zero": {
        name: "半衰期（零级）",
        description: "零级反应的半衰期。",
        conditions: "零级动力学",
        variables: {
            t: { meaning: "半衰期" },
            A: { meaning: "初始浓度" },
            k: { meaning: "速率常数" },
        },
    },
    "chem.kin.half-second": {
        name: "半衰期（二级）",
        description: "二级反应的半衰期。",
        conditions: "二级动力学",
        variables: {
            t: { meaning: "半衰期" },
            k: { meaning: "速率常数" },
            A: { meaning: "初始浓度" },
        },
    },
    "chem.kin.arrhenius": {
        name: "阿伦尼乌斯方程",
        description: "速率常数的温度依赖性。",
        conditions: "T 以开尔文计",
        variables: {
            k: { meaning: "速率常数" },
            A: { meaning: "指前因子" },
            E: { meaning: "活化能" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
        },
    },
    "chem.kin.integrated-first": {
        name: "一级积分速率方程",
        description: "一级反应的浓度随时间变化。",
        conditions: "一级动力学",
        variables: {
            A: { meaning: "浓度" },
            k: { meaning: "速率常数" },
            t: { meaning: "时间" },
        },
    },
    "chem.electro.nernst": {
        name: "能斯特方程",
        description: "非标准条件下的电池电势。",
        conditions: "可逆电化学电池",
        variables: {
            E: { meaning: "电池电势" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
            n: { meaning: "转移的电子数" },
            F: { meaning: "法拉第常数" },
            Q: { meaning: "反应商" },
        },
    },
    "chem.electro.faraday-mass": {
        name: "法拉第电解定律",
        description: "电荷沉积的质量。",
        conditions: "定量电解",
        variables: {
            m: { meaning: "质量" },
            Q: { meaning: "电荷" },
            M: { meaning: "摩尔质量" },
            n: { meaning: "每个离子的电子数" },
            F: { meaning: "法拉第常数" },
        },
    },
    "chem.stoich.ppb": {
        name: "十亿分率",
        description: "以十亿分率表示的痕量质量分数。",
        conditions: "稀均匀溶液",
        variables: {
            m: { meaning: "质量" },
        },
    },
    "chem.stoich.mass-concentration": {
        name: "质量浓度",
        description: "单位体积溶液中溶质的质量。",
        conditions: "均匀溶液",
        variables: {
            c: { meaning: "质量浓度" },
            m: { meaning: "质量" },
            V: { meaning: "体积" },
        },
    },
    "chem.stoich.volume-percent": {
        name: "体积百分数",
        description: "体积组成。",
        conditions: "液体或气体混合物",
        variables: {
            φ: { meaning: "体积分数" },
            V: { meaning: "体积" },
        },
    },
    "chem.stoich.normality": {
        name: "当量浓度",
        description: "单位体积中溶质的当量数。",
        conditions: "当量浓度",
        variables: {
            N: { meaning: "当量浓度" },
            n: { meaning: "当量数" },
            V: { meaning: "体积" },
        },
    },
    "chem.stoich.equivalents": {
        name: "当量数",
        description: "由质量和当量质量求当量数。",
        conditions: "滴定分析",
        variables: {
            n: { meaning: "当量数" },
            m: { meaning: "质量" },
            E: { meaning: "当量质量" },
        },
    },
    "chem.stoich.solute-mass": {
        name: "溶质质量",
        description: "由质量分数求溶质质量。",
        conditions: "均匀溶液",
        variables: {
            m: { meaning: "质量" },
            w: { meaning: "质量分数" },
        },
    },
    "chem.stoich.mixing": {
        name: "混合两份溶液",
        description: "混合两份同一溶质的溶液后的浓度。",
        conditions: "溶质之间不反应；体积可加",
        variables: {
            c: { meaning: "浓度" },
            V: { meaning: "体积" },
        },
    },
    "chem.stoich.titration": {
        name: "滴定关系",
        description: "将滴定剂体积与待测物的量联系起来。",
        conditions: "等当点处的完全反应",
        variables: {
            n: { meaning: "待测物或滴定剂的物质的量" },
            c: { meaning: "浓度" },
            V: { meaning: "体积" },
        },
    },
    "chem.stoich.molarity-from-percent": {
        name: "由质量百分数求体积摩尔浓度",
        description: "由密度和质量分数求体积摩尔浓度。",
        conditions: "已知溶液密度和组成",
        variables: {
            c: { meaning: "体积摩尔浓度" },
            ρ: { meaning: "密度" },
            w: { meaning: "质量分数" },
            M: { meaning: "摩尔质量" },
        },
    },
    "chem.stoich.mole-fraction-molality": {
        name: "由质量摩尔浓度求摩尔分数",
        description: "已知质量摩尔浓度时的溶质摩尔分数。",
        conditions: "二元溶液",
        variables: {
            x: { meaning: "溶质的摩尔分数" },
            m: { meaning: "质量摩尔浓度" },
            M: { meaning: "溶剂的摩尔质量" },
        },
    },
    "chem.stoich.molality-from-fraction": {
        name: "由摩尔分数求质量摩尔浓度",
        description: "由溶质摩尔分数求质量摩尔浓度。",
        conditions: "二元溶液",
        variables: {
            m: { meaning: "质量摩尔浓度" },
            x: { meaning: "摩尔分数" },
            M: { meaning: "溶剂的摩尔质量" },
        },
    },
    "chem.stoich.molarity-from-molality": {
        name: "由质量摩尔浓度求体积摩尔浓度",
        description: "利用溶液密度将质量摩尔浓度换算为体积摩尔浓度。",
        conditions: "已知溶液密度",
        variables: {
            c: { meaning: "体积摩尔浓度" },
            ρ: { meaning: "溶液密度" },
            m: { meaning: "质量摩尔浓度" },
            M: { meaning: "溶质的摩尔质量" },
        },
    },
    "chem.stoich.henry": {
        name: "亨利定律",
        description: "气体溶解度与其摩尔分数成正比。",
        conditions: "稀溶液；低压",
        variables: {
            p: { meaning: "溶质的分压" },
            K: { meaning: "亨利常数" },
            x: { meaning: "液相中的摩尔分数" },
        },
    },
    "chem.stoich.partial-volume": {
        name: "阿马加定律",
        description: "气体混合物中某组分的分体积。",
        conditions: "理想气体混合物",
        variables: {
            V: { meaning: "分体积" },
            x: { meaning: "摩尔分数" },
            i: { meaning: "分量索引" },
        },
    },
    "chem.stoich.gas-density-molar": {
        name: "由摩尔质量求气体密度",
        description: "由摩尔质量和摩尔体积求密度。",
        conditions: "已知摩尔体积的任意气体",
        variables: {
            ρ: { meaning: "密度" },
            M: { meaning: "摩尔质量" },
            V: { meaning: "摩尔体积" },
        },
    },
    "chem.stoich.gas-density-ideal": {
        name: "理想气体密度",
        description: "由压强和温度求理想气体的密度。",
        conditions: "理想气体行为",
        variables: {
            ρ: { meaning: "密度" },
            P: { meaning: "压强" },
            M: { meaning: "摩尔质量" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
        },
    },
    "chem.stoich.solvent-mass": {
        name: "溶剂质量",
        description: "由差减法求溶剂质量。",
        conditions: "二元溶液",
        variables: {
            m: { meaning: "质量" },
        },
    },
    "chem.stoich.solution-density": {
        name: "溶液的密度",
        description: "单位体积溶液的质量。",
        conditions: "均匀溶液",
        variables: {
            ρ: { meaning: "密度" },
            m: { meaning: "溶液质量" },
            V: { meaning: "溶液体积" },
        },
    },
    "chem.stoich.osmolarity": {
        name: "渗透浓度",
        description: "渗透活性粒子浓度。",
        conditions: "稀溶液；假定完全解离",
        variables: {
            "c_{osm}": { meaning: "渗透浓度" },
            i: { meaning: "范特霍夫因子" },
            c: { meaning: "体积摩尔浓度" },
        },
    },
    "chem.gas.vdw-second-virial": {
        name: "第二维里系数（范德瓦尔斯）",
        description: "由范德瓦尔斯参数得到的低压修正。",
        conditions: "范德瓦尔斯气体",
        variables: {
            B: { meaning: "第二维里系数" },
            b: { meaning: "摩尔排除体积" },
            a: { meaning: "吸引参数" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
        },
    },
    "chem.gas.critical-constants": {
        name: "临界常数关系",
        description: "将三个临界常数联系起来。",
        conditions: "在临界点",
        variables: {
            P: { meaning: "临界压强" },
            V: { meaning: "临界摩尔体积" },
            Z: { meaning: "临界压缩因子" },
            R: { meaning: "气体常数" },
            T: { meaning: "临界温度" },
        },
    },
    "chem.gas.critical-pressure": {
        name: "临界压强（范德瓦尔斯）",
        description: "由范德瓦尔斯参数求临界压强。",
        conditions: "范德瓦尔斯气体",
        variables: {
            P: { meaning: "临界压强" },
            a: { meaning: "吸引参数" },
            b: { meaning: "摩尔排除体积" },
        },
    },
    "chem.gas.critical-volume": {
        name: "临界摩尔体积（范德瓦尔斯）",
        description: "由排除体积求临界摩尔体积。",
        conditions: "范德瓦尔斯气体",
        variables: {
            V: { meaning: "临界摩尔体积" },
            b: { meaning: "摩尔排除体积" },
        },
    },
    "chem.gas.critical-temperature": {
        name: "临界温度（范德瓦尔斯）",
        description: "由范德瓦尔斯参数求临界温度。",
        conditions: "范德瓦尔斯气体",
        variables: {
            T: { meaning: "临界温度" },
            a: { meaning: "吸引参数" },
            R: { meaning: "气体常数" },
            b: { meaning: "摩尔排除体积" },
        },
    },
    "chem.gas.critical-z": {
        name: "临界压缩因子（范德瓦尔斯）",
        description: "范德瓦尔斯气体的普适临界压缩因子。",
        conditions: "范德瓦尔斯气体",
        variables: {
            Z: { meaning: "临界压缩因子" },
        },
    },
    "chem.gas.reduced-equation": {
        name: "对比状态方程",
        description: "用对比变量表示的范德瓦尔斯方程。",
        conditions: "对应状态；r 表示除以临界值",
        variables: {
            P: { meaning: "对比压强" },
            V: { meaning: "对比体积" },
            T: { meaning: "对比温度" },
        },
    },
    "chem.gas.virial": {
        name: "维里状态方程",
        description: "压缩因子按摩尔体积的幂展开。",
        conditions: "中等压强；在第三维里系数处截断",
        variables: {
            Z: { meaning: "压缩因子" },
            B: { meaning: "第二维里系数" },
            C: { meaning: "第三维里系数" },
            V: { meaning: "摩尔体积" },
        },
    },
    "chem.gas.thermal-wavelength": {
        name: "热德布罗意波长",
        description: "温度 T 下分子的量子长度尺度。",
        conditions: "非相对论理想气体",
        variables: {
            λ: { meaning: "热波长" },
            h: { meaning: "普朗克常数" },
            m: { meaning: "分子质量" },
            k: { meaning: "玻尔兹曼常数" },
            T: { meaning: "温度" },
        },
    },
    "chem.gas.most-probable-speed": {
        name: "最概然速率",
        description: "速率分布的峰值。",
        conditions: "麦克斯韦-玻尔兹曼分布",
        variables: {
            v: { meaning: "最概然速率" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
            M: { meaning: "摩尔质量" },
        },
    },
    "chem.gas.maxwell-boltzmann": {
        name: "麦克斯韦-玻尔兹曼分布",
        description: "分子速率的概率密度。",
        conditions: "热平衡中的理想气体",
        variables: {
            f: { meaning: "概率密度" },
            v: { meaning: "速率" },
            M: { meaning: "摩尔质量" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
        },
    },
    "chem.gas.mean-free-path": {
        name: "平均自由程",
        description: "分子碰撞之间的平均距离。",
        conditions: "硬球气体",
        variables: {
            λ: { meaning: "平均自由程" },
            k: { meaning: "玻尔兹曼常数" },
            T: { meaning: "温度" },
            d: { meaning: "碰撞直径" },
            P: { meaning: "压强" },
        },
    },
    "chem.gas.knudsen-effusion": {
        name: "克努森泻流速率",
        description: "粒子通过小孔的泻流速率。",
        conditions: "孔口远小于平均自由程",
        variables: {
            N: { meaning: "泻流粒子数" },
            t: { meaning: "时间" },
            P: { meaning: "压强" },
            A: { meaning: "孔口面积" },
            m: { meaning: "分子质量" },
            k: { meaning: "玻尔兹曼常数" },
            T: { meaning: "温度" },
        },
    },
    "chem.gas.barometric": {
        name: "气压公式",
        description: "压强随高度的变化。",
        conditions: "等温大气；理想气体",
        variables: {
            P: { meaning: "高度 h 处的压强" },
            P_0: { meaning: "海平面压强" },
            M: { meaning: "空气的摩尔质量" },
            g: { meaning: "重力加速度" },
            h: { meaning: "高度" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
        },
    },
    "chem.gas.adiabatic-process": {
        name: "绝热过程",
        description: "理想气体的可逆绝热膨胀。",
        conditions: "可逆；无热交换",
        variables: {
            P: { meaning: "压强" },
            V: { meaning: "体积" },
            γ: { meaning: "热容比" },
        },
    },
    "chem.thermo.entropy-isobaric": {
        name: "恒压下的熵变",
        description: "恒压加热时的熵变。",
        conditions: "C_p 恒定；无相变",
        variables: {
            S: { meaning: "熵" },
            n: { meaning: "物质的量" },
            C: { meaning: "定压摩尔热容" },
            T: { meaning: "温度" },
        },
    },
    "chem.gas.adiabatic-work": {
        name: "绝热功",
        description: "可逆绝热过程中所做的功。",
        conditions: "理想气体；可逆绝热路径",
        variables: {
            W: { meaning: "功" },
            n: { meaning: "物质的量" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
            γ: { meaning: "热容比" },
        },
    },
    "chem.gas.mixture-molar-mass": {
        name: "混合物的摩尔质量",
        description: "按摩尔分数加权的各组分摩尔质量平均值。",
        conditions: "气体混合物",
        variables: {
            M: { meaning: "摩尔质量" },
            x: { meaning: "摩尔分数" },
            i: { meaning: "分量索引" },
        },
    },
    "chem.gas.partial-pressure": {
        name: "分压",
        description: "由摩尔分数求组分分压。",
        conditions: "理想气体混合物",
        variables: {
            P: { meaning: "分压" },
            x: { meaning: "摩尔分数" },
            i: { meaning: "分量索引" },
        },
    },
    "chem.gas.mean-kinetic-energy": {
        name: "平均平动动能",
        description: "每个分子的平均动能。",
        conditions: "理想气体；三个平动自由度",
        variables: {
            E: { meaning: "平均动能" },
            k: { meaning: "玻尔兹曼常数" },
            T: { meaning: "温度" },
        },
    },
    "chem.gas.wet-gas": {
        name: "排水法收集的气体压强",
        description: "对测得压强作水蒸气校正。",
        conditions: "被水蒸气饱和的气体",
        variables: {
            P: { meaning: "压强" },
        },
    },
    "chem.thermo.first-law": {
        name: "热力学第一定律（化学形式）",
        description: "由热量和功求内能变化。",
        conditions: "封闭系统；以对系统做功为正的符号约定",
        variables: {
            U: { meaning: "内能" },
            q: { meaning: "热量" },
            w: { meaning: "功" },
        },
    },
    "chem.thermo.enthalpy-change": {
        name: "随气体物质的量变化的焓变",
        description: "将反应焓与内能联系起来。",
        conditions: "恒温恒压",
        variables: {
            H: { meaning: "焓" },
            U: { meaning: "内能" },
            n: { meaning: "气体物质的量变化" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
        },
    },
    "chem.thermo.pv-work": {
        name: "压强-体积功",
        description: "在恒定外压下膨胀所做的功。",
        conditions: "恒外压下的不可逆过程",
        variables: {
            w: { meaning: "功" },
            P: { meaning: "外压" },
            V: { meaning: "体积" },
        },
    },
    "chem.thermo.reversible-work": {
        name: "可逆功",
        description: "可逆体积变化所做的功。",
        conditions: "可逆路径",
        variables: {
            w: { meaning: "功" },
            P: { meaning: "压强" },
            V: { meaning: "体积" },
        },
    },
    "chem.thermo.kirchhoff": {
        name: "基尔霍夫定律",
        description: "反应焓的温度依赖性。",
        conditions: "T₁ 与 T₂ 之间无相变",
        variables: {
            H: { meaning: "焓" },
            T: { meaning: "温度" },
            C: { meaning: "热容变化" },
        },
    },
    "chem.thermo.phase-entropy": {
        name: "相变熵",
        description: "可逆转变时的熵变。",
        conditions: "平衡相变",
        variables: {
            S: { meaning: "熵" },
            H: { meaning: "焓" },
            T: { meaning: "转变温度" },
        },
    },
    "chem.thermo.entropy-gas": {
        name: "理想气体膨胀的熵变",
        description: "等温膨胀的熵变。",
        conditions: "理想气体；等温",
        variables: {
            S: { meaning: "熵" },
            n: { meaning: "物质的量" },
            R: { meaning: "气体常数" },
            V: { meaning: "体积" },
        },
    },
    "chem.thermo.entropy-mixing": {
        name: "混合熵",
        description: "混合理想组分时获得的熵。",
        conditions: "理想混合物",
        variables: {
            S: { meaning: "熵" },
            n: { meaning: "总物质的量" },
            R: { meaning: "气体常数" },
            x: { meaning: "摩尔分数" },
            i: { meaning: "分量索引" },
        },
    },
    "chem.thermo.chemical-potential": {
        name: "化学势",
        description: "组分 i 的偏摩尔吉布斯自由能。",
        conditions: "T、P 及其他组分物质的量恒定",
        variables: {
            μ: { meaning: "化学势" },
            G: { meaning: "吉布斯自由能" },
            n: { meaning: "物质的量" },
            T: { meaning: "温度" },
            P: { meaning: "压强" },
        },
    },
    "chem.thermo.gibbs-helmholtz": {
        name: "吉布斯-亥姆霍兹方程",
        description: "吉布斯自由能的温度依赖性。",
        conditions: "恒压",
        variables: {
            G: { meaning: "吉布斯自由能" },
            T: { meaning: "温度" },
            H: { meaning: "焓" },
            P: { meaning: "压强" },
        },
    },
    "chem.thermo.maxwell-relation": {
        name: "麦克斯韦关系式",
        description: "由亥姆霍兹自由能得到的交叉导数恒等式。",
        conditions: "封闭的简单可压缩系统",
        variables: {
            S: { meaning: "熵" },
            V: { meaning: "体积" },
            T: { meaning: "温度" },
            P: { meaning: "压强" },
        },
    },
    "chem.thermo.clausius-clapeyron": {
        name: "克劳修斯-克拉珀龙方程",
        description: "蒸气压随温度的变化。",
        conditions: "汽化焓恒定；理想蒸气",
        variables: {
            P: { meaning: "蒸气压" },
            H: { meaning: "汽化焓" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
        },
    },
    "chem.thermo.vant-hoff": {
        name: "范特霍夫方程",
        description: "平衡常数的温度依赖性。",
        conditions: "假定标准态焓恒定",
        variables: {
            K: { meaning: "平衡常数" },
            T: { meaning: "温度" },
            H: { meaning: "标准反应焓" },
            R: { meaning: "气体常数" },
        },
    },
    "chem.thermo.gibbs-nonstandard": {
        name: "任意组成下的吉布斯自由能",
        description: "非标准条件下的反应吉布斯自由能。",
        conditions: "恒温恒压",
        variables: {
            G: { meaning: "反应吉布斯自由能" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
            Q: { meaning: "反应商" },
        },
    },
    "chem.thermo.entropy-reaction": {
        name: "标准反应熵",
        description: "由标准摩尔熵求熵变。",
        conditions: "标准条件；表列熵值",
        variables: {
            S: { meaning: "标准摩尔熵" },
        },
    },
    "chem.thermo.mayer": {
        name: "迈耶关系式",
        description: "理想气体摩尔热容之差。",
        conditions: "理想气体",
        variables: {
            C: { meaning: "热容" },
            n: { meaning: "物质的量" },
            R: { meaning: "气体常数" },
        },
    },
    "chem.thermo.internal-energy-ideal": {
        name: "理想气体的内能变化",
        description: "由温度变化求内能。",
        conditions: "理想气体；C_v 恒定",
        variables: {
            U: { meaning: "内能" },
            n: { meaning: "物质的量" },
            C: { meaning: "定容摩尔热容" },
            T: { meaning: "温度" },
        },
    },
    "chem.thermo.enthalpy-ideal": {
        name: "理想气体的焓变",
        description: "由温度变化求焓。",
        conditions: "理想气体；C_p 恒定",
        variables: {
            H: { meaning: "焓" },
            n: { meaning: "物质的量" },
            C: { meaning: "定压摩尔热容" },
            T: { meaning: "温度" },
        },
    },
    "chem.thermo.adiabatic-tv": {
        name: "绝热温度-体积关系",
        description: "可逆绝热过程中的温度变化。",
        conditions: "理想气体；可逆绝热",
        variables: {
            T: { meaning: "温度" },
            V: { meaning: "体积" },
            γ: { meaning: "热容比" },
        },
    },
    "chem.thermo.universe-entropy": {
        name: "宇宙熵",
        description: "以总熵变表示的热力学第二定律。",
        conditions: "自发过程的总熵为正",
        variables: {
            S: { meaning: "熵" },
        },
    },
    "chem.thermo.fuel-cell-efficiency": {
        name: "燃料电池效率",
        description: "单位燃烧热所能得到的最大电功。",
        conditions: "可逆电化学转化",
        variables: {
            η: { meaning: "效率" },
            G: { meaning: "反应吉布斯自由能" },
            H: { meaning: "反应焓" },
        },
    },
    "chem.thermo.cop": {
        name: "性能系数",
        description: "制冷机单位功所提供的制冷量。",
        conditions: "可逆制冷机或热泵",
        variables: {
            Q: { meaning: "从冷源取出的热量" },
            W: { meaning: "输入功" },
        },
    },
    "chem.thermo.born-haber": {
        name: "玻恩-哈伯循环",
        description: "分解为离子步骤的生成焓。",
        conditions: "离子固体的形成；各项均以每摩尔化学式单位计",
        variables: {
            H: { meaning: "焓" },
            I: { meaning: "电离能" },
            D: { meaning: "键解离能" },
            E: { meaning: "电子亲和能" },
            U: { meaning: "晶格能" },
        },
    },
    "chem.thermo.lattice-born-lande": {
        name: "玻恩-朗德方程",
        description: "离子晶体的晶格能。",
        conditions: "静电模型；排斥指数 n",
        variables: {
            U: { meaning: "晶格能" },
            N: { meaning: "阿伏伽德罗常数" },
            M: { meaning: "马德隆常数" },
            z: { meaning: "电荷数" },
            e: { meaning: "元电荷" },
            ε: { meaning: "真空介电常数" },
            r: { meaning: "离子间距" },
            n: { meaning: "玻恩指数" },
        },
    },
    "chem.thermo.dulong-petit": {
        name: "杜隆-珀蒂定律",
        description: "固体的高温摩尔热容。",
        conditions: "经典极限；高温",
        variables: {
            C: { meaning: "定容摩尔热容" },
            R: { meaning: "气体常数" },
        },
    },
    "chem.thermo.debye-heat-capacity": {
        name: "德拜热容",
        description: "固体的低温热容。",
        conditions: "T 远低于德拜温度",
        variables: {
            C: { meaning: "热容" },
            n: { meaning: "物质的量" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
            Θ: { meaning: "德拜温度" },
        },
    },
    "chem.kin.integrated-zero": {
        name: "零级积分速率方程",
        description: "零级反应的浓度随时间变化。",
        conditions: "零级动力学",
        variables: {
            A: { meaning: "浓度" },
            k: { meaning: "速率常数" },
            t: { meaning: "时间" },
        },
    },
    "chem.kin.integrated-second": {
        name: "二级积分速率方程",
        description: "二级反应的浓度随时间变化。",
        conditions: "对单一反应物的二级",
        variables: {
            A: { meaning: "浓度" },
            k: { meaning: "速率常数" },
            t: { meaning: "时间" },
        },
    },
    "chem.kin.arrhenius-two-point": {
        name: "阿伦尼乌斯方程（两点式）",
        description: "两个温度下的速率常数。",
        conditions: "活化能恒定",
        variables: {
            k: { meaning: "速率常数" },
            E: { meaning: "活化能" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
        },
    },
    "chem.kin.rate-stoichiometric": {
        name: "由浓度求反应速率",
        description: "由某反应物的消耗定义的速率。",
        conditions: "封闭反应体积",
        variables: {
            r: { meaning: "反应速率" },
            a: { meaning: "化学计量系数" },
            A: { meaning: "反应物浓度" },
            t: { meaning: "时间" },
        },
    },
    "chem.kin.steady-state": {
        name: "稳态中间体",
        description: "活性中间体的浓度。",
        conditions: "对 I 的稳态近似",
        variables: {
            I: { meaning: "中间体浓度" },
            k: { meaning: "速率常数" },
            S: { meaning: "底物浓度" },
        },
    },
    "chem.kin.michaelis-menten": {
        name: "米氏方程",
        description: "酶促反应速率。",
        conditions: "单一底物；快速平衡",
        variables: {
            v: { meaning: "反应速率" },
            V: { meaning: "最大速率" },
            S: { meaning: "底物浓度" },
            K: { meaning: "米氏常数" },
        },
    },
    "chem.kin.lineweaver-burk": {
        name: "莱恩威弗-伯克图",
        description: "米氏方程的倒数形式。",
        conditions: "单一底物的酶动力学",
        variables: {
            v: { meaning: "反应速率" },
            K: { meaning: "米氏常数" },
            V: { meaning: "最大速率" },
            S: { meaning: "底物浓度" },
        },
    },
    "chem.kin.relaxation-time": {
        name: "弛豫时间",
        description: "快速平衡的弛豫。",
        conditions: "对平衡的小微扰",
        variables: {
            τ: { meaning: "弛豫时间" },
            k: { meaning: "正向或逆向速率常数" },
        },
    },
    "chem.kin.eyring": {
        name: "艾林方程",
        description: "过渡态理论的速率常数。",
        conditions: "过渡态理论；透射系数为 1",
        variables: {
            k: { meaning: "速率常数" },
            T: { meaning: "温度" },
            h: { meaning: "普朗克常数" },
            G: { meaning: "活化吉布斯自由能" },
            R: { meaning: "气体常数" },
        },
    },
    "chem.kin.eyring-hs": {
        name: "艾林活化参数",
        description: "由活化焓和活化熵求速率常数。",
        conditions: "过渡态理论",
        variables: {
            k: { meaning: "速率常数" },
            T: { meaning: "温度" },
            h: { meaning: "普朗克常数" },
            S: { meaning: "活化熵" },
            R: { meaning: "气体常数" },
            H: { meaning: "活化焓" },
        },
    },
    "chem.kin.smoluchowski": {
        name: "扩散控制的速率常数",
        description: "由扩散决定的上限。",
        conditions: "快速反应；球形反应物",
        variables: {
            k: { meaning: "扩散控制的速率常数" },
            R: { meaning: "反应距离" },
            D: { meaning: "扩散系数" },
            N: { meaning: "阿伏伽德罗常数" },
        },
    },
    "chem.kin.stokes-einstein": {
        name: "斯托克斯-爱因斯坦关系",
        description: "球形粒子的扩散系数。",
        conditions: "稀悬浮液；无滑移边界",
        variables: {
            D: { meaning: "扩散系数" },
            T: { meaning: "温度" },
            η: { meaning: "动力黏度" },
            r: { meaning: "粒子半径" },
        },
    },
    "chem.kin.conversion": {
        name: "转化分数",
        description: "已消耗反应物的分数。",
        conditions: "单一反应物",
        variables: {
            X: { meaning: "转化率" },
            A: { meaning: "浓度" },
        },
    },
    "chem.kin.mean-lifetime": {
        name: "平均寿命（一级）",
        description: "衰变粒子的平均寿命。",
        conditions: "一级衰变",
        variables: {
            τ: { meaning: "平均寿命" },
            k: { meaning: "速率常数" },
        },
    },
    "chem.kin.equilibrium-rate": {
        name: "由速率常数求平衡",
        description: "由正、逆反应速率求平衡常数。",
        conditions: "基元对峙反应",
        variables: {
            K: { meaning: "平衡常数" },
            k: { meaning: "正向或逆向速率常数" },
        },
    },
    "chem.kin.appearance": {
        name: "产物的生成速率",
        description: "由产物浓度变化求生成速率。",
        conditions: "封闭反应体积",
        variables: {
            r: { meaning: "生成速率" },
            b: { meaning: "化学计量系数" },
            B: { meaning: "产物浓度" },
            t: { meaning: "时间" },
        },
    },
    "chem.eq.conjugate": {
        name: "共轭酸碱关系",
        description: "酸的常数与其共轭碱的常数相互关联。",
        conditions: "水溶液；共轭对",
        variables: {
            K: { meaning: "平衡常数" },
        },
    },
    "chem.eq.pka": {
        name: "pKa",
        description: "酸常数的负对数。",
        conditions: "稀水溶液",
        variables: {
            K: { meaning: "酸常数" },
        },
    },
    "chem.eq.ph-poh": {
        name: "pH 与 pOH",
        description: "pH 与 pOH 之和等于 pKw。",
        conditions: "任意温度下的水溶液",
        variables: {
            pH: { meaning: "pH 值" },
            pOH: { meaning: "pOH 值" },
            K: { meaning: "水的离子积" },
        },
    },
    "chem.eq.weak-acid-ph": {
        name: "弱酸的 pH",
        description: "一元弱酸的近似 pH。",
        conditions: "Ka 远小于 c；忽略水的自偶电离",
        variables: {
            pH: { meaning: "pH 值" },
            K: { meaning: "酸常数" },
            c: { meaning: "分析浓度" },
        },
    },
    "chem.eq.weak-base-poh": {
        name: "弱碱的 pOH",
        description: "弱碱的近似 pOH。",
        conditions: "Kb 远小于 c",
        variables: {
            pOH: { meaning: "pOH 值" },
            K: { meaning: "碱常数" },
            c: { meaning: "分析浓度" },
        },
    },
    "chem.eq.ostwald-dilution": {
        name: "奥斯特瓦尔德稀释定律",
        description: "由解离度求酸常数。",
        conditions: "弱电解质",
        variables: {
            K: { meaning: "酸常数" },
            α: { meaning: "解离度" },
            c: { meaning: "分析浓度" },
        },
    },
    "chem.eq.degree-dissociation": {
        name: "解离度",
        description: "弱酸的解离分数。",
        conditions: "弱酸；α 很小",
        variables: {
            α: { meaning: "解离度" },
            K: { meaning: "酸常数" },
            c: { meaning: "分析浓度" },
        },
    },
    "chem.eq.percent-ionization": {
        name: "电离百分数",
        description: "电离分数（百分比）。",
        conditions: "一元酸",
        variables: {
            α: { meaning: "电离百分数" },
            H: { meaning: "氢离子浓度" },
            c: { meaning: "初始浓度" },
        },
    },
    "chem.eq.amphiprotic": {
        name: "两性物质的 pH",
        description: "两性盐的 pHi。",
        conditions: "浓度远大于 Ka",
        variables: {
            pH: { meaning: "pH 值" },
            K: { meaning: "逐级酸常数" },
        },
    },
    "chem.eq.salt-weak-acid": {
        name: "弱酸盐的 pH",
        description: "共轭碱的水解。",
        conditions: "25 °C 的水溶液",
        variables: {
            pH: { meaning: "pH 值" },
            K: { meaning: "共轭酸的酸常数" },
            c: { meaning: "盐浓度" },
        },
    },
    "chem.eq.hydrolysis": {
        name: "水解度",
        description: "盐的水解分数。",
        conditions: "弱酸强碱盐",
        variables: {
            h: { meaning: "水解度" },
            K: { meaning: "平衡常数" },
            c: { meaning: "盐浓度" },
        },
    },
    "chem.eq.molar-solubility": {
        name: "AB2 型盐的摩尔溶解度",
        description: "由溶度积求溶解度。",
        conditions: "AB₂ 的饱和溶液",
        variables: {
            s: { meaning: "摩尔溶解度" },
            K: { meaning: "溶度积" },
        },
    },
    "chem.eq.ionic-strength": {
        name: "离子强度",
        description: "溶液中电场的量度。",
        conditions: "电解质溶液",
        variables: {
            I: { meaning: "离子强度" },
            c: { meaning: "浓度" },
            z: { meaning: "电荷数" },
            i: { meaning: "离子索引" },
        },
    },
    "chem.eq.debye-huckel": {
        name: "德拜-休克尔极限定律",
        description: "低浓度下的平均活度系数。",
        conditions: "极稀电解质；25 °C",
        variables: {
            γ: { meaning: "平均活度系数" },
            A: { meaning: "德拜-休克尔常数" },
            z: { meaning: "电荷数" },
            I: { meaning: "离子强度" },
        },
    },
    "chem.eq.activity": {
        name: "活度",
        description: "某物种的有效浓度。",
        conditions: "真实溶液",
        variables: {
            a: { meaning: "活度" },
            γ: { meaning: "活度系数" },
            c: { meaning: "浓度" },
        },
    },
    "chem.eq.mean-activity": {
        name: "平均离子活度",
        description: "电解质的平均活度。",
        conditions: "强电解质",
        variables: {
            a: { meaning: "平均活度" },
            γ: { meaning: "平均活度系数" },
            m: { meaning: "平均质量摩尔浓度" },
        },
    },
    "chem.eq.kp-expression": {
        name: "由分压求 Kp",
        description: "压力形式的平衡常数。",
        conditions: "对平衡时的 aA + bB ⇌ cC + dD",
        variables: {
            K: { meaning: "平衡常数" },
            P: { meaning: "分压" },
            A: { meaning: "反应物 A" },
            B: { meaning: "反应物 B" },
            C: { meaning: "产物 C" },
            D: { meaning: "产物 D" },
            a: { meaning: "化学计量系数" },
            b: { meaning: "化学计量系数" },
            c: { meaning: "化学计量系数" },
            d: { meaning: "化学计量系数" },
        },
    },
    "chem.eq.buffer-capacity": {
        name: "缓冲容量",
        description: "缓冲溶液对 pH 变化的抵抗能力。",
        conditions: "缓冲区域",
        variables: {
            β: { meaning: "缓冲容量" },
            n: { meaning: "加入的强酸或强碱的量" },
            pH: { meaning: "pH 值" },
        },
    },
    "chem.electro.cell-potential": {
        name: "标准电池电势",
        description: "由标准电极电势求电池电动势。",
        conditions: "标准条件；原电池",
        variables: {
            E: { meaning: "标准电极电势" },
        },
    },
    "chem.electro.emf-k": {
        name: "标准电动势与平衡常数",
        description: "将电池电势与平衡常数联系起来。",
        conditions: "平衡时的可逆电池",
        variables: {
            E: { meaning: "标准电池电势" },
            R: { meaning: "气体常数" },
            T: { meaning: "温度" },
            n: { meaning: "转移的电子数" },
            F: { meaning: "法拉第常数" },
            K: { meaning: "平衡常数" },
        },
    },
    "chem.electro.nernst-25": {
        name: "25 °C 时的能斯特方程",
        description: "能斯特方程的实用形式。",
        conditions: "25 °C；可逆电池",
        variables: {
            E: { meaning: "电池电势" },
            n: { meaning: "转移的电子数" },
            Q: { meaning: "反应商" },
        },
    },
    "chem.electro.charge-current": {
        name: "由电流求电荷",
        description: "恒流下输送的电荷。",
        conditions: "恒定电流",
        variables: {
            Q: { meaning: "电荷" },
            I: { meaning: "电流" },
            t: { meaning: "时间" },
        },
    },
    "chem.electro.charge-moles": {
        name: "电荷与电子",
        description: "每摩尔电子所携带的电荷。",
        conditions: "定量电解",
        variables: {
            Q: { meaning: "电荷" },
            n: { meaning: "电子的物质的量" },
            F: { meaning: "法拉第常数" },
        },
    },
    "chem.electro.electrolysis-time": {
        name: "电解时间",
        description: "恒流下通过给定电荷所需的时间。",
        conditions: "恒定电流；电流效率 100 %",
        variables: {
            t: { meaning: "时间" },
            n: { meaning: "电子的物质的量" },
            F: { meaning: "法拉第常数" },
            I: { meaning: "电流" },
        },
    },
    "chem.electro.electric-work": {
        name: "电功",
        description: "电化学电池所做的功。",
        conditions: "可逆电池",
        variables: {
            W: { meaning: "电功" },
            n: { meaning: "转移的电子数" },
            F: { meaning: "法拉第常数" },
            E: { meaning: "电池电势" },
        },
    },
    "chem.electro.ionic-conductivity": {
        name: "由离子迁移率求电导率",
        description: "所有离子的贡献之和。",
        conditions: "稀电解质；完全解离",
        variables: {
            κ: { meaning: "电导率" },
            z: { meaning: "电荷数" },
            u: { meaning: "离子迁移率" },
            F: { meaning: "法拉第常数" },
            c: { meaning: "浓度" },
            i: { meaning: "离子索引" },
        },
    },
    "chem.electro.conductivity": {
        name: "电导率",
        description: "按电导池几何归一化的电导。",
        conditions: "均匀电场；完全解离的电解质",
        variables: {
            κ: { meaning: "电导率" },
            G: { meaning: "电导" },
            l: { meaning: "电极间距" },
            A: { meaning: "电极面积" },
        },
    },
    "chem.electro.molar-conductivity": {
        name: "摩尔电导率",
        description: "单位浓度的电导率。",
        conditions: "电解质溶液",
        variables: {
            Λ: { meaning: "摩尔电导率" },
            κ: { meaning: "电导率" },
            c: { meaning: "浓度" },
        },
    },
    "chem.electro.degree-dissociation-conductivity": {
        name: "由电导率求解离度",
        description: "弱电解质的解离分数。",
        conditions: "弱电解质；已知极限电导率",
        variables: {
            α: { meaning: "解离度" },
            Λ: { meaning: "摩尔电导率" },
        },
    },
    "chem.electro.kohlrausch": {
        name: "科尔劳施定律",
        description: "由离子值求极限摩尔电导率。",
        conditions: "无限稀释",
        variables: {
            Λ: { meaning: "极限摩尔电导率" },
            ν: { meaning: "每个化学式单位中的离子数" },
            λ: { meaning: "极限离子电导率" },
        },
    },
    "chem.electro.transport-number": {
        name: "迁移数",
        description: "阳离子所载电流的分数。",
        conditions: "二元电解质",
        variables: {
            t: { meaning: "迁移数" },
            λ: { meaning: "离子电导率" },
        },
    },
    "chem.electro.ionic-mobility": {
        name: "离子迁移率",
        description: "单位电场强度下的漂移速度。",
        conditions: "线性区间；稀溶液",
        variables: {
            u: { meaning: "离子迁移率" },
            v: { meaning: "漂移速度" },
            E: { meaning: "电场强度" },
        },
    },
    "chem.electro.power": {
        name: "电功率",
        description: "电池输出的功率。",
        conditions: "电流和电势恒定",
        variables: {
            P: { meaning: "功率" },
            I: { meaning: "电流" },
            E: { meaning: "电池电势" },
        },
    },
    "chem.electro.equivalent": {
        name: "电化学当量",
        description: "单位电荷沉积的质量。",
        conditions: "定量电解",
        variables: {
            k: { meaning: "电化学当量" },
            M: { meaning: "摩尔质量" },
            n: { meaning: "每个离子的电子数" },
            F: { meaning: "法拉第常数" },
        },
    },
    "chem.electro.faraday-efficiency": {
        name: "法拉第效率",
        description: "用于生成目标产物的电荷分数。",
        conditions: "可能存在竞争性电极反应",
        variables: {
            η: { meaning: "法拉第效率" },
            m: { meaning: "质量" },
        },
    },
    "chem.quant.planck-einstein": {
        name: "普朗克-爱因斯坦关系式",
        description: "由频率求光子能量。",
        conditions: "单个光子",
        variables: {
            E: { meaning: "能量" },
            h: { meaning: "普朗克常数" },
            ν: { meaning: "频率" },
        },
    },
    "chem.spec.molar-refraction": {
        name: "摩尔折射度",
        description: "洛伦兹-洛伦茨摩尔折射度。",
        conditions: "各向同性介质；钠 D 线",
        variables: {
            R: { meaning: "摩尔折射度" },
            n: { meaning: "折射率" },
            M: { meaning: "摩尔质量" },
            ρ: { meaning: "密度" },
        },
    },
    "chem.quant.hellmann-feynman": {
        name: "赫尔曼-费曼定理",
        description: "能量对参数的导数。",
        conditions: "精确归一化本征函数",
        variables: {
            E: { meaning: "能量" },
            λ: { meaning: "微扰参数" },
            ψ: { meaning: "波函数" },
            H: { meaning: "哈密顿算符" },
        },
    },
    "chem.quant.heisenberg": {
        name: "海森堡不确定性原理",
        description: "位置-动量弥散的下界。",
        conditions: "任意量子态",
        variables: {
            x: { meaning: "位置" },
            p: { meaning: "动量" },
        },
    },
    "chem.quant.hydrogen-degeneracy": {
        name: "氢原子能级的简并度",
        description: "第 n 层（含自旋）的轨道数。",
        conditions: "类氢原子；无外场",
        variables: {
            g: { meaning: "简并度" },
            n: { meaning: "主量子数" },
        },
    },
    "chem.quant.harmonic-oscillator": {
        name: "谐振子",
        description: "振动能级。",
        conditions: "抛物线势",
        variables: {
            E: { meaning: "能量" },
            n: { meaning: "振动量子数" },
            ω: { meaning: "角频率" },
        },
    },
    "chem.quant.rydberg": {
        name: "里德伯公式",
        description: "氢原子的发射波长。",
        conditions: "类氢原子；n₂ > n₁",
        variables: {
            λ: { meaning: "波长" },
            R: { meaning: "里德伯常数" },
            n: { meaning: "主量子数" },
        },
    },
    "chem.quant.bohr-radius": {
        name: "玻尔半径",
        description: "氢原子中最概然的电子半径。",
        conditions: "氢原子；非相对论",
        variables: {
            a: { meaning: "玻尔半径" },
            ε: { meaning: "真空介电常数" },
            m: { meaning: "电子质量" },
            e: { meaning: "元电荷" },
        },
    },
    "chem.quant.rotational-levels": {
        name: "刚性转子能级",
        description: "双原子分子的转动能级。",
        conditions: "刚性转子",
        variables: {
            E: { meaning: "能量" },
            I: { meaning: "转动惯量" },
            J: { meaning: "转动量子数" },
        },
    },
    "chem.quant.angular-momentum": {
        name: "轨道角动量",
        description: "轨道角动量的模平方。",
        conditions: "中心势",
        variables: {
            L: { meaning: "角动量" },
            l: { meaning: "角动量量子数" },
        },
    },
    "chem.quant.angular-z": {
        name: "角动量的 z 分量",
        description: "角动量在 z 轴上的投影。",
        conditions: "中心势；量子化投影",
        variables: {
            L: { meaning: "角动量" },
            m: { meaning: "磁量子数" },
        },
    },
    "chem.quant.kinetic-operator": {
        name: "动能算符",
        description: "动能的量子算符。",
        conditions: "位置表象",
        variables: {
            T: { meaning: "动能算符" },
            m: { meaning: "粒子质量" },
        },
    },
    "chem.quant.ehrenfest": {
        name: "埃伦费斯特定理",
        description: "期望值的演化。",
        conditions: "不显含时间的可观测量",
        variables: {
            A: { meaning: "可观测量" },
            t: { meaning: "时间" },
            H: { meaning: "哈密顿算符" },
        },
    },
    "chem.quant.expectation": {
        name: "期望值",
        description: "测量可观测量 A 的平均结果。",
        conditions: "归一化态",
        variables: {
            A: { meaning: "可观测量" },
            ψ: { meaning: "归一化波函数" },
        },
    },
    "chem.quant.normalization": {
        name: "波函数归一化",
        description: "总概率等于 1。",
        conditions: "束缚态",
        variables: {
            ψ: { meaning: "波函数" },
            τ: { meaning: "体积元" },
        },
    },
    "chem.quant.lcao": {
        name: "LCAO 分子轨道",
        description: "由原子轨道构成分子轨道。",
        conditions: "两个基函数",
        variables: {
            ψ: { meaning: "分子轨道" },
            c: { meaning: "系数" },
            φ: { meaning: "原子轨道" },
        },
    },
    "chem.quant.variational": {
        name: "变分原理",
        description: "试探能量从上方给出基态的上界。",
        conditions: "任意归一化试探波函数",
        variables: {
            E: { meaning: "能量" },
        },
    },
    "chem.quant.slater-determinant": {
        name: "斯莱特行列式",
        description: "反对称的多电子波函数。",
        conditions: "费米子；正交归一自旋轨道",
        variables: {
            Ψ: { meaning: "多电子波函数" },
            N: { meaning: "电子数" },
            χ: { meaning: "自旋轨道" },
            x: { meaning: "电子坐标" },
        },
    },
    "chem.quant.tunneling": {
        name: "隧穿概率",
        description: "穿过矩形势垒的透射。",
        conditions: "WKB 近似；厚势垒",
        variables: {
            T: { meaning: "透射概率" },
            κ: { meaning: "势垒内的衰减常数" },
            L: { meaning: "势垒宽度" },
        },
    },
    "chem.quant.photoelectric": {
        name: "光电效应",
        description: "逸出电子的动能。",
        conditions: "单个光子；金属表面",
        variables: {
            E: { meaning: "最大动能" },
            h: { meaning: "普朗克常数" },
            ν: { meaning: "光子频率" },
            Φ: { meaning: "逸出功" },
        },
    },
    "chem.quant.einstein-a-coefficient": {
        name: "爱因斯坦 A 系数",
        description: "由受激辐射系数求自发辐射。",
        conditions: "各向同性辐射场",
        variables: {
            A: { meaning: "自发辐射系数" },
            h: { meaning: "普朗克常数" },
            ν: { meaning: "跃迁频率" },
            c: { meaning: "光速" },
            B: { meaning: "受激辐射系数" },
        },
    },
    "chem.spec.beer-lambert": {
        name: "比尔-朗伯定律",
        description: "吸光度与浓度和光程成正比。",
        conditions: "稀溶液；单色光",
        variables: {
            A: { meaning: "吸光度" },
            ε: { meaning: "摩尔吸光系数" },
            c: { meaning: "浓度" },
            l: { meaning: "光程" },
        },
    },
    "chem.spec.transmittance": {
        name: "透射比",
        description: "透射光的分数。",
        conditions: "比尔-朗伯区间",
        variables: {
            T: { meaning: "透射比" },
            A: { meaning: "吸光度" },
        },
    },
    "chem.spec.absorbance": {
        name: "由光强求吸光度",
        description: "由入射光强和透射光强求吸光度。",
        conditions: "可忽略的散射",
        variables: {
            A: { meaning: "吸光度" },
            I: { meaning: "透射光强" },
            I_0: { meaning: "入射光强" },
        },
    },
    "chem.spec.wavenumber": {
        name: "波数",
        description: "波长的倒数。",
        conditions: "任意辐射",
        variables: {
            ν: { meaning: "波数" },
            λ: { meaning: "波长" },
        },
    },
    "chem.spec.frequency-wavelength": {
        name: "频率与波长",
        description: "电磁辐射的频率。",
        conditions: "真空或空气",
        variables: {
            ν: { meaning: "频率" },
            c: { meaning: "光速" },
            λ: { meaning: "波长" },
        },
    },
    "chem.spec.energy-wavenumber": {
        name: "由波数求能量",
        description: "用波数表示的光子能量。",
        conditions: "单个光子",
        variables: {
            E: { meaning: "能量" },
            h: { meaning: "普朗克常数" },
            c: { meaning: "光速" },
            ν: { meaning: "波数" },
        },
    },
    "chem.spec.rotational-constant": {
        name: "转动常数",
        description: "双原子分子的转动常数。",
        conditions: "刚性转子",
        variables: {
            B: { meaning: "转动常数" },
            h: { meaning: "普朗克常数" },
            I: { meaning: "转动惯量" },
            c: { meaning: "光速" },
        },
    },
    "chem.spec.rotational-spacing": {
        name: "转动谱线间距",
        description: "微波转动谱线的间距。",
        conditions: "刚性转子；微波区",
        variables: {
            ν: { meaning: "波数" },
            B: { meaning: "转动常数" },
        },
    },
    "chem.spec.vibrational-frequency": {
        name: "振动频率",
        description: "双原子分子的基频振动。",
        conditions: "谐振子",
        variables: {
            ν: { meaning: "振动波数" },
            c: { meaning: "光速" },
            k: { meaning: "力常数" },
            μ: { meaning: "约化质量" },
        },
    },
    "chem.quant.translational-partition": {
        name: "平动配分函数",
        description: "体积 V 中粒子的平动状态。",
        conditions: "理想气体；高温极限",
        variables: {
            q: { meaning: "配分函数" },
            m: { meaning: "粒子质量" },
            k: { meaning: "玻尔兹曼常数" },
            T: { meaning: "温度" },
            h: { meaning: "普朗克常数" },
            V: { meaning: "体积" },
        },
    },
    "chem.spec.nmr-shift": {
        name: "核磁共振化学位移",
        description: "以百万分之几表示的化学位移。",
        conditions: "参考物质，如 TMS",
        variables: {
            δ: { meaning: "化学位移" },
            ν: { meaning: "共振频率" },
        },
    },
    "chem.spec.larmor": {
        name: "拉莫尔频率",
        description: "磁场中的进动频率。",
        conditions: "孤立原子核",
        variables: {
            ν: { meaning: "拉莫尔频率" },
            γ: { meaning: "旋磁比" },
            B: { meaning: "磁通量密度" },
        },
    },
    "chem.spec.nmr-energy": {
        name: "核磁共振跃迁能量",
        description: "核自旋态之间的能级分裂。",
        conditions: "自旋 ½ 的原子核",
        variables: {
            E: { meaning: "能量" },
            γ: { meaning: "旋磁比" },
            B: { meaning: "磁通量密度" },
        },
    },
    "chem.spec.raman-shift": {
        name: "拉曼位移",
        description: "拉曼散射中的波数差。",
        conditions: "斯托克斯或反斯托克斯线",
        variables: {
            ν: { meaning: "波数" },
        },
    },
    "chem.spec.resolving-power": {
        name: "分辨本领",
        description: "分离相邻质量的能力。",
        conditions: "质谱法",
        variables: {
            R: { meaning: "分辨本领" },
            m: { meaning: "质荷比" },
        },
    },
    "chem.spec.quantum-yield": {
        name: "荧光量子产率",
        description: "每个吸收光子所发射的光子数。",
        conditions: "稳态激发；无猝灭",
        variables: {
            Φ: { meaning: "量子产率" },
            k: { meaning: "速率常数" },
        },
    },
    "chem.spec.stern-volmer": {
        name: "斯特恩-福尔默方程",
        description: "猝灭剂引起的荧光猝灭。",
        conditions: "动态猝灭；单一荧光团",
        variables: {
            I: { meaning: "荧光强度" },
            K: { meaning: "斯特恩-福尔默常数" },
            Q: { meaning: "猝灭剂浓度" },
        },
    },
    "chem.spec.anharmonic-oscillator": {
        name: "非谐振子",
        description: "莫尔斯型振动能级。",
        conditions: "双原子分子；莫尔斯势",
        variables: {
            E: { meaning: "能量" },
            ω: { meaning: "角频率" },
            v: { meaning: "振动量子数" },
            x: { meaning: "非谐性常数" },
        },
    },
    "chem.org.alkane-combustion": {
        name: "烷烃的完全燃烧",
        description: "饱和烃的配平燃烧反应。",
        conditions: "完全燃烧；氧气过量",
        variables: {
            n: { meaning: "碳原子数" },
        },
    },
    "chem.org.combustion-general": {
        name: "烃的燃烧",
        description: "一般配平燃烧方程式。",
        conditions: "完全燃烧",
        variables: {
            x: { meaning: "碳原子数" },
            y: { meaning: "氢原子数" },
        },
    },
    "chem.org.alcohol-combustion": {
        name: "伯醇的燃烧",
        description: "饱和醇的配平燃烧反应。",
        conditions: "完全燃烧",
        variables: {
            n: { meaning: "碳原子数" },
        },
    },
    "chem.org.esterification": {
        name: "费歇尔酯化",
        description: "酸催化的酯化反应。",
        conditions: "酸催化剂；平衡反应",
        variables: {
            R: { meaning: "烷基或酰基" },
        },
    },
    "chem.org.saponification": {
        name: "皂化",
        description: "酯的碱水解。",
        conditions: "碱水溶液；不可逆",
        variables: {
            R: { meaning: "烷基或酰基" },
        },
    },
    "chem.org.hydrogenation": {
        name: "烯烃的加氢",
        description: "氢对双键的加成。",
        conditions: "金属催化剂；顺式加成",
        variables: {
            n: { meaning: "碳原子数" },
        },
    },
    "chem.org.halogenation": {
        name: "烷烃的自由基卤代",
        description: "氢被卤素取代。",
        conditions: "紫外光；自由基链式反应",
        variables: {
            R: { meaning: "烷基" },
            X: { meaning: "卤素原子" },
        },
    },
    "chem.org.alcohol-oxidation": {
        name: "伯醇的氧化",
        description: "醛的形成。",
        conditions: "温和氧化剂；分离出醛",
        variables: {
            R: { meaning: "烷基" },
        },
    },
    "chem.org.aldehyde-oxidation": {
        name: "醛的氧化",
        description: "羧酸的形成。",
        conditions: "强氧化剂；酸性水溶液",
        variables: {
            R: { meaning: "烷基" },
        },
    },
    "chem.org.nitration": {
        name: "芳烃的硝化",
        description: "亲电芳香取代。",
        conditions: "混酸；硝鎓离子亲电试剂",
        variables: {
            Ar: { meaning: "芳基" },
        },
    },
    "chem.org.friedel-crafts": {
        name: "傅-克烷基化",
        description: "芳环的烷基化。",
        conditions: "路易斯酸催化剂；碳正离子中间体",
        variables: {
            Ar: { meaning: "芳基" },
            R: { meaning: "烷基" },
        },
    },
    "chem.org.grignard": {
        name: "格氏试剂对醛的加成",
        description: "碳碳键的形成。",
        conditions: "无水乙醚；随后酸性后处理",
        variables: {
            R: { meaning: "烷基" },
            X: { meaning: "卤素原子" },
        },
    },
    "chem.org.hydrohalogenation": {
        name: "烯烃的卤化氢加成",
        description: "卤化氢的加成。",
        conditions: "马尔科夫尼科夫区域化学",
        variables: {
            n: { meaning: "碳原子数" },
            X: { meaning: "卤素原子" },
        },
    },
    "chem.org.dehydration": {
        name: "醇的脱水",
        description: "脱水生成烯烃。",
        conditions: "强酸；加热",
        variables: {
            n: { meaning: "碳原子数" },
        },
    },
    "chem.org.neutralization": {
        name: "多元酸的中和",
        description: "完全的酸碱反应。",
        conditions: "强碱；完全中和",
        variables: {
            n: { meaning: "酸性质子数" },
            A: { meaning: "酸根阴离子" },
        },
    },
    "chem.org.amine-formation": {
        name: "由卤代烃生成胺",
        description: "氨的亲核取代。",
        conditions: "过量氨；S_N2",
        variables: {
            R: { meaning: "烷基" },
            X: { meaning: "卤素原子" },
        },
    },
    "chem.org.nitrile-hydrolysis": {
        name: "腈的水解",
        description: "腈转化为羧酸。",
        conditions: "酸性或碱性水解；加热",
        variables: {
            R: { meaning: "烷基" },
        },
    },
    "chem.org.polymerization": {
        name: "乙烯的加聚反应",
        description: "聚乙烯的形成。",
        conditions: "自由基或配位引发剂",
        variables: {
            n: { meaning: "聚合度" },
        },
    },
    "chem.org.cracking": {
        name: "热裂化",
        description: "将长链烷烃裂解为较短的烷烃。",
        conditions: "高温；自由基机理",
        variables: {
            n: { meaning: "反应物中的碳原子数" },
            m: { meaning: "烷烃产物中的碳原子数" },
        },
    },
    "chem.nuc.alpha-decay": {
        name: "α衰变",
        description: "α粒子的发射。",
        conditions: "重核素；A 和 Z 守恒",
        variables: {
            A: { meaning: "质量数" },
            Z: { meaning: "原子序数" },
            α: { meaning: "α粒子" },
        },
    },
    "chem.nuc.beta-minus": {
        name: "β⁻衰变",
        description: "中子转变为质子。",
        conditions: "富中子核素",
        variables: {
            A: { meaning: "质量数" },
            Z: { meaning: "原子序数" },
            ν: { meaning: "电子反中微子" },
        },
    },
    "chem.nuc.beta-plus": {
        name: "β⁺衰变",
        description: "质子转变为中子。",
        conditions: "富质子核素；要求 Q > 1.022 MeV",
        variables: {
            A: { meaning: "质量数" },
            Z: { meaning: "原子序数" },
            ν: { meaning: "电子中微子" },
        },
    },
    "chem.nuc.gamma-decay": {
        name: "γ衰变",
        description: "激发态原子核的去激发。",
        conditions: "激发态；A 和 Z 不变",
        variables: {
            A: { meaning: "质量数" },
            Z: { meaning: "原子序数" },
            γ: { meaning: "γ光子" },
        },
    },
    "chem.nuc.electron-capture": {
        name: "电子俘获",
        description: "内层电子被原子核俘获。",
        conditions: "与β⁺衰变竞争",
        variables: {
            A: { meaning: "质量数" },
            Z: { meaning: "原子序数" },
            ν: { meaning: "电子中微子" },
        },
    },
    "chem.nuc.alpha-energy": {
        name: "α粒子动能",
        description: "发射出的α粒子的动能。",
        conditions: "两体衰变；母核静止",
        variables: {
            E: { meaning: "α粒子动能" },
            Q: { meaning: "衰变的 Q 值" },
            A: { meaning: "母核的质量数" },
        },
    },
    "chem.nuc.radioactive-power": {
        name: "放射性功率",
        description: "放射源单位时间释放的能量。",
        conditions: "活度与衰变能恒定",
        variables: {
            P: { meaning: "功率" },
            A: { meaning: "活度" },
            E: { meaning: "每次衰变的能量" },
        },
    },
    "chem.nuc.mass-defect": {
        name: "质量亏损",
        description: "核子与原子核之间的质量差。",
        conditions: "孤立原子核；忽略结合能",
        variables: {
            m: { meaning: "核子质量" },
            Z: { meaning: "质子数" },
            N: { meaning: "中子数" },
            M: { meaning: "原子核质量" },
        },
    },
    "chem.nuc.binding-energy": {
        name: "核结合能",
        description: "由质量亏损求每核子结合能。",
        conditions: "静止的原子核",
        variables: {
            E: { meaning: "结合能" },
            A: { meaning: "质量数" },
            m: { meaning: "质量亏损" },
            c: { meaning: "光速" },
        },
    },
    "chem.nuc.q-value": {
        name: "核反应的 Q 值",
        description: "核反应中释放的能量。",
        conditions: "静止质量；放热反应 Q > 0",
        variables: {
            Q: { meaning: "Q 值" },
            m: { meaning: "质量" },
            c: { meaning: "光速" },
        },
    },
    "chem.nuc.pair-production-threshold": {
        name: "电子对产生阈能",
        description: "产生电子-正电子对所需的最小光子能量。",
        conditions: "重核场中的光子；1.022 MeV",
        variables: {
            E: { meaning: "阈能" },
            m: { meaning: "电子质量" },
            c: { meaning: "光速" },
        },
    },
    "chem.nuc.gamma-attenuation": {
        name: "γ射线衰减",
        description: "γ射线穿过物质时的强度。",
        conditions: "窄束几何",
        variables: {
            I: { meaning: "透射光强" },
            μ: { meaning: "线性衰减系数" },
            x: { meaning: "吸收体厚度" },
        },
    },
    "chem.nuc.half-value-layer": {
        name: "半值层",
        description: "使辐射强度减半的厚度。",
        conditions: "窄束几何",
        variables: {
            x: { meaning: "半值厚度" },
            μ: { meaning: "线性衰减系数" },
        },
    },
    "chem.nuc.equivalent-dose": {
        name: "当量剂量",
        description: "按辐射类型加权的生物剂量。",
        conditions: "辐射防护",
        variables: {
            H: { meaning: "当量剂量" },
            D: { meaning: "吸收剂量" },
            w: { meaning: "辐射权重因子" },
            R: { meaning: "辐射类型" },
        },
    },
    "chem.nuc.fusion-dt": {
        name: "氘-氚聚变",
        description: "托卡马克中的主要聚变反应。",
        conditions: "Q = 17.6 MeV；需要等离子体条件",
        variables: {
            E: { meaning: "释放的能量" },
        },
    },
    "chem.nuc.effective-half-life": {
        name: "有效半衰期",
        description: "综合物理衰变与生物清除。",
        conditions: "一级消除",
        variables: {
            t: { meaning: "半衰期" },
        },
    },
    "chem.nuc.specific-activity": {
        name: "比活度",
        description: "放射性核素单位质量的活度。",
        conditions: "无载体放射性核素",
        variables: {
            a: { meaning: "比活度" },
            λ: { meaning: "衰变常数" },
            N: { meaning: "阿伏伽德罗常数" },
            M: { meaning: "摩尔质量" },
        },
    },
};

export default { locale, formulas };
