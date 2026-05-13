const NS = "http://www.w3.org/2000/svg";

function svg(viewBox: string, width: number, height: number, paths: string[]): SVGSVGElement {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", viewBox);
    s.setAttribute("width", String(width));
    s.setAttribute("height", String(height));
    s.setAttribute("fill", "currentColor");
    for (const d of paths) {
        const p = document.createElementNS(NS, "path");
        p.setAttribute("d", d);
        s.appendChild(p);
    }
    return s;
}

export const Icons = {
    hamburger: () => svg("0 0 24 24", 20, 20, ["M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"]),

    solve: () =>
        svg("0 0 24 24", 20, 20, [
            "M13.7 3.8a5 5 0 0 1 4.5 7.3l3.9 3.9a1 1 0 0 1 0 1.4l-1.4 1.4a1 1 0 0 1-1.4 0l-3.9-3.9a5 5 0 1 1-1.7-10.1zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
        ]),

    graph: () =>
        svg("0 0 24 24", 20, 20, ["M3 3v18h18v-2H5V3zm4 10l4-4 4 4 4-4v2l-4 4-4-4-4 4v-2z"]),

    practice: () =>
        svg("0 0 24 24", 20, 20, [
            "M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7l-2.83-2.83a1 1 0 0 0-1.4 0l-1.83 1.83 3.75 3.75 1.83-1.83a1 1 0 0 0 0-1.4z",
        ]),

    tools: () =>
        svg("0 0 24 24", 20, 20, [
            "M22.7 19l-9.1-9.1a.9.9 0 0 0-1.3 0l-.7.7a.9.9 0 0 0 0 1.3l9.1 9.1a.9.9 0 0 0 1.3 0l.7-.7a.9.9 0 0 0 0-1.3z",
            "M14.1 11.3L13 12.4a.9.9 0 0 0 0 1.3l9.1 9.1a.9.9 0 0 0 1.3 0l.7-.7a.9.9 0 0 0 0-1.3l-9.1-9.1a.9.9 0 0 0-1.3 0z",
        ]),

    sun: () =>
        svg("0 0 24 24", 20, 20, [
            "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v3h-2zm0 19h2v3h-2zM3.5 5.9l1.4-1.4 2.1 2.1-1.4 1.4zm13 13l1.4-1.4 2.1 2.1-1.4 1.4zM1 11h3v2H1zm19 0h3v2h-3zM5.7 16.6l-2.2 2.2 1.4 1.4 2.1-2.1zm13-13l-2.2 2.2-1.4-1.4 2.1-2.1z",
        ]),

    moon: () =>
        svg("0 0 24 24", 20, 20, ["M12 3a9 9 0 0 0-7 14.8A7 7 0 0 1 18.8 7 9 9 0 0 0 12 3z"]),

    keyboard: () =>
        svg("0 0 24 24", 18, 18, [
            "M20 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm-9 2h2v2h-2zm0 3h2v2h-2zM8 7h2v2H8zm0 3h2v2H8zm-1-5h10v2H7zm11 13H6v-2h12zm0-3H6v-2h12zm0-3h-2v-2h2z",
        ]),
};

export function renderIcon(name: keyof typeof Icons): SVGSVGElement {
    return Icons[name]();
}
