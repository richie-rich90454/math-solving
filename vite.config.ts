/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: "prompt",
            injectRegister: false,
            workbox: {
                maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
                globPatterns: ["**/*.{js,css,html,woff2,svg,png,ico,wasm,gz}"],
                // OCR assets are ~24 MB and unused until the user opens Scan, so
                // they are cached on first use instead of on first visit.
                globIgnores: ["tesseract/**", "**/noto-sans-sc-*.woff2", "**/noto-sans-tc-*.woff2"],
                runtimeCaching: [
                    {
                        urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/.*/i,
                        handler: "CacheFirst",
                        options: {
                            cacheName: "cdn-cache",
                            expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 30 },
                        },
                    },
                    {
                        urlPattern: /\/tesseract\/.*/i,
                        handler: "CacheFirst",
                        options: {
                            cacheName: "tesseract-cache",
                            expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
                        },
                    },
                    {
                        // CJK font subsets load on demand and are cached once used.
                        urlPattern: /\/assets\/noto-sans-(sc|tc)-.*\.(woff2|woff)$/i,
                        handler: "CacheFirst",
                        options: {
                            cacheName: "cjk-fonts",
                            expiration: { maxEntries: 700, maxAgeSeconds: 60 * 60 * 24 * 365 },
                        },
                    },
                ],
            },
            manifest: {
                name: "Kalveriel",
                short_name: "Kalveriel",
                description: "Offline-first math problem solver",
                theme_color: "#00A6A6",
                background_color: "#ffffff",
                display: "standalone",
                display_override: ["window-controls-overlay", "standalone", "minimal-ui"],
                lang: "en",
                dir: "ltr",
                categories: ["education", "productivity", "utilities"],
                share_target: {
                    // Relative to the manifest so it works under /math-solving/ too.
                    action: ".",
                    method: "GET",
                    params: { title: "title", text: "text", url: "url" },
                },
                icons: [
                    { src: "icon-192.png", sizes: "192x192", type: "image/png" },
                    { src: "icon-512.png", sizes: "512x512", type: "image/png" },
                    {
                        src: "maskable-192.png",
                        sizes: "192x192",
                        type: "image/png",
                        purpose: "maskable",
                    },
                    {
                        src: "maskable-512.png",
                        sizes: "512x512",
                        type: "image/png",
                        purpose: "maskable",
                    },
                ],
            },
        }),
    ],
    build: {
        // The solver and analysis workers plus the lazy MathLive editor are
        // single vendor payloads that cannot be split further; everything the
        // app itself ships stays well under the default 500 kB.
        chunkSizeWarningLimit: 1100,
        rollupOptions: {
            // algebrite's prebuilt bundle contains a bare `eval()`; it is third
            // party code and triggers a warning we cannot fix upstream.
            onLog(level, log, handler) {
                if (log.code === "EVAL") return;
                handler(level, log);
            },
            output: {
                manualChunks(id) {
                    if (id.includes("tesseract.js")) return "tesseract";
                    if (!id.includes("node_modules")) return;
                    if (id.includes("mathlive")) return "mathlive";
                    if (id.includes("katex")) return "katex";
                    if (id.includes("@fluentui")) return "fluent";
                    if (id.includes("algebrite") || id.includes("nerdamer")) return "cas";
                    if (id.includes("chart.js")) return "chart";
                    if (id.includes("function-plot")) return "function-plot";
                    if (id.includes("react")) return "react";
                },
            },
        },
    },
    test: {
        include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
        environment: "jsdom",
        setupFiles: ["tests/setup.ts"],
        // Fluent dialogs and full-page renders are slow under a parallel suite.
        // Fewer workers keeps memory and CPU contention from starving a render.
        testTimeout: 60_000,
        hookTimeout: 30_000,
        maxWorkers: 4,
        // Fluent dialogs mount a frame late under parallel load; a single retry
        // turns that timing race into a stable result without hiding real bugs.
        retry: 1,
        coverage: {
            provider: "v8",
            reporter: ["text-summary"],
            include: ["src/**/*.{ts,tsx}"],
            exclude: ["src/**/*.d.ts", "src/main.tsx", "src/vite-env.d.ts", "src/pwa.d.ts"],
            thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
        },
    },
});
