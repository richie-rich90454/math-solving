import { FluentUIRenderer } from '../FluentUIRenderer.js';
import type { HashRouter } from '../../router/HashRouter.js';
import type { RouteConfig } from '../../types/index.js';

export class Sidebar {
  #router: HashRouter;
  #renderer = new FluentUIRenderer();
  #element: HTMLElement | null = null;
  #open = false;

  constructor(router: HashRouter) {
    this.#router = router;
  }

  get open(): boolean {
    return this.#open;
  }

  toggle(): void {
    this.#open = !this.#open;
    this.#element?.classList.toggle('sidebar--open', this.#open);
  }

  render(routes: RouteConfig[] = []): HTMLElement {
    this.#element = this.#renderer.el('nav', { class: 'sidebar acrylic' });

    const navItems = routes.map(r =>
      this.#renderer.el('a', {
        class: `sidebar__item ${this.#router.activePath === r.path ? 'sidebar__item--active' : ''}`,
        href: `#${r.path}`,
      }, [
        this.#renderer.el('span', { class: 'sidebar__icon' }, [r.icon]),
        this.#renderer.el('span', { class: 'sidebar__label' }, [r.title]),
      ])
    );

    for (const item of navItems) this.#element.appendChild(item);
    return this.#element;
  }

  setActive(path: string): void {
    this.#element?.querySelectorAll('.sidebar__item').forEach(el => {
      el.classList.toggle('sidebar__item--active', el.getAttribute('href') === `#${path}`);
    });
  }
}
