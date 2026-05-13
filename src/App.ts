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
import { ChartRenderer } from "./graph/ChartRenderer.js";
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
        this.#theme.init();
        this.#render();
        const routes = this.#routes();
        this.#sidebar.setRoutes(routes);
        this.#router.init(routes, this.#mainContent);
    }

    #render(): void {
        this.#root.innerHTML = "";
        this.#root.appendChild(this.#topbar.render());
        const body = this.#renderer.el("div", { class: "app-body" });
        body.appendChild(this.#sidebar.render());
        this.#mainContent = this.#renderer.el("main", { class: "app-main" });
        body.appendChild(this.#mainContent);
        this.#root.appendChild(body);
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

        // Input card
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

        // Results
        const resultArea = ce("div", { class: "solve-result-area" });
        const resultContent = ce("div", { class: "solve-result-content" });

        solveBtn.addEventListener("click", () => {
            const expr = inputMgr.expression.trim();
            if (!expr) return;
            resultContent.innerHTML = "";
            const loading = ce("div", { class: "solve-loading" }, [
                ce("fluent-progress-ring"),
                ce("span", {}, ["Solving..."]),
            ]);
            resultContent.appendChild(loading);

            setTimeout(() => {
                const sol = solver.solve(expr);
                resultContent.innerHTML = "";

                if (sol.error) {
                    const errCard = ce("fluent-card", { class: "solve-answer-card" }, [
                        ce(
                            "div",
                            {
                                class: "solve-answer-label",
                                style: "color:var(--error-foreground-rest)",
                            },
                            ["Error"],
                        ),
                        ce("span", {}, [sol.error]),
                    ]);
                    resultContent.appendChild(errCard);
                    return;
                }

                // Primary result
                const answerCard = ce("fluent-card", { class: "solve-answer-card" });
                answerCard.appendChild(
                    ce("div", { class: "solve-answer-label" }, ["Simplified Form"]),
                );
                const answerMath = ce("div", { class: "solve-answer-math" });
                answerCard.appendChild(answerMath);
                resultContent.appendChild(answerCard);

                // Alternate
                if (sol.alternate) {
                    const altCard = ce("fluent-card", {
                        class: "solve-answer-card",
                        style: "margin-top:var(--spacing-xl)",
                    });
                    altCard.appendChild(
                        ce("div", { class: "solve-answer-label" }, [sol.alternate.label]),
                    );
                    const altMath = ce("div", { class: "solve-answer-math" });
                    altCard.appendChild(altMath);
                    const altRender = stepRenderer.render(
                        sol.alternate.steps,
                        sol.alternate.resultLatex,
                    );
                    const altResEl = altRender.querySelector(".step-renderer__result");
                    if (altResEl) {
                        altMath.append(...Array.from(altResEl.childNodes));
                        altResEl.remove();
                    }
                    const altSteps = altRender.querySelector(".step-renderer__list");
                    if (altSteps) {
                        altCard.appendChild(
                            ce("div", { class: "solve-steps-header" }, [
                                ce("span", { class: "solve-steps-title" }, [
                                    `${sol.alternate.label} Steps`,
                                ]),
                            ]),
                        );
                        altCard.appendChild(altSteps);
                    }
                    resultContent.appendChild(altCard);
                }

                // Steps
                if (sol.steps.length > 0) {
                    resultContent.appendChild(
                        ce("div", { class: "solve-steps-header" }, [
                            ce("span", { class: "solve-steps-title" }, ["Simplification Steps"]),
                            ce("span", { class: "solve-steps-count" }, [
                                `${sol.steps.length} steps`,
                            ]),
                        ]),
                    );
                    const stepsHTML = stepRenderer.render(sol.steps, sol.resultLatex || sol.latex);
                    const answerEl = stepsHTML.querySelector(".step-renderer__result");
                    if (answerEl) {
                        answerMath.append(...Array.from(answerEl.childNodes));
                        answerEl.remove();
                    }
                    const stepsList = stepsHTML.querySelector(".step-renderer__list");
                    if (stepsList) resultContent.appendChild(stepsList);
                }
            }, 50);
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
        const exprInput = ce("fluent-text-field", {
            placeholder: "f(x) = e.g. x^2, sin(x)",
            value: "x^2",
            style: "flex:1",
        });
        const plotBtn = ce("fluent-button", { appearance: "accent" }, ["Plot"]);
        controls.append(exprInput, plotBtn);
        const plotContainer = ce("div", { class: "graph-page__plot" });
        const engine = new GraphingEngine(plotContainer);
        plotBtn.addEventListener("click", () => {
            const exprs = (exprInput.getAttribute("value") || "")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
            if (exprs.length === 0) return;
            engine.plot({
                expressions: exprs,
                xRange: [-10, 10],
                yRange: [-10, 10],
                showGrid: true,
                showLabels: true,
            });
        });
        engine.plot({
            expressions: ["x^2"],
            xRange: [-10, 10],
            yRange: [-10, 10],
            showGrid: true,
            showLabels: true,
        });
        page.appendChild(controls);
        page.appendChild(plotContainer);
        container.appendChild(page);
    }

    #renderPractice(container: HTMLElement): void {
        container.innerHTML = "";
        const page = ce("div", { class: "practice-page" });
        const generator = new PracticeGenerator();

        const db = new IndexedDBManager("openmathsolver", 1, ["sessions", "preferences"]);
        const store = new PracticeStore(db);
        db.open();

        let session: PracticeSessionManager | null = null;
        let currentFeedback = "";
        const cats: SolverCategory[] = ["algebra", "arithmetic", "trigonometry", "calculus"];

        const setup = ce("div", { class: "practice-page__setup" });

        const diffSelect = ce("fluent-select");
        for (let i = 1; i <= 3; i++)
            diffSelect.appendChild(ce("fluent-option", { value: String(i) }, [`Difficulty ${i}`]));

        const countSelect = ce("fluent-select");
        for (const n of [5, 10, 15, 20])
            countSelect.appendChild(ce("fluent-option", { value: String(n) }, [`${n} problems`]));

        const startBtn = ce("fluent-button", { appearance: "accent" }, ["Start"]);
        setup.append(diffSelect, countSelect, startBtn);

        const content = ce("div", { class: "practice-page__content" });

        startBtn.addEventListener("click", () => {
            const diff = parseInt((diffSelect as HTMLSelectElement).value) as 1 | 2 | 3;
            const count = parseInt((countSelect as HTMLSelectElement).value);
            const problems = generator.generateBatch(cats, diff, count);
            session = new PracticeSessionManager(store);
            session.start(problems);
            currentFeedback = "";
            renderProblem();
        });

        const answerInput = ce("fluent-text-field", { placeholder: "Your answer" });
        const submitBtn = ce("fluent-button", { appearance: "accent" }, ["Check"]);

        const renderProblem = () => {
            content.innerHTML = "";
            if (!session || session.isComplete) {
                showResults();
                return;
            }
            const problem = session.currentProblem;
            if (!problem) return;

            const problemCard = ce("fluent-card", { class: "practice-page__problem" });
            problemCard.appendChild(
                ce("p", { class: "practice-page__question" }, [problem.question]),
            );

            if (currentFeedback) {
                const fb = ce(
                    "div",
                    {
                        class: `practice-page__feedback practice-page__feedback--${currentFeedback}`,
                    },
                    [currentFeedback === "correct" ? "Correct!" : `Answer: ${problem.answer}`],
                );
                problemCard.appendChild(fb);
            }

            const inputRow = ce("div", { class: "practice-page__answer-input" });
            (answerInput as HTMLInputElement).value = "";
            inputRow.append(answerInput, submitBtn);

            const progress = session.progress;
            problemCard.appendChild(
                ce("p", { class: "practice-page__progress" }, [
                    `Problem ${progress.current} of ${progress.total}`,
                ]),
            );
            problemCard.appendChild(inputRow);
            content.appendChild(problemCard);
        };

        const showResults = async () => {
            content.innerHTML = "";
            if (!session) return;
            await session.finish();
            const score = session.getScore();
            content.appendChild(
                ce("div", { class: "practice-page__score" }, [`${score.toFixed(0)}%`]),
            );
            content.appendChild(
                ce("p", { style: "text-align:center;margin-bottom:var(--spacing-l)" }, [
                    "Session complete!",
                ]),
            );

            const historyDiv = ce("div", { class: "practice-page__history" });
            store.getAll().then((sessions) => {
                for (const s of sessions.slice(-5).reverse()) {
                    historyDiv.appendChild(
                        ce("fluent-card", { class: "practice-page__history-item" }, [
                            ce("span", {}, [new Date(s.date).toLocaleDateString()]),
                            ce("span", {}, [
                                `${s.score.toFixed(0)}% (${s.problems.filter((p) => p.correct).length}/${s.problems.length})`,
                            ]),
                        ]),
                    );
                }
            });
            content.appendChild(
                ce("h3", { style: "margin-top:var(--spacing-l)" }, ["Recent Sessions"]),
            );
            content.appendChild(historyDiv);
            startBtn.textContent = "Start New Session";
        };

        submitBtn.addEventListener("click", () => {
            if (!session || session.isComplete) return;
            const correct = session.submitAnswer((answerInput as HTMLInputElement).value);
            currentFeedback = correct ? "correct" : "incorrect";
            setTimeout(() => {
                currentFeedback = "";
                renderProblem();
            }, 1500);
        });

        page.appendChild(setup);
        page.appendChild(content);
        container.appendChild(page);
    }

    #renderTools(container: HTMLElement): void {
        container.innerHTML = "";
        const page = ce("div", { class: "tools-page" });
        const converter = new UnitConverter();
        const triSolver = new TriangleSolver();
        const sysSolver = new SystemSolver();

        // Unit Converter
        const ucSection = ce("fluent-card", { class: "tools-page__section" });
        ucSection.appendChild(ce("h3", { class: "tools-page__section-title" }, ["Unit Converter"]));

        const catSelect = ce("fluent-select");
        for (const cat of UNIT_CATEGORIES)
            catSelect.appendChild(ce("fluent-option", { value: cat.name }, [cat.name]));

        const fromSelect = ce("fluent-select");
        const toSelect = ce("fluent-select");

        const convInput = ce("fluent-number-field", { value: "1", style: "width:120px" });
        const convResult = ce("div", {
            style: "padding:var(--spacing-m);font-size:18px;font-weight:600;color:var(--accent-fill-rest)",
        });

        const updateUnits = () => {
            const cat = UNIT_CATEGORIES.find(
                (c) => c.name === (catSelect as HTMLSelectElement).value,
            )!;
            fromSelect.innerHTML = "";
            toSelect.innerHTML = "";
            for (const u of cat.units) {
                fromSelect.appendChild(ce("fluent-option", { value: u.symbol }, [u.symbol]));
                toSelect.appendChild(ce("fluent-option", { value: u.symbol }, [u.symbol]));
            }
            if (cat.units.length > 1) (toSelect as HTMLSelectElement).selectedIndex = 1;
        };

        const doConvert = () => {
            const cat = UNIT_CATEGORIES.find(
                (c) => c.name === (catSelect as HTMLSelectElement).value,
            )!;
            const fromVal = (fromSelect as HTMLSelectElement).value;
            const toVal = (toSelect as HTMLSelectElement).value;
            const inputVal = parseFloat((convInput as HTMLInputElement).value) || 0;
            const r = converter.convert(cat, fromVal, toVal, inputVal);
            convResult.textContent = `${inputVal} ${fromVal} = ${parseFloat(r.toFixed(6))} ${toVal}`;
        };

        catSelect.addEventListener("change", () => {
            updateUnits();
            doConvert();
        });
        fromSelect.addEventListener("change", doConvert);
        toSelect.addEventListener("change", doConvert);
        convInput.addEventListener("input", doConvert);
        updateUnits();

        const convRow = ce("div", { class: "converter-row" });
        convRow.append(
            convInput,
            fromSelect,
            ce("span", { style: "font-size:1.25rem" }, ["→"]),
            toSelect,
            catSelect,
        );
        ucSection.appendChild(convRow);
        ucSection.appendChild(convResult);
        page.appendChild(ucSection);

        // Triangle Solver
        const triSection = ce("fluent-card", { class: "tools-page__section" });
        triSection.appendChild(
            ce("h3", { class: "tools-page__section-title" }, ["Triangle Solver"]),
        );

        const triGrid = ce("div", { class: "triangle-inputs" });
        const triInputs: Record<string, HTMLInputElement> = {};
        for (const field of ["sideA", "sideB", "sideC", "angleA", "angleB", "angleC"]) {
            const lbl = ce("label", { style: "font-size:12px;font-weight:500" }, [
                field.replace("side", "Side ").replace("angle", "Angle "),
            ]);
            const inp = ce("fluent-text-field", {
                type: "number",
                placeholder: "?",
                style: "width:100%",
            }) as unknown as HTMLInputElement;
            triInputs[field] = inp;
            const wrap = ce("div", { style: "display:flex;flex-direction:column;gap:4px" });
            wrap.append(lbl, inp);
            triGrid.appendChild(wrap);
        }
        triSection.appendChild(triGrid);

        const triSolveBtn = ce("fluent-button", { appearance: "accent" }, ["Solve Triangle"]);
        const triResult = ce("div", {
            style: "padding:var(--spacing-m) var(--spacing-l);margin-top:var(--spacing-m);border-left:4px solid var(--accent-fill-rest);border-radius:4px;line-height:1.7",
        });

        triSolveBtn.addEventListener("click", () => {
            const inp: Record<string, number | undefined> = {};
            for (const [k, v] of Object.entries(triInputs)) {
                const val = parseFloat(v.value);
                if (!isNaN(val)) inp[k] = val;
            }
            const sol = triSolver.solve(inp);
            triResult.innerHTML = `<b>Sides:</b> a=${sol.sideA.toFixed(2)}, b=${sol.sideB.toFixed(2)}, c=${sol.sideC.toFixed(2)}<br><b>Angles:</b> A=${sol.angleA.toFixed(2)}&deg;, B=${sol.angleB.toFixed(2)}&deg;, C=${sol.angleC.toFixed(2)}&deg;<br><b>Area:</b> ${sol.area.toFixed(2)}`;
        });
        triSection.appendChild(triSolveBtn);
        triSection.appendChild(triResult);
        page.appendChild(triSection);

        // System Solver
        const sysSection = ce("fluent-card", { class: "tools-page__section" });
        sysSection.appendChild(ce("h3", { class: "tools-page__section-title" }, ["System Solver"]));

        const sizeSelect = ce("fluent-select");
        sizeSelect.appendChild(ce("fluent-option", { value: "2" }, ["2x2 System"]));
        sizeSelect.appendChild(ce("fluent-option", { value: "3" }, ["3x3 System"]));
        sysSection.appendChild(sizeSelect);

        const sysEqs = ce("div", { style: "margin-top:var(--spacing-m)" });
        const sysSolveBtn = ce(
            "fluent-button",
            { appearance: "accent", style: "margin-top:var(--spacing-m)" },
            ["Solve System"],
        );
        const sysResult = ce("div", {
            style: "padding:var(--spacing-m) var(--spacing-l);margin-top:var(--spacing-m);border-left:4px solid var(--accent-fill-rest);border-radius:4px;line-height:1.7",
        });

        const buildSysInputs = () => {
            sysEqs.innerHTML = "";
            const n = parseInt((sizeSelect as HTMLSelectElement).value);
            for (let i = 0; i < n; i++) {
                const row = ce("div", { class: "system-input-row" });
                for (let j = 0; j < n; j++) {
                    const inp = ce("input", { type: "number", value: i === j ? "1" : "0" });
                    inp.dataset.row = String(i);
                    inp.dataset.col = String(j);
                    row.appendChild(inp);
                    row.appendChild(ce("span", {}, [j < n - 1 ? `x${j + 1} +` : `x${j + 1} =`]));
                }
                const constInp = ce("input", { type: "number", value: i === 0 ? "1" : "0" });
                constInp.dataset.row = String(i);
                constInp.dataset.const = "true";
                row.appendChild(constInp);
                sysEqs.appendChild(row);
            }
        };
        buildSysInputs();
        sizeSelect.addEventListener("change", buildSysInputs);

        sysSolveBtn.addEventListener("click", () => {
            const n = parseInt((sizeSelect as HTMLSelectElement).value);
            const coeffs: number[][] = [];
            const consts: number[] = [];
            for (let i = 0; i < n; i++) {
                coeffs.push([]);
                for (let j = 0; j < n; j++) {
                    const inp = sysEqs.querySelector(
                        `input[data-row="${i}"][data-col="${j}"]`,
                    ) as HTMLInputElement;
                    coeffs[i]!.push(parseFloat(inp?.value || "0"));
                }
                const cinp = sysEqs.querySelector(
                    `input[data-row="${i}"][data-const="true"]`,
                ) as HTMLInputElement;
                consts.push(parseFloat(cinp?.value || "0"));
            }
            const vars = Array.from({ length: n }, (_, i) => `x${i + 1}`);
            const sol = sysSolver.solve({
                coefficients: coeffs,
                constants: consts,
                variables: vars,
            });
            sysResult.innerHTML =
                Object.entries(sol.values)
                    .map(([k, v]) => `${k} = ${v.toFixed(4)}`)
                    .join("<br>") || "No unique solution";
        });

        sysSection.appendChild(sysEqs);
        sysSection.appendChild(sysSolveBtn);
        sysSection.appendChild(sysResult);
        page.appendChild(sysSection);

        container.appendChild(page);
    }
}
