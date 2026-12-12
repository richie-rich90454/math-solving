import { HashRouter } from "./router/HashRouter.js";
import { FluentUIRenderer } from "./ui/FluentUIRenderer.js";
import { ThemeManager } from "./ui/ThemeManager.js";
import { Sidebar } from "./ui/components/Sidebar.js";
import { TopBar } from "./ui/components/TopBar.js";
import { Icons } from "./ui/icons.js";
import { InputManager } from "./input/InputManager.js";
import { SolverEngine } from "./engine/SolverEngine.js";
import { StepRenderer } from "./engine/StepRenderer.js";
import { GraphingEngine } from "./graph/GraphingEngine.js";
import { PracticeGenerator } from "./practice/PracticeGenerator.js";
import { PracticeSessionManager } from "./practice/PracticeSession.js";
import { IndexedDBManager } from "./storage/IndexedDBManager.js";
import { PracticeStore } from "./storage/PracticeStore.js";
import { UnitConverter, UNIT_CATEGORIES } from "./tools/UnitConverter.js";
import { TriangleSolver } from "./tools/TriangleSolver.js";
import { SystemSolver } from "./tools/SystemSolver.js";
import type { RouteConfig, SolverCategory } from "./types/index.js";

const ce = (
    tag: string,
    attrs: Record<string, string> = {},
    children: (Node | string)[] = [],
): HTMLElement => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    for (const c of children) e.append(typeof c === "string" ? document.createTextNode(c) : c);
    return e;
};

function getFluValue(el: HTMLElement): string {
    const a = el as any;
    if (a.currentValue !== undefined) return String(a.currentValue);
    return el.getAttribute("value") || a.value || "";
}

function setFluValue(el: HTMLElement, value: string): void {
    const a = el as any;
    if (a.control && "value" in a.control) a.control.value = value;
    else if ("value" in a) a.value = value;
    el.setAttribute("value", value);
}

export class App {
    #router: HashRouter;
    #renderer: FluentUIRenderer;
    #theme: ThemeManager;
    #sidebar: Sidebar;
    #topbar: TopBar;
    #root: HTMLElement;
    #mainContent!: HTMLElement;

    constructor() {
        this.#root = document.querySelector("#app")!;
        this.#renderer = new FluentUIRenderer();
        this.#theme = new ThemeManager();
        this.#router = new HashRouter();
        this.#sidebar = new Sidebar(this.#router);
        this.#topbar = new TopBar(this.#sidebar, this.#theme);
    }

    init(): void {
        this.#render();
        const routes = this.#routes();
        this.#sidebar.setRoutes(routes);
        this.#router.init(routes, this.#mainContent);
    }

    #render(): void {
        this.#root.innerHTML = "";

        const provider = document.createElement("fluent-design-system-provider");
        provider.setAttribute("fill-color", "#ffffff");
        provider.setAttribute("accent-base-color", "#00A6A6");
        provider.setAttribute("style", "display:flex;flex-direction:column;height:100vh");
        this.#theme.init(provider);

