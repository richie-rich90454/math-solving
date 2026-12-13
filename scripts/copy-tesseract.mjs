import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const outDir = join(process.cwd(), "public", "tesseract");
mkdirSync(outDir, { recursive: true });

const tesseractDir = dirname(require.resolve("tesseract.js/package.json"));
const coreDir = dirname(
    require.resolve("tesseract.js-core/package.json", { paths: [tesseractDir] }),
);
const engDir = dirname(require.resolve("@tesseract.js-data/eng/package.json"));

// createWorker("eng", 1) uses OEM.LSTM_ONLY, so only the *-lstm core variants can be loaded.
const files = [
    [join(tesseractDir, "dist", "worker.min.js"), "worker.min.js"],
    [join(engDir, "4.0.0_best_int", "eng.traineddata.gz"), "eng.traineddata.gz"],
    ...["", "-simd", "-relaxedsimd"].flatMap((variant) =>
        [
            "tesseract-core" + variant + "-lstm.wasm.js",
            "tesseract-core" + variant + "-lstm.wasm",
        ].map((name) => [join(coreDir, name), name]),
    ),
];

const missing = files.filter(([src]) => !existsSync(src));
if (missing.length > 0) {
    console.error("Missing tesseract source files:");
    for (const [src] of missing) console.error(`  ${src}`);
    process.exit(1);
}

for (const [src, name] of files) {
    const dest = join(outDir, name);
    const size = statSync(src).size;
    if (existsSync(dest) && statSync(dest).size === size) {
        console.log(`skip  ${name} (${size} bytes, up to date)`);
        continue;
    }
    copyFileSync(src, dest);
    console.log(`copy  ${name} (${size} bytes)`);
}
