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
    // Keep the locale the user was reading when the shared text arrived.
    const target = localePath(localePrefix(window.location.pathname) ?? "en", "/solve");
    window.history.replaceState(
        null,
        "",
        `${import.meta.env.BASE_URL.replace(/\/$/, "")}${target}?${params.toString()}`,
    );
}

createRoot(document.getElementById("app")!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
