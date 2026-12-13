const base = import.meta.env.BASE_URL.replace(/\/$/, "");

export const TESSERACT_PATHS = {
    workerPath: `${base}/tesseract/worker.min.js`,
    corePath: `${base}/tesseract`,
    langPath: `${base}/tesseract`,
} as const;
