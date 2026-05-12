import { HashRouter } from "./router/HashRouter.js";
import { FluentUIRenderer } from "./ui/FluentUIRenderer.js";
import { ThemeManager } from "./ui/ThemeManager.js";
import { Sidebar } from "./ui/components/Sidebar.js";
import { TopBar } from "./ui/components/TopBar.js";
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
        this.#topbar = new TopBar(this.#sidebar);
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
            { path: "/solve", title: "Solve", icon: "📐", render: (c) => this.#renderSolve(c) },
            { path: "/graph", title: "Graph", icon: "📈", render: (c) => this.#renderGraph(c) },
            {
                path: "/practice",
                title: "Practice",
                icon: "📝",
                render: (c) => this.#renderPractice(c),
            },
            { path: "/tools", title: "Tools", icon: "🔧", render: (c) => this.#renderTools(c) },
        ];
    }

    #renderSolve(container: HTMLElement): void {
        const r = new FluentUIRenderer();
        container.innerHTML = "";
        const solver = new SolverEngine();
        const stepRenderer = new StepRenderer();

        const page = r.el("div", { class: "solve-layout" });

        // --- Input Section (Microsoft Math Solver style) ---
        const inputCard = r.el("div", { class: "solve-input-card" });
        const inputSection = r.el("div", { class: "solve-input-area" });
        const inputMgr = new InputManager(inputSection);
        inputMgr.render();
        inputCard.appendChild(inputSection);

        const actionBar = r.el("div", { class: "solve-actions" });
        const solveBtn = r.el("button", { class: "ms-solve-btn" }, ["Solve"]);
        const clearBtn = r.el("button", { class: "ms-action-btn ms-action-btn--subtle" }, [
            "Clear",
        ]);

        actionBar.append(solveBtn, clearBtn);
        inputCard.appendChild(actionBar);
        page.appendChild(inputCard);

        // --- Results Section ---
        const resultArea = r.el("div", { class: "solve-result-area" });
        const resultContent = r.el("div", { class: "solve-result-content" });

        solveBtn.addEventListener("click", () => {
            const expr = inputMgr.expression.trim();
            if (!expr) return;
            resultContent.innerHTML = "";
            const loading = r.el("div", { class: "solve-loading" }, [
                r.el("div", { class: "fluent-progress__track" }, [
                    r.el("div", { class: "fluent-progress__bar" }),
                ]),
                r.el("span", {}, ["Solving..."]),
            ]);
            resultContent.appendChild(loading);

            setTimeout(() => {
                const sol = solver.solve(expr);
                resultContent.innerHTML = "";

                if (sol.error) {
                    const errCard = r.el("div", {
                        class: "solve-answer-card",
                        style: "border-color:var(--semantic-error)",
                    });
                    errCard.appendChild(
                        r.el(
                            "div",
                            { class: "solve-answer-label", style: "color:var(--semantic-error)" },
                            ["Error"],
                        ),
                    );
                    errCard.appendChild(r.el("span", {}, [sol.error]));
                    resultContent.appendChild(errCard);
                    return;
                }

                // Primary result card
                const answerCard = r.el("div", { class: "solve-answer-card" });
                answerCard.appendChild(
                    r.el("div", { class: "solve-answer-label" }, ["Simplified Form"]),
                );
                const answerMath = r.el("div", { class: "solve-answer-math" });
                answerCard.appendChild(answerMath);
                resultContent.appendChild(answerCard);

                // Alternate result (solved)
                if (sol.alternate) {
                    const altCard = r.el("div", {
                        class: "solve-answer-card",
                        style: "border-color:var(--accent-base);margin-top:var(--spacing-l)",
                    });
                    altCard.appendChild(
                        r.el("div", { class: "solve-answer-label" }, [sol.alternate.label]),
                    );
                    const altMath = r.el("div", { class: "solve-answer-math" });
                    altCard.appendChild(altMath);
                    const altRender = stepRenderer.render(
                        sol.alternate.steps,
                        sol.alternate.resultLatex,
                    );
                    const altResEl = altRender.querySelector(".step-renderer__result");
                    if (altResEl) {
                        altMath.innerHTML = "";
                        altMath.append(...Array.from(altResEl.childNodes));
                        altResEl.remove();
                    }
                    const altSteps = altRender.querySelector(".step-renderer__list");
                    if (altSteps) {
                        const altHeader = r.el("div", { class: "solve-steps-header" }, [
                            r.el("span", { class: "solve-steps-title" }, [
                                sol.alternate.label + " Steps",
                            ]),
                        ]);
                        altCard.appendChild(altHeader);
                        altCard.appendChild(altSteps);
                    }
                    resultContent.appendChild(altCard);
                }

                // Steps
                if (sol.steps.length > 0) {
                    const stepsHeader = r.el("div", { class: "solve-steps-header" }, [
                        r.el("span", { class: "solve-steps-title" }, ["Simplification Steps"]),
                        r.el("span", { class: "solve-steps-count" }, [`${sol.steps.length} steps`]),
                    ]);
                    resultContent.appendChild(stepsHeader);

                    const stepsHTML = stepRenderer.render(sol.steps, sol.resultLatex || sol.latex);
                    const answerEl = stepsHTML.querySelector(".step-renderer__result");
                    if (answerEl) {
                        answerMath.innerHTML = "";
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
        const r = new FluentUIRenderer();
        container.innerHTML = "";
        const page = r.el("div", { class: "graph-page" });
        const controls = r.el("div", { class: "graph-page__controls" });
        const exprInput = r.el("input", {
            class: "fluent-textfield__input",
            placeholder: "f(x) = e.g. x^2, sin(x)",
            value: "x^2",
        }) as HTMLInputElement;
        exprInput.style.flex = "1";
        const plotBtn = r.el(
            "button",
            { class: "fluent-btn fluent-btn--primary fluent-btn--medium" },
            ["Plot"],
        );
        controls.append(exprInput, plotBtn);
        const plotContainer = r.el("div", { class: "graph-page__plot" });
        const engine = new GraphingEngine(plotContainer);
        plotBtn.addEventListener("click", () => {
            const exprs = exprInput.value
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
        const r = new FluentUIRenderer();
        container.innerHTML = "";
        const page = r.el("div", { class: "practice-page" });
        const generator = new PracticeGenerator();

        const db = new IndexedDBManager("openmathsolver", 1, ["sessions", "preferences"]);
        const store = new PracticeStore(db);
        db.open();

        let session: PracticeSessionManager | null = null;
        let currentFeedback = "";
        const cats: SolverCategory[] = ["algebra", "arithmetic", "trigonometry", "calculus"];

        const setup = r.el("div", { class: "practice-page__setup" });
        const diffSelect = r.el("select", { class: "fluent-dropdown__select" });
        for (let i = 1; i <= 3; i++) {
            const o = r.el("option", { value: String(i) }, [`Difficulty ${i}`]);
            diffSelect.appendChild(o);
        }
        const countSelect = r.el("select", { class: "fluent-dropdown__select" });
        for (const n of [5, 10, 15, 20]) {
            const o = r.el("option", { value: String(n) }, [`${n} problems`]);
            countSelect.appendChild(o);
        }
        const startBtn = r.el(
            "button",
            { class: "fluent-btn fluent-btn--primary fluent-btn--medium" },
            ["Start"],
        );
        setup.append(diffSelect, countSelect, startBtn);

        const content = r.el("div", { class: "practice-page__content" });

        startBtn.addEventListener("click", () => {
            const diff = parseInt((diffSelect as HTMLSelectElement).value) as 1 | 2 | 3;
            const count = parseInt((countSelect as HTMLSelectElement).value);
            const problems = generator.generateBatch(cats, diff, count);
            session = new PracticeSessionManager(store);
            session.start(problems);
            currentFeedback = "";
            renderProblem();
        });

        const answerInput = r.el("input", {
            class: "fluent-textfield__input",
            placeholder: "Your answer",
        }) as HTMLInputElement;
        const submitBtn = r.el(
            "button",
            { class: "fluent-btn fluent-btn--primary fluent-btn--medium" },
            ["Check"],
        );

        const renderProblem = () => {
            content.innerHTML = "";
            if (!session || session.isComplete) {
                showResults();
                return;
            }
            const problem = session.currentProblem;
            if (!problem) return;
            const problemCard = r.el("div", { class: "practice-page__problem" });
            problemCard.appendChild(
                r.el("p", { class: "practice-page__question" }, [problem.question]),
            );
            if (currentFeedback) {
                const fb = r.el(
                    "div",
                    {
                        class: `practice-page__feedback practice-page__feedback--${currentFeedback}`,
                    },
                    [currentFeedback === "correct" ? "Correct!" : `Answer: ${problem.answer}`],
                );
                problemCard.appendChild(fb);
            }
            const inputRow = r.el("div", { class: "practice-page__answer-input" });
            answerInput.value = "";
            inputRow.append(answerInput, submitBtn);
            const progress = session.progress;
            problemCard.appendChild(
                r.el("p", { class: "practice-page__progress" }, [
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
                r.el("div", { class: "practice-page__score" }, [`${score.toFixed(0)}%`]),
            );
            content.appendChild(
                r.el("p", { style: "text-align:center;margin-bottom:var(--spacing-l)" }, [
                    "Session complete!",
                ]),
            );
            const historyDiv = r.el("div", { class: "practice-page__history" });
            store.getAll().then((sessions) => {
                for (const s of sessions.slice(-5).reverse()) {
                    historyDiv.appendChild(
                        r.el("div", { class: "practice-page__history-item" }, [
                            r.el("span", {}, [new Date(s.date).toLocaleDateString()]),
                            r.el("span", {}, [
                                `${s.score.toFixed(0)}% (${s.problems.filter((p) => p.correct).length}/${s.problems.length})`,
                            ]),
                        ]),
                    );
                }
            });
            content.appendChild(
                r.el("h3", { style: "margin-top:var(--spacing-l)" }, ["Recent Sessions"]),
            );
            content.appendChild(historyDiv);
            startBtn.textContent = "Start New Session";
        };

        submitBtn.addEventListener("click", () => {
            if (!session || session.isComplete) return;
            const correct = session.submitAnswer(answerInput.value);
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
        const r = new FluentUIRenderer();
        container.innerHTML = "";
        const page = r.el("div", { class: "tools-page" });
        const converter = new UnitConverter();
        const triSolver = new TriangleSolver();
        const sysSolver = new SystemSolver();

        // Unit Converter
        const ucSection = r.el("div", { class: "tools-page__section" });
        ucSection.appendChild(
            r.el("h3", { class: "tools-page__section-title" }, ["Unit Converter"]),
        );
        const catSelect = r.el("select", { class: "fluent-dropdown__select" });
        for (const cat of UNIT_CATEGORIES)
            catSelect.appendChild(r.el("option", { value: cat.name }, [cat.name]));
        const fromSelect = r.el("select", { class: "fluent-dropdown__select" });
        const toSelect = r.el("select", { class: "fluent-dropdown__select" });
        const convInput = r.el("input", {
            class: "fluent-textfield__input",
            type: "number",
            value: "1",
            style: "width:100px",
        }) as HTMLInputElement;
        const convResult = r.el("div", { class: "result-box" }, ["Result: "]);

        const updateUnits = () => {
            const cat = UNIT_CATEGORIES.find(
                (c) => c.name === (catSelect as HTMLSelectElement).value,
            )!;
            fromSelect.innerHTML = "";
            toSelect.innerHTML = "";
            for (const u of cat.units) {
                fromSelect.appendChild(r.el("option", { value: u.symbol }, [u.symbol]));
                toSelect.appendChild(r.el("option", { value: u.symbol }, [u.symbol]));
            }
            if (cat.units.length > 1) (toSelect as HTMLSelectElement).selectedIndex = 1;
        };
        const doConvert = () => {
            const cat = UNIT_CATEGORIES.find(
                (c) => c.name === (catSelect as HTMLSelectElement).value,
            )!;
            const result = converter.convert(
                cat,
                (fromSelect as HTMLSelectElement).value,
                (toSelect as HTMLSelectElement).value,
                parseFloat(convInput.value) || 0,
            );
            convResult.textContent = `= ${parseFloat(result.toFixed(6))} ${(toSelect as HTMLSelectElement).value}`;
        };

        catSelect.addEventListener("change", () => {
            updateUnits();
            doConvert();
        });
        fromSelect.addEventListener("change", doConvert);
        toSelect.addEventListener("change", doConvert);
        convInput.addEventListener("input", doConvert);
        updateUnits();
        const convRow = r.el("div", { class: "converter-row" });
        convRow.append(
            convInput,
            fromSelect,
            r.el("span", { style: "font-size:1.25rem;color:var(--accent-base)" }, ["→"]),
            toSelect,
            catSelect,
        );
        ucSection.appendChild(convRow);
        ucSection.appendChild(convResult);
        page.appendChild(ucSection);

        // Triangle Solver
        const triSection = r.el("div", { class: "tools-page__section" });
        triSection.appendChild(
            r.el("h3", { class: "tools-page__section-title" }, ["Triangle Solver"]),
        );
        const triGrid = r.el("div", { class: "triangle-inputs" });
        const triInputs: Record<string, HTMLInputElement> = {};
        for (const field of ["sideA", "sideB", "sideC", "angleA", "angleB", "angleC"]) {
            const label = r.el(
                "label",
                { style: "font-size:0.75rem;font-weight:500;color:var(--neutral-fg-secondary)" },
                [field.replace("side", "Side ").replace("angle", "Angle ")],
            );
            const input = r.el("input", {
                class: "fluent-textfield__input",
                type: "number",
                placeholder: "?",
            }) as HTMLInputElement;
            triInputs[field] = input;
            const wrap = r.el("div", { style: "display:flex;flex-direction:column;gap:4px" });
            wrap.append(label, input);
            triGrid.appendChild(wrap);
        }
        const triSolveBtn = r.el(
            "button",
            { class: "fluent-btn fluent-btn--primary fluent-btn--medium" },
            ["Solve Triangle"],
        );
        const triResult = r.el("div", {
            class: "result-box",
            style: "margin-top:var(--spacing-m)",
        });
        triSolveBtn.addEventListener("click", () => {
            const inp: Record<string, number | undefined> = {};
            for (const [k, v] of Object.entries(triInputs)) {
                const val = parseFloat(v.value);
                if (!isNaN(val)) inp[k] = val;
            }
            const sol = triSolver.solve(inp);
            triResult.innerHTML = `<b>Sides:</b> a=${sol.sideA.toFixed(2)}, b=${sol.sideB.toFixed(2)}, c=${sol.sideC.toFixed(2)}<br><b>Angles:</b> A=${sol.angleA.toFixed(2)}°, B=${sol.angleB.toFixed(2)}°, C=${sol.angleC.toFixed(2)}°<br><b>Area:</b> ${sol.area.toFixed(2)}`;
        });
        triSection.appendChild(triGrid);
        triSection.appendChild(triSolveBtn);
        triSection.appendChild(triResult);
        page.appendChild(triSection);

        // System Solver
        const sysSection = r.el("div", { class: "tools-page__section" });
        sysSection.appendChild(
            r.el("h3", { class: "tools-page__section-title" }, ["System Solver"]),
        );
        const sizeSelect = r.el("select", { class: "fluent-dropdown__select" });
        sizeSelect.appendChild(r.el("option", { value: "2" }, ["2×2 System"]));
        sizeSelect.appendChild(r.el("option", { value: "3" }, ["3×3 System"]));
        sysSection.appendChild(sizeSelect);
        const sysEqs = r.el("div", { style: "margin-top:var(--spacing-m)" });
        const sysSolveBtn = r.el(
            "button",
            {
                class: "fluent-btn fluent-btn--primary fluent-btn--medium",
                style: "margin-top:var(--spacing-m)",
            },
            ["Solve System"],
        );
        const sysResult = r.el("div", {
            class: "result-box",
            style: "margin-top:var(--spacing-m)",
        });

        const buildSysInputs = () => {
            sysEqs.innerHTML = "";
            const n = parseInt((sizeSelect as HTMLSelectElement).value);
            for (let i = 0; i < n; i++) {
                const row = r.el("div", { class: "system-input-row" });
                for (let j = 0; j < n; j++) {
                    const inp = r.el("input", {
                        type: "number",
                        value: i === j ? "1" : "0",
                    }) as HTMLInputElement;
                    inp.dataset.row = String(i);
                    inp.dataset.col = String(j);
                    row.appendChild(inp);
                    row.appendChild(r.el("span", {}, [j < n - 1 ? `x${j + 1} +` : `x${j + 1} =`]));
                }
                const constInp = r.el("input", {
                    type: "number",
                    value: i === 0 ? "1" : "0",
                }) as HTMLInputElement;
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
            if (sol.steps.length) {
                sysResult.innerHTML += "<br><br>" + sol.steps.join("<br>");
            }
        });

        sysSection.appendChild(sysEqs);
        sysSection.appendChild(sysSolveBtn);
        sysSection.appendChild(sysResult);
        page.appendChild(sysSection);

        container.appendChild(page);
    }
}
