import { FluentUIRenderer } from '../FluentUIRenderer.js';
import type { Sidebar } from './Sidebar.js';

export class TopBar {
  #sidebar: Sidebar;
  #renderer = new FluentUIRenderer();

  constructor(sidebar: Sidebar) {
    this.#sidebar = sidebar;
  }

  render(): HTMLElement {
    const menuBtn = this.#renderer.el('button', {
      class: 'topbar__menu-btn fluent-btn fluent-btn--subtle',
      'aria-label': 'Toggle navigation',
    }, ['☰']);
    menuBtn.addEventListener('click', () => this.#sidebar.toggle());

    const title = this.#renderer.el('span', { class: 'topbar__title' }, ['OpenMathSolver']);

    return this.#renderer.el('header', { class: 'topbar' }, [menuBtn, title]);
  }
}