        provider.appendChild(this.#topbar.render());
        const body = this.#renderer.el("div", { class: "app-body" });
        body.appendChild(this.#sidebar.render());
        this.#mainContent = this.#renderer.el("main", { class: "app-main" });
        body.appendChild(this.#mainContent);
        provider.appendChild(body);
        this.#root.appendChild(provider);
    }

    #routes(): RouteConfig[] {
        return [
            {
                path: "/solve",
                title: "Solve",
                icon: () => Icons.solve(),
                render: (c) => this.#renderSolve(c),
            },
            {
                path: "/graph",
                title: "Graph",
                icon: () => Icons.graph(),
                render: (c) => this.#renderGraph(c),
            },
            {
                path: "/practice",
                title: "Practice",
                icon: () => Icons.practice(),
                render: (c) => this.#renderPractice(c),
            },
            {
                path: "/tools",
                title: "Tools",
                icon: () => Icons.tools(),
                render: (c) => this.#renderTools(c),
            },
        ];
    }

    #renderSolve(container: HTMLElement): void {
        container.innerHTML = "";
        const solver = new SolverEngine();
        const stepRenderer = new StepRenderer();
        const page = ce("div", { class: "solve-layout" });

        const inputCard = ce("fluent-card", { class: "solve-input-card" });
        const inputSection = ce("div", { class: "solve-input-area" });
        const inputMgr = new InputManager(inputSection);
        inputMgr.render();
        inputCard.appendChild(inputSection);

        const actionBar = ce("div", { class: "solve-actions" });
        const solveBtn = ce("fluent-button", { appearance: "accent" }, ["Solve"]);
        const clearBtn = ce("fluent-button", { appearance: "outline" }, ["Clear"]);
        actionBar.append(solveBtn, clearBtn);
        inputCard.appendChild(actionBar);
        page.appendChild(inputCard);

        const resultArea = ce("div", { class: "solve-result-area" });
        const resultContent = ce("div", { class: "solve-result-content" });

        solveBtn.addEventListener("click", () => {
            const expr = inputMgr.expression.trim();
            if (!expr) return;
            resultContent.innerHTML = "";
            resultContent.appendChild(
                ce("div", { class: "solve-loading" }, [
                    ce("fluent-progress-ring"),
                    ce("span", {}, ["Solving..."]),
                ]),
            );
            (() => {
                let sol;
                try {
                    sol = solver.solve(expr);
                } catch (e) {
                    resultContent.innerHTML = "";
                    resultContent.appendChild(
                        ce("fluent-card", { class: "solve-answer-card" }, [
                            ce(
                                "div",
                                {
                                    class: "solve-answer-label",
                                    style: "color:var(--error-foreground-rest)",
                                },
                                ["Error"],
                            ),
                            ce("span", { style: "color:var(--neutral-foreground-1)" }, [String(e)]),
                        ]),
                    );
                    return;
                }
                resultContent.innerHTML = "";
                if (sol.error) {
                    resultContent.appendChild(
                        ce("fluent-card", { class: "solve-answer-card" }, [
                            ce(
                                "div",
                                {
                                    class: "solve-answer-label",
                                    style: "color:var(--error-foreground-rest)",
                                },
                                ["Error"],
                            ),
                            ce("span", { style: "color:var(--neutral-foreground-1)" }, [sol.error]),
                        ]),
                    );
                    return;
                }
                const answerCard = ce("fluent-card", { class: "solve-answer-card" });
                answerCard.appendChild(
                    ce("div", { class: "solve-answer-label" }, ["Simplified Form"]),
                );
                const answerMath = ce("div", { class: "solve-answer-math" });
                answerCard.appendChild(answerMath);
                resultContent.appendChild(answerCard);

                if (sol.alternate) {
                    const altCard = ce("fluent-card", {
                        class: "solve-answer-card",
                        style: "margin-top:24px",
                    });
                    altCard.appendChild(
                        ce("div", { class: "solve-answer-label" }, [sol.alternate.label]),
                    );
                    const altMath = ce("div", { class: "solve-answer-math" });
                    altCard.appendChild(altMath);
                    const altR = stepRenderer.render(
                        sol.alternate.steps,
                        sol.alternate.resultLatex,
                    );
                    const ae = altR.querySelector(".step-renderer__result");
                    if (ae) {
                        altMath.append(...Array.from(ae.childNodes));
                        ae.remove();
                    }
                    const as = altR.querySelector(".step-renderer__list");
                    if (as) {
                        altCard.appendChild(
                            ce("div", { class: "solve-steps-header" }, [
                                ce("span", { class: "solve-steps-title" }, ["Solutions Steps"]),
                            ]),
                        );
                        altCard.appendChild(as);
                    }
                    resultContent.appendChild(altCard);
                }

                if (sol.steps.length > 0) {
                    resultContent.appendChild(
                        ce("div", { class: "solve-steps-header" }, [
                            ce("span", { class: "solve-steps-title" }, ["Simplification Steps"]),
                            ce("span", { class: "solve-steps-count" }, [
                                `${sol.steps.length} steps`,
                            ]),
                        ]),
                    );
                    const sh = stepRenderer.render(sol.steps, sol.resultLatex || sol.latex);
                    const ae2 = sh.querySelector(".step-renderer__result");
                    if (ae2) {
                        answerMath.append(...Array.from(ae2.childNodes));
                        ae2.remove();
                    }
                    const sl = sh.querySelector(".step-renderer__list");
                    if (sl) resultContent.appendChild(sl);
                }
            })();
        });

        clearBtn.addEventListener("click", () => {
            inputMgr.setExpression("");
            resultContent.innerHTML = "";
        });
        inputMgr.onChange(() => {
            resultContent.innerHTML = "";
        });
        page.appendChild(resultArea);
        resultArea.appendChild(resultContent);
        container.appendChild(page);
    }

