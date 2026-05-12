import { HashRouter } from './router/HashRouter.js';
import { FluentUIRenderer } from './ui/FluentUIRenderer.js';
import { ThemeManager } from './ui/ThemeManager.js';
import { Sidebar } from './ui/components/Sidebar.js';
import { TopBar } from './ui/components/TopBar.js';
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
        render: (c) => { c.innerHTML = `<div class="page-placeholder"><h2>Solve</h2><p>Math solver coming soon.</p></div>`; },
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
}
