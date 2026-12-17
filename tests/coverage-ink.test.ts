import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { InkCanvas } from "../src/input/InkCanvas.js";
import { ScanCapture } from "../src/input/ScanCapture.js";
import { TESSERACT_PATHS } from "../src/input/tesseractConfig.js";

describe("tesseractConfig", () => {
    it("points at the bundled tesseract assets under the app base", () => {
        const base = import.meta.env.BASE_URL.replace(/\/$/, "");
        expect(TESSERACT_PATHS.workerPath).toBe(`${base}/tesseract/worker.min.js`);
        expect(TESSERACT_PATHS.corePath).toBe(`${base}/tesseract`);
        expect(TESSERACT_PATHS.langPath).toBe(`${base}/tesseract`);
    });
});

describe("InkCanvas extras", () => {
    const context = {
        clearRect: vi.fn(),
        beginPath: vi.fn(),
        moveTo: vi.fn(),
        lineTo: vi.fn(),
        stroke: vi.fn(),
        fill: vi.fn(),
        drawImage: vi.fn(),
        strokeStyle: "",
        lineWidth: 0,
        lineCap: "",
        lineJoin: "",
        fillStyle: "",
    };
    let container: HTMLDivElement;
    let ink: InkCanvas;
    const onChange = vi.fn();

    const canvas = (): HTMLCanvasElement => container.querySelector("canvas")!;
    const pointer = (type: string, x: number, y: number, pressure = 0.5): void => {
        const event = new Event(type);
        Object.assign(event, { offsetX: x, offsetY: y, pressure });
        canvas().dispatchEvent(event);
    };
    const stroke = (x = 10, y = 10): void => {
        pointer("pointerdown", x, y);
        pointer("pointermove", x + 10, y + 10);
        pointer("pointermove", x + 20, y + 20);
        pointer("pointerup");
    };

    beforeEach(() => {
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
            context as unknown as CanvasRenderingContext2D,
        );
        vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
            "data:image/png;base64,test",
        );
        Object.assign(globalThis, {
            Path2D: class {
                constructor(public d: string) {}
            },
        });
        container = document.createElement("div");
        document.body.appendChild(container);
        ink = new InkCanvas(container, 100, 100);
        onChange.mockClear();
        ink.onChange(onChange);
    });

    afterEach(() => {
        container.remove();
        vi.restoreAllMocks();
    });

    it("notifies listeners and reports undo state", () => {
        expect(ink.canUndo).toBe(false);
        stroke();
        expect(ink.canUndo).toBe(true);
        expect(onChange).toHaveBeenCalledTimes(1);
        ink.undo();
        expect(ink.canRedo).toBe(true);
        expect(onChange).toHaveBeenCalledTimes(2);
        ink.redo();
        expect(onChange).toHaveBeenCalledTimes(3);
        ink.clear();
        expect(onChange).toHaveBeenCalledTimes(4);
    });

    it("does nothing when there is nothing to undo or redo", () => {
        ink.undo();
        ink.redo();
        expect(onChange).not.toHaveBeenCalled();
        expect(ink.isEmpty).toBe(true);
    });

    it("exports a png with the strokes drawn on it", () => {
        stroke();
        const url = ink.toDataURL();
        expect(url).toBe("data:image/png;base64,test");
        expect(context.drawImage).toHaveBeenCalled();
        expect(context.fill).toHaveBeenCalled();
        expect(ink.getSVGPathData()).not.toBe("");
    });

    it("handles pointer pressure of zero and a second flush in the same stroke", async () => {
        pointer("pointerdown", 10, 10, 0);
        pointer("pointermove", 20, 20, 0);
        await new Promise((resolve) => setTimeout(resolve, 50));
        pointer("pointermove", 30, 30);
        pointer("pointerup");
        expect(ink.isEmpty).toBe(false);
    });

    it("ignores a cancel when no stroke is in progress", () => {
        pointer("pointercancel");
        pointer("pointerleave", 1, 1);
        expect(ink.isEmpty).toBe(true);
        expect(ink.canUndo).toBe(false);
    });

    it("caps the undo history", () => {
        for (let i = 0; i < 205; i++) stroke(1 + (i % 50), 1 + (i % 30));
        expect(ink.canUndo).toBe(true);
        for (let i = 0; i < 200; i++) ink.undo();
        expect(ink.canUndo).toBe(false);
    });

    it("skips degenerate outline points", () => {
        pointer("pointerdown", 10, 10);
        pointer("pointermove", 20, 20);
        pointer("pointermove", NaN, NaN);
        pointer("pointerup");
        expect(ink.isEmpty).toBe(false);
        expect(ink.getSVGPathData()).toContain("NaN");
    });

    it("handles outline points on the zero axis", () => {
        pointer("pointerdown", 0, 0);
        pointer("pointermove", 0, 20);
        pointer("pointerup");
        expect(ink.isEmpty).toBe(false);
        expect(ink.getSVGPathData()).not.toBe("");
    });
});