    #renderGraph(container: HTMLElement): void {
        container.innerHTML = "";
        const page = ce("div", { class: "graph-page" });
        const controls = ce("div", { class: "graph-page__controls" });
        const exprInput = document.createElement("input");
        exprInput.setAttribute("type", "text");
        exprInput.setAttribute("placeholder", "f(x) = e.g. x^2, sin(x)");
        exprInput.value = "x^2";
        exprInput.style.cssText =
            "flex:1;padding:6px 12px;border:1px solid var(--neutral-stroke-layer-1);border-radius:6px;font-size:14px;font-family:var(--body-font);background:var(--neutral-fill-input-rest);color:var(--neutral-foreground-1);outline:none";
        const plotBtn = ce("fluent-button", { appearance: "accent" }, ["Plot"]);
        controls.append(exprInput, plotBtn);

        const pc = ce("div", { class: "graph-page__plot" });
        const engine = new GraphingEngine(pc);

        page.appendChild(controls);
        page.appendChild(pc);
        container.appendChild(page);

        engine.plot({
            expressions: ["x^2"],
            xRange: [-10, 10],
            yRange: [-10, 10],
            showGrid: true,
            showLabels: true,
        });

        plotBtn.addEventListener("click", () => {
            const val = exprInput.value || "x^2";
            const exprs = val
                .split(",")
                .map((s: string) => s.trim())
                .filter(Boolean);
            if (exprs.length > 0)
                engine.plot({
                    expressions: exprs,
                    xRange: [-10, 10],
                    yRange: [-10, 10],
                    showGrid: true,
                    showLabels: true,
                });
        });
    }

    async #renderPractice(container: HTMLElement): Promise<void> {
        container.innerHTML = "";
        const page = ce("div", { class: "practice-page" });
        const generator = new PracticeGenerator();
        const db = new IndexedDBManager("openmathsolver", 1, ["sessions", "preferences"]);
        const store = new PracticeStore(db);
        let storageError = "";
        try {
            await db.open();
        } catch (e) {
            storageError = String(e);
        }
        let session: PracticeSessionManager | null = null;
        let fb = "";
        const cats: SolverCategory[] = ["algebra", "arithmetic", "trigonometry", "calculus"];

        const setup = ce("div", { class: "practice-page__setup" });
        const ds = ce("fluent-select");
        for (let i = 1; i <= 3; i++)
            ds.appendChild(ce("fluent-option", { value: String(i) }, [`Difficulty ${i}`]));
        const cs = ce("fluent-select");
        for (const n of [5, 10, 15, 20])
            cs.appendChild(ce("fluent-option", { value: String(n) }, [`${n} problems`]));
        const sBtn = ce("fluent-button", { appearance: "accent" }, ["Start"]);
        setup.append(ds, cs, sBtn);
        const content = ce("div", { class: "practice-page__content" });
        if (storageError) {
            content.appendChild(
                ce("p", { class: "practice-page__feedback practice-page__feedback--incorrect" }, [
                    "Storage is unavailable. Practice results will not be saved.",
                ]),
            );
        }
        const aInp = ce("fluent-text-field", { placeholder: "Your answer" });
        const subBtn = ce("fluent-button", { appearance: "accent" }, ["Check"]);

        sBtn.addEventListener("click", () => {
            const d = parseInt(getFluValue(ds)) as 1 | 2 | 3;
            const c = parseInt(getFluValue(cs));
            session = new PracticeSessionManager(store);
            session.start(generator.generateBatch(cats, d, c));
            fb = "";
            rp();
        });

        const rp = () => {
            content.innerHTML = "";
            if (!session || session.isComplete) {
                sr();
                return;
            }
            const p = session.currentProblem;
            if (!p) return;
            const card = ce("fluent-card", { class: "practice-page__problem" });
            card.appendChild(ce("p", { class: "practice-page__question" }, [p.question]));
            if (fb)
                card.appendChild(
                    ce("div", { class: `practice-page__feedback practice-page__feedback--${fb}` }, [
                        fb === "correct" ? "Correct!" : `Answer: ${p.answer}`,
                    ]),
                );
            const ir = ce("div", { class: "practice-page__answer-input" });
            setFluValue(aInp, "");
            ir.append(aInp, subBtn);
            const pg = session.progress;
            card.appendChild(
                ce("p", { class: "practice-page__progress" }, [
                    `Problem ${pg.current} of ${pg.total}`,
                ]),
            );
            card.appendChild(ir);
            content.appendChild(card);
        };

        const sr = async () => {
            content.innerHTML = "";
            if (!session) return;
            try {
                await session.finish();
            } catch {
                content.appendChild(
                    ce("p", { class: "practice-page__feedback practice-page__feedback--incorrect" }, [
                        "This session could not be saved.",
                    ]),
                );
            }
            const sc = session.getScore();
            content.appendChild(
                ce("div", { class: "practice-page__score" }, [`${sc.toFixed(0)}%`]),
            );
            content.appendChild(
                ce(
                    "p",
                    {
                        style: "text-align:center;margin-bottom:16px;color:var(--neutral-foreground-1)",
                    },
                    ["Session complete!"],
                ),
            );
            const hd = ce("div", { class: "practice-page__history" });
            store
                .getAll()
                .then((ss) => {
                    for (const s of ss.slice(-5).reverse()) {
                        hd.appendChild(
                            ce("fluent-card", { class: "practice-page__history-item" }, [
                                ce("span", {}, [new Date(s.date).toLocaleDateString()]),
                                ce("span", {}, [
                                    `${s.score.toFixed(0)}% (${s.problems.filter((x) => x.correct).length}/${s.problems.length})`,
                                ]),
                            ]),
                        );
                    }
                })
                .catch(() => {
                    hd.textContent = "Session history is unavailable.";
                });
            content.appendChild(
                ce("h3", { style: "margin-top:16px;color:var(--neutral-foreground-1)" }, [
                    "Recent Sessions",
                ]),
            );
            content.appendChild(hd);
            sBtn.textContent = "Start New Session";
        };

        subBtn.addEventListener("click", () => {
            if (!session || session.isComplete) return;
            const ok = session.submitAnswer(getFluValue(aInp));
            fb = ok ? "correct" : "incorrect";
            setTimeout(() => {
                fb = "";
                rp();
            }, 1500);
        });

        page.appendChild(setup);
        page.appendChild(content);
        container.appendChild(page);
    }

    #renderTools(container: HTMLElement): void {
        container.innerHTML = "";
        const page = ce("div", { class: "tools-page" });
        const cvt = new UnitConverter();
        const ts = new TriangleSolver();
        const ss = new SystemSolver();

        const inpStyle =
            "padding:6px 12px;border:1px solid var(--neutral-stroke-layer-1);border-radius:6px;font-size:14px;font-family:var(--body-font);background:var(--neutral-fill-input-rest);color:var(--neutral-foreground-1);outline:none";
        const selStyle =
            "padding:6px 12px;border:1px solid var(--neutral-stroke-layer-1);border-radius:6px;font-size:14px;font-family:var(--body-font);background:var(--neutral-fill-input-rest);color:var(--neutral-foreground-1);cursor:pointer";

        // Converter
        const uc = ce("fluent-card", { class: "tools-page__section" });
        uc.appendChild(ce("h3", { class: "tools-page__section-title" }, ["Unit Converter"]));

        const catS = document.createElement("select");
        catS.style.cssText = selStyle;
        for (const c of UNIT_CATEGORIES) {
            const o = document.createElement("option");
            o.value = c.name;
            o.textContent = c.name;
            catS.appendChild(o);
        }

        const fromS = document.createElement("select");
        fromS.style.cssText = selStyle;
        const toS = document.createElement("select");
        toS.style.cssText = selStyle;

        const cvIn = document.createElement("input");
        cvIn.type = "number";
        cvIn.value = "1";
        cvIn.style.cssText = inpStyle + ";width:120px";

        const cvR = ce("div", {
            style: "padding:12px 16px;font-size:18px;font-weight:600;color:var(--accent-fill-rest);margin-top:12px",
        });

        const upd = () => {
            const cat = UNIT_CATEGORIES.find((c) => c.name === catS.value)!;
            fromS.innerHTML = "";
            toS.innerHTML = "";
            for (const u of cat.units) {
                const o1 = document.createElement("option");
                o1.value = u.symbol;
                o1.textContent = u.symbol;
                fromS.appendChild(o1);
                const o2 = document.createElement("option");
                o2.value = u.symbol;
                o2.textContent = u.symbol;
                toS.appendChild(o2);
            }
            if (cat.units.length > 1) toS.value = cat.units[1]!.symbol;
        };

        const dc = () => {
            const cat = UNIT_CATEGORIES.find((c) => c.name === catS.value)!;
            const r = cvt.convert(cat, fromS.value, toS.value, parseFloat(cvIn.value) || 0);
            cvR.textContent = `${parseFloat(cvIn.value) || 0} ${fromS.value} = ${parseFloat(r.toFixed(6))} ${toS.value}`;
        };

        catS.addEventListener("change", () => {
            upd();
            dc();
        });
        fromS.addEventListener("change", dc);
        toS.addEventListener("change", dc);
        cvIn.addEventListener("input", dc);
        upd();

        const cr = ce("div", { class: "converter-row" });
        cr.append(
            cvIn,
            fromS,
            ce(
                "span",
                { style: "font-size:1.25rem;color:var(--neutral-foreground-1);margin:0 4px" },
                ["\u2192"],
            ),
            toS,
            catS,
        );
        uc.appendChild(cr);
        uc.appendChild(cvR);
        page.appendChild(uc);

        // Triangle
        const tri = ce("fluent-card", { class: "tools-page__section" });
        tri.appendChild(ce("h3", { class: "tools-page__section-title" }, ["Triangle Solver"]));
        const tg = ce("div", { class: "triangle-inputs" });
        const te: Record<string, HTMLInputElement> = {};
        for (const f of ["sideA", "sideB", "sideC", "angleA", "angleB", "angleC"]) {
            const l = document.createElement("label");
            l.style.cssText = "font-size:12px;font-weight:500;color:var(--neutral-foreground-hint)";
            l.textContent = f.replace("side", "Side ").replace("angle", "Angle ");
            const inp = document.createElement("input");
            inp.type = "number";
            inp.placeholder = "?";
            inp.style.cssText = inpStyle + ";width:100%";
            te[f] = inp;
            const w = ce("div", { style: "display:flex;flex-direction:column;gap:4px" });
            w.append(l, inp);
            tg.appendChild(w);
        }
        tri.appendChild(tg);
        const tsb = ce("fluent-button", { appearance: "accent" }, ["Solve Triangle"]);
        const tr = ce("div", {
            style: "padding:12px 16px;margin-top:12px;border-left:4px solid var(--accent-fill-rest);border-radius:4px;line-height:1.7;color:var(--neutral-foreground-1)",
        });
        tsb.addEventListener("click", () => {
            const inp: Record<string, number | undefined> = {};
            for (const [k, v] of Object.entries(te)) {
                const val = parseFloat(v.value);
                if (!isNaN(val)) inp[k] = val;
            }
            const sol = ts.solve(inp);
            if (sol.error) {
                tr.textContent = sol.error;
                return;
            }
            tr.innerHTML =
                `<b>Sides:</b> a=${sol.sideA.toFixed(2)}, b=${sol.sideB.toFixed(2)}, c=${sol.sideC.toFixed(2)}<br><b>Angles:</b> A=${sol.angleA.toFixed(2)}&deg;, B=${sol.angleB.toFixed(2)}&deg;, C=${sol.angleC.toFixed(2)}&deg;<br><b>Area:</b> ${sol.area.toFixed(2)}` +
                sol.steps.map((s) => `<div>${s}</div>`).join("");
        });
        tri.appendChild(tsb);
        tri.appendChild(tr);
        page.appendChild(tri);

        // System
        const sy = ce("fluent-card", { class: "tools-page__section" });
        sy.appendChild(ce("h3", { class: "tools-page__section-title" }, ["System Solver"]));
        const szS = document.createElement("select");
        szS.style.cssText = selStyle;
        ["2", "3"].forEach((v) => {
            const o = document.createElement("option");
            o.value = v;
            o.textContent = v + "x" + v + " System";
            szS.appendChild(o);
        });
        sy.appendChild(szS);
        const se = ce("div", { style: "margin-top:12px" });
        const syb = ce("fluent-button", { appearance: "accent", style: "margin-top:12px" }, [
            "Solve System",
        ]);
        const srr = ce("div", {
            style: "padding:12px 16px;margin-top:12px;border-left:4px solid var(--accent-fill-rest);border-radius:4px;line-height:1.7;color:var(--neutral-foreground-1)",
        });

        const bs = () => {
            se.innerHTML = "";
            const n = parseInt(szS.value);
            for (let i = 0; i < n; i++) {
                const row = ce("div", { class: "system-input-row" });
                for (let j = 0; j < n; j++) {
                    const inp = document.createElement("input");
                    inp.type = "number";
                    inp.value = i === j ? "1" : "0";
                    inp.dataset.row = String(i);
                    inp.dataset.col = String(j);
                    inp.style.cssText = inpStyle + ";width:60px;text-align:center";
                    row.appendChild(inp);
                    row.appendChild(ce("span", {}, [j < n - 1 ? `x${j + 1} +` : `x${j + 1} =`]));
                }
                const ci = document.createElement("input");
                ci.type = "number";
                ci.value = i === 0 ? "1" : "0";
                ci.dataset.row = String(i);
                ci.dataset.const = "true";
                ci.style.cssText = inpStyle + ";width:60px;text-align:center";
                row.appendChild(ci);
                se.appendChild(row);
            }
        };
        bs();
        szS.addEventListener("change", bs);
        syb.addEventListener("click", () => {
            const n = parseInt(szS.value);
            const coeffs: number[][] = [];
            const consts: number[] = [];
            for (let i = 0; i < n; i++) {
                coeffs.push([]);
                for (let j = 0; j < n; j++) {
                    const inp = se.querySelector(
                        `input[data-row="${i}"][data-col="${j}"]`,
                    ) as HTMLInputElement;
                    coeffs[i]!.push(parseFloat(inp?.value || "0"));
                }
                const ci = se.querySelector(
                    `input[data-row="${i}"][data-const="true"]`,
                ) as HTMLInputElement;
                consts.push(parseFloat(ci?.value || "0"));
            }
            const vs = Array.from({ length: n }, (_, i) => `x${i + 1}`);
            const sol = ss.solve({ coefficients: coeffs, constants: consts, variables: vs });
            srr.innerHTML =
                (Object.entries(sol.values)
                    .map(([k, v]) => `${k} = ${v.toFixed(4)}`)
                    .join("<br>") || "No unique solution") +
                sol.steps.map((s) => `<div>${s}</div>`).join("");
        });

        sy.appendChild(se);
        sy.appendChild(syb);
        sy.appendChild(srr);
        page.appendChild(sy);

        container.appendChild(page);
    }
}
