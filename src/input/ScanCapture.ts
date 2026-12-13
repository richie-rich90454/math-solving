import { createWorker, PSM } from "tesseract.js";
import { TESSERACT_PATHS } from "./tesseractConfig.js";
import { preprocessForOcr } from "./imagePreprocess.js";

function loadImage(source: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("Could not load the image."));
        image.src = source;
    });
}

export class ScanCapture {
    #worker: Awaited<ReturnType<typeof createWorker>> | null = null;
    #onProgress: ((p: number) => void) | null = null;

    async init(): Promise<void> {
        this.#worker = await createWorker("eng", 1, {
            ...TESSERACT_PATHS,
            logger: (m) => {
                if (m.status === "recognizing text" && this.#onProgress) {
                    this.#onProgress(m.progress * 100);
                }
            },
        });
        await this.#worker.setParameters({ preserve_interword_spaces: "1" });
    }

    onProgress(cb: (p: number) => void): void {
        this.#onProgress = cb;
    }

    async recognizeFromFile(file: File): Promise<string> {
        const imageUrl = URL.createObjectURL(file);
        try {
            return await this.recognizeFromDataUrl(imageUrl);
        } finally {
            URL.revokeObjectURL(imageUrl);
        }
    }

    async recognizeFromDataUrl(dataUrl: string, singleLine = false): Promise<string> {
        if (!this.#worker) await this.init();
        const worker = this.#worker!;
        await worker.setParameters({
            tessedit_pageseg_mode: singleLine ? PSM.SINGLE_LINE : PSM.SINGLE_BLOCK,
        });
        const prepared = await this.#preprocess(dataUrl);
        const { data } = await worker.recognize(prepared);
        return data.text.trim();
    }

    async recognizeFromCamera(video: HTMLVideoElement): Promise<string> {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext("2d")!.drawImage(video, 0, 0);
        return this.recognizeFromDataUrl(canvas.toDataURL("image/png"));
    }

    async terminate(): Promise<void> {
        await this.#worker?.terminate();
        this.#worker = null;
    }

    async #preprocess(source: string): Promise<string> {
        const image = await loadImage(source);
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth || image.width;
        canvas.height = image.naturalHeight || image.height;
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0);

        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const processed = preprocessForOcr(pixels);
        canvas.width = processed.width;
        canvas.height = processed.height;
        const out = canvas.getContext("2d")!;
        out.putImageData(
            new ImageData(new Uint8ClampedArray(processed.data), processed.width, processed.height),
            0,
            0,
        );
        return canvas.toDataURL("image/png");
    }
}