// ---------------------------------------------------------------------------
// ScanCapture
// ---------------------------------------------------------------------------

const workerProbe = vi.hoisted(() => ({
    failNextParams: false,
    workers: [] as {
        params: unknown[];
        terminated: number;
        failRecognize: boolean;
        logger?: (message: { status: string; progress: number }) => void;
    }[],
}));

vi.mock("tesseract.js", () => ({
    PSM: { SINGLE_LINE: "7", SINGLE_BLOCK: "6" },
    createWorker: async (
        _lang: string,
        _oem: number,
        options: { logger?: (message: { status: string; progress: number }) => void },
    ) => {
        const worker = {
            params: [] as unknown[],
            terminated: 0,
            failRecognize: false,
            logger: options.logger,
        };
        workerProbe.workers.push(worker);
        return {
            setParameters: async (params: unknown) => {
                if (workerProbe.failNextParams) throw new Error("parameters failed");
                worker.params.push(params);
            },
            recognize: async (_source: string) => {
                if (worker.failRecognize) throw new Error("recognize failed");
                return { data: { text: "  x + 1 = 2\n" } };
            },
            terminate: async () => {
                worker.terminated++;
                if (workerProbe.failNextParams) throw new Error("terminate failed");
            },
        };
    },
}));

interface FakeContext {
    fillStyle: string;
    fillRect: ReturnType<typeof vi.fn>;
    drawImage: ReturnType<typeof vi.fn>;
    getImageData: ReturnType<typeof vi.fn>;
    putImageData: ReturnType<typeof vi.fn>;
}

