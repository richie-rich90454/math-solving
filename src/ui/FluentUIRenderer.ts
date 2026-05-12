export class FluentUIRenderer {
    el(
        tag: string,
        attrs: Record<string, string> = {},
        children: (Node | string)[] = [],
    ): HTMLElement {
        const e = document.createElement(tag);
        for (const [k, v] of Object.entries(attrs)) {
            if (k.startsWith("on")) {
                e.addEventListener(k.slice(2).toLowerCase(), v as unknown as EventListener);
            } else {
                e.setAttribute(k, v);
            }
        }
        for (const child of children) {
            e.append(typeof child === "string" ? document.createTextNode(child) : child);
        }
        return e;
    }

    svgEl(tag: string, attrs: Record<string, string> = {}): SVGElement {
        const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
        for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
        return e;
    }

    icon(name: string): HTMLElement {
        return this.el("span", { class: "fluent-icon" }, [name]);
    }
}
