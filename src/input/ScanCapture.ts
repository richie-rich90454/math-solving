import { createWorker } from "tesseract.js";
import { TESSERACT_PATHS } from "./tesseractConfig.js";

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
    }

    onProgress(cb: (p: number) => void): void {
        this.#onProgress = cb;
    }

    async recognizeFromFile(file: File): Promise<string> {
        if (!this.#worker) await this.init();
        const imageUrl = URL.createObjectURL(file);
        try {
            const { data } = await this.#worker!.recognize(imageUrl);
            return data.text.trim();
        } finally {
            URL.revokeObjectURL(imageUrl);
        }
    }

    async recognizeFromDataUrl(dataUrl: string): Promise<string> {
        if (!this.#worker) await this.init();
        const { data } = await this.#worker!.recognize(dataUrl);
        return data.text.trim();
    }

    async recognizeFromCamera(video: HTMLVideoElement): Promise<string> {
        if (!this.#worker) await this.init();
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext("2d")!.drawImage(video, 0, 0);
        const blob = await new Promise<Blob>((resolve) =>
            canvas.toBlob((b) => resolve(b!), "image/png"),
        );
        const url = URL.createObjectURL(blob);
        const { data } = await this.#worker!.recognize(url);
        URL.revokeObjectURL(url);
        return data.text.trim();
    }

    async terminate(): Promise<void> {
        await this.#worker?.terminate();
        this.#worker = null;
    }
}