describe("ScanCapture", () => {
    let imageSize: { width: number; height: number };
    let loadFails: boolean;
    let context: FakeContext;
    const dataUrl = "data:image/png;base64,img";

    beforeEach(() => {
        workerProbe.workers.length = 0;
        workerProbe.failNextParams = false;
        imageSize = { width: 20, height: 10 };
        loadFails = false;
        context = {
            fillStyle: "",
            fillRect: vi.fn(),
            drawImage: vi.fn(),
            getImageData: vi.fn((_x: number, _y: number, width: number, height: number) => ({
                data: new Uint8ClampedArray(width * height * 4).fill(255),
                width,
                height,
            })),
            putImageData: vi.fn(),
        };
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
            context as unknown as CanvasRenderingContext2D,
        );
        vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:out");
        Object.assign(globalThis, {
            Image: class {
                width = 0;
                height = 0;
                naturalWidth = 0;
                naturalHeight = 0;
                onload: (() => void) | null = null;
                onerror: (() => void) | null = null;
                set src(_value: string) {
                    this.width = imageSize.width;
                    this.height = imageSize.height;
                    this.naturalWidth = imageSize.width;
                    this.naturalHeight = imageSize.height;
                    setTimeout(() => {
                        if (loadFails) this.onerror?.();
                        else this.onload?.();
                    });
                }
            },
            ImageData: class {
                constructor(
                    public data: Uint8ClampedArray,
                    public width: number,
                    public height: number,
                ) {}
            },
        });
        Object.assign(URL, {
            createObjectURL: vi.fn(() => dataUrl),
            revokeObjectURL: vi.fn(),
        });
    });

    afterEach(() => vi.restoreAllMocks());

    it("initializes once, reports progress, and recognizes", async () => {
        const scan = new ScanCapture();
        const progress = vi.fn();
        scan.onProgress(progress);
        const text = await scan.recognizeFromDataUrl(dataUrl);
        expect(text).toBe("x + 1 = 2");
        await scan.init();
        const worker = workerProbe.workers[0]!;
        expect(workerProbe.workers).toHaveLength(1);
        expect(worker.params[0]).toEqual({ preserve_interword_spaces: "1" });
        expect(worker.params[1]).toEqual({ tessedit_pageseg_mode: "6" });

        // A second call reuses the worker and asks for single-line mode.
        await scan.recognizeFromDataUrl(dataUrl, true);
        expect(workerProbe.workers).toHaveLength(1);
        expect(worker.params[2]).toEqual({ tessedit_pageseg_mode: "7" });

        worker.logger?.({ status: "recognizing text", progress: 0.5 });
        worker.logger?.({ status: "loading language traineddata", progress: 0.2 });
        expect(progress).toHaveBeenCalledTimes(1);
        expect(progress).toHaveBeenCalledWith(50);

        await scan.terminate();
        expect(worker.terminated).toBe(1);
        await scan.terminate();
        expect(worker.terminated).toBe(1);
    });

    it("terminates a worker whose parameters cannot be set", async () => {
        workerProbe.failNextParams = true;
        const scan = new ScanCapture();
        await expect(scan.init()).rejects.toThrow("parameters failed");
        expect(workerProbe.workers[0]!.terminated).toBe(1);
    });

    it("reads a file, revokes its object url, and tolerates a missing progress listener", async () => {
        const scan = new ScanCapture();
        const file = new File(["ink"], "problem.png", { type: "image/png" });
        expect(await scan.recognizeFromFile(file)).toBe("x + 1 = 2");
        expect(URL.createObjectURL).toHaveBeenCalledWith(file);
        expect(URL.revokeObjectURL).toHaveBeenCalledWith(dataUrl);
        workerProbe.workers[0]!.logger?.({ status: "recognizing text", progress: 0.5 });
    });

    it("revokes the object url even when recognition fails", async () => {
        const scan = new ScanCapture();
        await scan.init();
        workerProbe.workers[0]!.failRecognize = true;
        const file = new File(["ink"], "problem.png", { type: "image/png" });
        await expect(scan.recognizeFromFile(file)).rejects.toThrow("recognize failed");
        expect(URL.revokeObjectURL).toHaveBeenCalledWith(dataUrl);
    });

    it("captures a camera frame", async () => {
        const scan = new ScanCapture();
        const video = { videoWidth: 30, videoHeight: 20 } as HTMLVideoElement;
        expect(await scan.recognizeFromCamera(video)).toBe("x + 1 = 2");
        expect(context.drawImage).toHaveBeenCalledWith(video, 0, 0);
    });

    it("rejects an empty image", async () => {
        imageSize = { width: 0, height: 0 };
        const scan = new ScanCapture();
        await expect(scan.recognizeFromDataUrl(dataUrl)).rejects.toThrow("The image is empty.");
    });

    it("rejects an image that cannot be loaded", async () => {
        loadFails = true;
        const scan = new ScanCapture();
        await expect(scan.recognizeFromDataUrl(dataUrl)).rejects.toThrow(
            "Could not load the image.",
        );
    });

    it("falls back to the css size when natural size is missing", async () => {
        Object.assign(globalThis, {
            Image: class {
                width = 8;
                height = 4;
                naturalWidth = 0;
                naturalHeight = 0;
                onload: (() => void) | null = null;
                onerror: (() => void) | null = null;
                set src(_value: string) {
                    setTimeout(() => this.onload?.());
                }
            },
        });
        const scan = new ScanCapture();
        await expect(scan.recognizeFromDataUrl(dataUrl)).resolves.toBe("x + 1 = 2");
        expect(context.getImageData).toHaveBeenCalledWith(0, 0, 8, 4);
    });
});
