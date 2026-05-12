import { HashRouter } from './router/HashRouter.js';
import { FluentUIRenderer } from './ui/FluentUIRenderer.js';
import { ThemeManager } from './ui/ThemeManager.js';
import { Sidebar } from './ui/components/Sidebar.js';
import { TopBar } from './ui/components/TopBar.js';
import { InputManager } from './input/InputManager.js';
import { SolverEngine } from './engine/SolverEngine.js';
import { StepRenderer } from './engine/StepRenderer.js';
import type { RouteConfig } from './types/index.js';

export class App {
  #router: HashRouter;
  #renderer: FluentUIRenderer;
  #theme: ThemeManager;
  #sidebar: Sidebar;
  #topbar: TopBar;
  #root: HTMLElement;
  #mainContent!: HTMLElement;

  constructor() {
    this.#root = document.querySelector('#app')!;
    this.#renderer = new FluentUIRenderer();
    this.#theme = new ThemeManager();
    this.#router = new HashRouter();
    this.#sidebar = new Sidebar(this.#router);
    this.#topbar = new TopBar(this.#sidebar);
  }

  init(): void {
    this.#theme.init();
    this.#render();
    this.#router.init(this.#routes(), this.#mainContent);
  }

  #render(): void {
    this.#root.innerHTML = '';
    this.#root.appendChild(this.#topbar.render());

    const body = this.#renderer.el('div', { class: 'app-body' });
    body.appendChild(this.#sidebar.render());
    this.#mainContent = this.#renderer.el('main', { class: 'app-main' });
    body.appendChild(this.#mainContent);
    this.#root.appendChild(body);
  }

  #routes(): RouteConfig[] {
    return [
      {
        path: '/solve',
        title: 'Solve',
        icon: '📐',
        render: (c) => this.#renderSolve(c),
      },
      {
        path: '/graph',
        title: 'Graph',
        icon: '📈',
        render: (c) => { c.innerHTML = `<div class="page-placeholder"><h2>Graph</h2><p>Graphing engine coming soon.</p></div>`; },
      },
      {
        path: '/practice',
        title: 'Practice',
        icon: '📝',
        render: (c) => { c.innerHTML = `<div class="page-placeholder"><h2>Practice</h2><p>Practice generator coming soon.</p></div>`; },
      },
      {
        path: '/tools',
        title: 'Tools',
        icon: '🔧',
        render: (c) => { c.innerHTML = `<div class="page-placeholder"><h2>Tools</h2><p>Unit converter, triangle solver, system solver coming soon.</p></div>`; },
      },
    ];
  }

  async #renderSolve(container: HTMLElement): Promise<void> {
    const renderer = new FluentUIRenderer();
    container.innerHTML = '';

    const solver = new SolverEngine();
    const stepRenderer = new StepRenderer();
    await stepRenderer.init();

    const page = renderer.el('div', { class: 'solve-page' });

    const inputSection = renderer.el('div', { class: 'solve-page__input' });
    const inputMgr = new InputManager(inputSection);
    inputMgr.render();

    const resultSection = renderer.el('div', { class: 'solve-page__result' });

    const solveBtn = renderer.el('button', {
      class: 'fluent-btn fluent-btn--primary fluent-btn--large',
    }, ['Solve']);

    solveBtn.addEventListener('click', () => {
      const expr = inputMgr.expression;
      if (!expr.trim()) return;
      const sol = solver.solve(expr);
      resultSection.innerHTML = '';
      resultSection.appendChild(stepRenderer.render(sol.steps, sol.latex));
    });

    inputMgr.onChange(() => { resultSection.innerHTML = ''; });

    page.appendChild(inputSection);
    page.appendChild(solveBtn);

    const resultWrap = renderer.el('div', { class: 'solve-page__result-wrapper' });
    resultWrap.appendChild(resultSection);
    page.appendChild(resultWrap);

    container.appendChild(page);
  }
}
