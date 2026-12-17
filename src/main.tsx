import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/noto-sans/latin-400.css";
import "@fontsource/noto-sans/latin-500.css";
import "@fontsource/noto-sans/latin-600.css";
import "./ui/styles/tokens.css";
import "./ui/styles/app.css";
import { App } from "./ui/app/App.js";
import { readSharedText } from "./ui/lib/useServiceWorkerUpdate.js";
import { localePath, localePrefix } from "./i18n/path.js";

const shared = readSharedText();
const sharedProblem = shared ? shared.text || shared.url || shared.title : "";
if (sharedProblem) {
    const params = new URLSearchParams({ q: sharedProblem });
    // The raw pathname includes the deployment base; strip it before looking
    // for a locale segment, and keep the locale the user was reading.
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");
    const pathname =
        base && window.location.pathname.startsWith(`${base}/`)
            ? window.location.pathname.slice(base.length)
            : window.location.pathname;
    const target = localePath(localePrefix(pathname) ?? "en", "/solve");
    window.history.replaceState(null, "", `${base}${target}?${params.toString()}`);
}

createRoot(document.getElementById("app")!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
