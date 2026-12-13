function download(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** CSS properties that carry the visible theme colors of the plot. */
const INLINE_STYLE_PROPERTIES = [
    "fill",
    "fill-opacity",
    "stroke",
    "stroke-width",
    "stroke-opacity",
    "stroke-dasharray",
    "stroke-linecap",
    "stroke-linejoin",
    "opacity",
    "color",
    "font-family",
    "font-size",
    "font-weight",
    "text-anchor",
    "visibility",
    "display",
] as const;

/**
 * Copies the resolved style of every source element onto its clone. function-plot's
 * colors come from the page stylesheet (CSS variables, theme classes), which the
 * standalone SVG does not carry, so without this the export loses every color.
 */
function inlineComputedStyles(source: Element, target: Element): void {
    const view = source.ownerDocument.defaultView;
    if (!view) return;
    const computed = view.getComputedStyle(source);
    for (const property of INLINE_STYLE_PROPERTIES) {
        const value = computed.getPropertyValue(property);
        if (value) target.setAttribute(property, value);
    }
}

/** Serializes the first svg inside the container as a standalone document. */
export function serializeSvg(container: HTMLElement): string | null {
    const svg = container.querySelector("svg");
    if (!svg) return null;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    const sources = [svg, ...Array.from(svg.querySelectorAll("*"))];
    const targets = [clone, ...Array.from(clone.querySelectorAll("*"))];
    sources.forEach((source, index) => {
        const target = targets[index];
        if (target) inlineComputedStyles(source, target);
    });
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
    return new XMLSerializer().serializeToString(clone);
}

export function downloadSvg(container: HTMLElement, filename: string): boolean {
    const content = serializeSvg(container);
    if (!content) return false;
    download(new Blob([content], { type: "image/svg+xml;charset=utf-8" }), filename);
    return true;
}

export function downloadCsv(content: string, filename: string): void {
    download(new Blob([content], { type: "text/csv;charset=utf-8" }), filename);
}

export async function downloadPng(
    container: HTMLElement,
    filename: string,
    scale = 2,
): Promise<boolean> {
    const svg = container.querySelector("svg");
    const content = serializeSvg(container);
    if (!svg || !content) return false;

    const width = Number(svg.getAttribute("width")) || svg.clientWidth || 600;
    const height = Number(svg.getAttribute("height")) || svg.clientHeight || 400;
    const url = URL.createObjectURL(new Blob([content], { type: "image/svg+xml;charset=utf-8" }));

    try {
        const image = new Image();
        await new Promise<void>((resolve, reject) => {
            image.onload = () => resolve();
            image.onerror = () => reject(new Error("Could not rasterize the graph."));
            image.src = url;
        });

        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        const context = canvas.getContext("2d");
        if (!context) return false;
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/png"),
        );
        if (!blob) return false;
        download(blob, filename);
        return true;
    } catch {
        return false;
    } finally {
        URL.revokeObjectURL(url);
    }
}
