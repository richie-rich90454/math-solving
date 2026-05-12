const sep = "/";

export function basename(p: string, ext = ""): string {
    const base = p.split(/[/\\]/).pop() ?? "";
    return ext && base.endsWith(ext) ? base.slice(0, -ext.length) : base;
}

export function dirname(p: string): string {
    const parts = p.replace(/[/\\]+$/, "").split(/[/\\]/);
    parts.pop();
    return parts.join(sep) || ".";
}

export function resolve(...paths: string[]): string {
    let resolved = "";
    for (const p of paths) {
        if (p.startsWith("/") || p.match(/^[A-Za-z]:/)) resolved = p;
        else resolved = resolved ? `${resolved.replace(/[/\\]+$/, "")}${sep}${p}` : p;
    }
    return normalize(resolved);
}

function normalize(p: string): string {
    const parts = p.replace(/\\/g, sep).split(sep);
    const result: string[] = [];
    for (const part of parts) {
        if (part === "..") result.pop();
        else if (part && part !== ".") result.push(part);
    }
    const normalized = result.join(sep);
    return p.startsWith("/") ? `/${normalized}` : normalized || ".";
}

export default { basename, dirname, resolve, sep };
