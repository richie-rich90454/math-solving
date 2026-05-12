import { FluentUIRenderer } from "../FluentUIRenderer.js";

type ToastSeverity = "info" | "success" | "warning" | "error";
type ToastPosition = "top-end" | "bottom-end" | "top-start" | "bottom-start";

interface ToastConfig {
    message: string;
    severity?: ToastSeverity;
    position?: ToastPosition;
    duration?: number;
}

export class Toast {
    static #activeToasts = new Set<Toast>();

    #renderer = new FluentUIRenderer();
    #element: HTMLElement;
    #timer: ReturnType<typeof setTimeout> | null = null;

    constructor(config: ToastConfig) {
        Toast.#activeToasts.add(this);

        this.#element = this.#renderer.el("div", {
            class: `fluent-toast fluent-toast--${config.severity ?? "info"} fluent-toast--${config.position ?? "bottom-end"}`,
            role: "alert",
            "aria-live": "polite",
        });

        const icon = this.#renderer.el("span", { class: "fluent-toast__icon" }, [
            { info: "ℹ", success: "✓", warning: "⚠", error: "✕" }[config.severity ?? "info"],
        ]);

        const msg = this.#renderer.el("span", { class: "fluent-toast__message" }, [config.message]);
        this.#element.append(icon, msg);

        this.#timer = setTimeout(() => this.dismiss(), config.duration ?? 4000);
    }

    show(): void {
        const container =
            document.querySelector(".fluent-toast-container") ?? this.#createContainer();
        container.appendChild(this.#element);
    }

    dismiss(): void {
        if (this.#timer) clearTimeout(this.#timer);
        this.#element.remove();
        Toast.#activeToasts.delete(this);
    }

    #createContainer(): HTMLElement {
        const c = this.#renderer.el("div", { class: "fluent-toast-container" });
        document.body.appendChild(c);
        return c;
    }
}
