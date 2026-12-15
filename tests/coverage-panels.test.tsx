import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import { ScanPanel } from "../src/ui/components/ScanPanel.js";
import { InkPanel } from "../src/ui/components/InkPanel.js";

const imageFile = (): File => new File(["ink"], "problem.png", { type: "image/png" });
const textFile = (): File => new File(["txt"], "notes.txt", { type: "text/plain" });

function fakeStream(): MediaStream {
    const track = { stop: vi.fn() };
    return { getTracks: () => [track] } as unknown as MediaStream;
}

describe("ScanPanel", () => {
    let getUserMedia: ReturnType<typeof vi.fn>;
    let play: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
        getUserMedia = vi.fn().mockResolvedValue(fakeStream());
        Object.defineProperty(navigator, "mediaDevices", {
            configurable: true,
            value: { getUserMedia },
        });
        play = vi
            .spyOn(HTMLMediaElement.prototype, "play")
            .mockResolvedValue(undefined as unknown as void);
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
            drawImage: vi.fn(),
        } as unknown as CanvasRenderingContext2D);
        vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:frame");
    });

    afterEach(() => {
        Reflect.deleteProperty(navigator, "mediaDevices");
        vi.restoreAllMocks();
    });

    function renderPanel(overrides: Partial<Parameters<typeof ScanPanel>[0]> = {}) {
        const props = {
            busy: false,
            progress: 0,
            recognizeFile: vi.fn().mockResolvedValue("x + 1 = 2"),
            recognizeDataUrl: vi.fn().mockResolvedValue("captured"),
            onInsert: vi.fn(),
            onClose: vi.fn(),
            ...overrides,
        };
        const view = render(
            <I18nProvider>
                <ScanPanel {...props} />
            </I18nProvider>,
        );
        return { ...view, ...props };
    }

    const input = (container: HTMLElement): HTMLInputElement =>
        container.querySelector('input[type="file"]')!;

    it("opens the file picker and reads a chosen file", async () => {
        const user = userEvent.setup();
        const { container, recognizeFile } = renderPanel();
        const click = vi.spyOn(input(container), "click").mockImplementation(() => {});
        await user.click(screen.getByRole("button", { name: "Take photo or choose image" }));
        expect(click).toHaveBeenCalledTimes(1);

        Object.defineProperty(input(container), "files", { value: [imageFile()] });
        fireEvent.change(input(container));
        expect(recognizeFile).toHaveBeenCalledTimes(1);
        await waitFor(() => expect(screen.getByLabelText("Recognized text")).toBeInTheDocument());
        expect(input(container).value).toBe("");
    });

    it("ignores a change without a file and empty recognition", async () => {
        const recognizeFile = vi.fn().mockResolvedValue("");
        const { container } = renderPanel({ recognizeFile });
        Object.defineProperty(input(container), "files", { value: [], configurable: true });
        fireEvent.change(input(container));
        expect(recognizeFile).not.toHaveBeenCalled();

        Object.defineProperty(input(container), "files", {
            value: [imageFile()],
            configurable: true,
        });
        fireEvent.change(input(container));
        await waitFor(() => expect(recognizeFile).toHaveBeenCalled());
        expect(screen.queryByLabelText("Recognized text")).toBeNull();
    });

    it("edits and inserts recognized text", async () => {
        const user = userEvent.setup();
        const { container, onInsert } = renderPanel();
        Object.defineProperty(input(container), "files", {
            value: [imageFile()],
            configurable: true,
        });
        fireEvent.change(input(container));
        const area = await screen.findByLabelText("Recognized text");
        fireEvent.change(area, { target: { value: "2+2" } });
        await user.click(screen.getByRole("button", { name: "Insert" }));
        expect(onInsert).toHaveBeenCalledWith("2+2");
    });

    it("disables insert while busy", async () => {
        const { container, onInsert } = renderPanel({ busy: true });
        Object.defineProperty(input(container), "files", {
            value: [imageFile()],
            configurable: true,
        });
        fireEvent.change(input(container));
        await screen.findByLabelText("Recognized text");
        expect(screen.getByRole("button", { name: "Insert" })).toBeDisabled();
        expect(onInsert).not.toHaveBeenCalled();
    });

    it("handles drops and drag state", () => {
        const { container, recognizeFile } = renderPanel();
        const drop = container.querySelector(".scan-panel__drop")!;
        fireEvent.dragOver(drop);
        expect(drop.className).toContain("is-dragging");
        fireEvent.dragLeave(drop);
        expect(drop.className).not.toContain("is-dragging");

        fireEvent.drop(drop, { dataTransfer: { files: [textFile()] } });
        expect(recognizeFile).not.toHaveBeenCalled();
        fireEvent.drop(drop, { dataTransfer: { files: [imageFile()] } });
        expect(recognizeFile).toHaveBeenCalledTimes(1);
        expect(drop.className).not.toContain("is-dragging");
    });

    it("keeps a dropped image from also reaching the page behind the scanner", () => {
        const pageDrop = vi.fn();
        const recognizeFile = vi.fn().mockResolvedValue("x");
        const { container } = render(
            <I18nProvider>
                <div onDrop={pageDrop}>
                    <ScanPanel
                        busy={false}
                        progress={0}
                        recognizeFile={recognizeFile}
                        recognizeDataUrl={vi.fn()}
                        onInsert={vi.fn()}
                        onClose={vi.fn()}
                    />
                </div>
            </I18nProvider>,
        );
        fireEvent.drop(container.querySelector(".scan-panel__drop")!, {
            dataTransfer: { files: [imageFile()] },
        });
        expect(recognizeFile).toHaveBeenCalledTimes(1);
        expect(pageDrop).not.toHaveBeenCalled();
    });

    it("reads an image pasted anywhere on the page", () => {
        const { recognizeFile } = renderPanel();
        fireEvent.paste(window);
        expect(recognizeFile).not.toHaveBeenCalled();
        fireEvent.paste(window, {
            clipboardData: { items: [{ kind: "string", type: "text/plain" }] },
        });
        expect(recognizeFile).not.toHaveBeenCalled();
        fireEvent.paste(window, {
            clipboardData: {
                items: [{ kind: "file", type: "image/png", getAsFile: () => null }],
            },
        });
        expect(recognizeFile).not.toHaveBeenCalled();
        fireEvent.paste(window, {
            clipboardData: {
                items: [
                    {
                        kind: "file",
                        type: "image/png",
                        getAsFile: () => imageFile(),
                    },
                ],
            },
        });
        expect(recognizeFile).toHaveBeenCalledTimes(1);
    });

    it("shows the camera error when there is no media device", async () => {
        const user = userEvent.setup();
        Reflect.deleteProperty(navigator, "mediaDevices");
        renderPanel();
        await user.click(screen.getByRole("button", { name: "Start camera" }));
        expect(
            screen.getByText("The camera is not available. Upload an image instead."),
        ).toBeInTheDocument();
    });

    it("shows the camera error when permission is refused", async () => {
        const user = userEvent.setup();
        getUserMedia.mockRejectedValue(new Error("denied"));
        renderPanel();
        await user.click(screen.getByRole("button", { name: "Start camera" }));
        await waitFor(() =>
            expect(
                screen.getByText("The camera is not available. Upload an image instead."),
            ).toBeInTheDocument(),
        );
    });

    it("starts the camera, survives a failing play, and stops it", async () => {
        const user = userEvent.setup();
        play.mockRejectedValue(new Error("autoplay blocked"));
        const stream = fakeStream();
        getUserMedia.mockResolvedValue(stream);
        const { unmount } = renderPanel();
        await user.click(screen.getByRole("button", { name: "Start camera" }));
        await screen.findByRole("button", { name: "Capture" });
        expect(getUserMedia).toHaveBeenCalledWith({
            video: { facingMode: "environment" },
            audio: false,
        });
        await waitFor(() =>
            expect((document.querySelector("video") as HTMLVideoElement).srcObject).toBe(stream),
        );
        expect(play).toHaveBeenCalled();

        await user.click(screen.getByRole("button", { name: "Stop camera" }));
        expect(screen.queryByRole("button", { name: "Capture" })).toBeNull();
        expect(stream.getTracks()[0]!.stop).toHaveBeenCalled();

        // Start again and let unmount stop the stream.
        await user.click(screen.getByRole("button", { name: "Start camera" }));
        await screen.findByRole("button", { name: "Capture" });
        unmount();
        expect(stream.getTracks()[0]!.stop).toHaveBeenCalledTimes(2);
    });

    it("starts the camera only once while the request is pending", async () => {
        const user = userEvent.setup();
        let resolve!: (stream: MediaStream) => void;
        getUserMedia.mockReturnValue(
            new Promise<MediaStream>((done) => {
                resolve = done;
            }),
        );
        renderPanel();
        const start = screen.getByRole("button", { name: "Start camera" });
        await user.click(start);
        await user.click(start);
        expect(getUserMedia).toHaveBeenCalledTimes(1);
        await act(async () => {
            resolve(fakeStream());
        });
        expect(await screen.findByRole("button", { name: "Capture" })).toBeInTheDocument();
    });

    it("stops a stream that arrives after the panel unmounted", async () => {
        const user = userEvent.setup();
        let resolve!: (stream: MediaStream) => void;
        const stream = fakeStream();
        getUserMedia.mockReturnValue(
            new Promise<MediaStream>((done) => {
                resolve = done;
            }),
        );
        const { unmount } = renderPanel();
        await user.click(screen.getByRole("button", { name: "Start camera" }));
        unmount();
        resolve(stream);
        await new Promise((done) => setTimeout(done, 0));
        expect(stream.getTracks()[0]!.stop).toHaveBeenCalledTimes(1);
    });

    it("captures a frame with the chosen line mode", async () => {
        const user = userEvent.setup();
        const { recognizeDataUrl } = renderPanel();
        await user.click(screen.getByRole("button", { name: "Start camera" }));
        await screen.findByRole("button", { name: "Capture" });
        const video = document.querySelector("video") as HTMLVideoElement;
        Object.defineProperty(video, "videoWidth", { value: 320 });
        Object.defineProperty(video, "videoHeight", { value: 240 });

        await user.click(screen.getByRole("button", { name: "Capture" }));
        expect(recognizeDataUrl).toHaveBeenCalledWith("data:frame", true);

        await user.click(screen.getByRole("switch", { name: "Multi-line (systems)" }));
        await user.click(screen.getByRole("button", { name: "Capture" }));
        expect(recognizeDataUrl).toHaveBeenLastCalledWith("data:frame", false);
        await waitFor(() => expect(screen.getByLabelText("Recognized text")).toBeInTheDocument());
    });

    it("does not capture before the video has a frame", async () => {
        const user = userEvent.setup();
        const { recognizeDataUrl } = renderPanel();
        await user.click(screen.getByRole("button", { name: "Start camera" }));
        await screen.findByRole("button", { name: "Capture" });
        await user.click(screen.getByRole("button", { name: "Capture" }));
        const video = document.querySelector("video") as HTMLVideoElement;
        Object.defineProperty(video, "videoWidth", { value: 320 });
        await user.click(screen.getByRole("button", { name: "Capture" }));
        expect(recognizeDataUrl).not.toHaveBeenCalled();
    });

    it("ignores an empty paste recognition", async () => {
        const recognizeFile = vi.fn().mockResolvedValue("");
        renderPanel({ recognizeFile });
        fireEvent.paste(window, {
            clipboardData: {
                items: [{ kind: "file", type: "image/png", getAsFile: () => imageFile() }],
            },
        });
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(recognizeFile).toHaveBeenCalled();
        expect(screen.queryByLabelText("Recognized text")).toBeNull();
    });

    it("ignores an empty capture recognition", async () => {
        const user = userEvent.setup();
        const recognizeDataUrl = vi.fn().mockResolvedValue("");
        renderPanel({ recognizeDataUrl });
        await user.click(screen.getByRole("button", { name: "Start camera" }));
        await screen.findByRole("button", { name: "Capture" });
        const video = document.querySelector("video") as HTMLVideoElement;
        Object.defineProperty(video, "videoWidth", { value: 320 });
        Object.defineProperty(video, "videoHeight", { value: 240 });
        await user.click(screen.getByRole("button", { name: "Capture" }));
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(recognizeDataUrl).toHaveBeenCalled();
        expect(screen.queryByLabelText("Recognized text")).toBeNull();
    });

    it("shows progress and disables actions while busy", () => {
        const { container } = renderPanel({ busy: true, progress: 40 });
        expect(screen.getByText("Reading image")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Take photo or choose image" })).toBeDisabled();
        expect(container.querySelector('[role="progressbar"]')).not.toBeNull();
    });

    it("closes the panel", async () => {
        const user = userEvent.setup();
        const { onClose } = renderPanel();
        await user.click(screen.getByRole("button", { name: "Close scan" }));
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});

describe("InkPanel", () => {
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

    beforeEach(() => {
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
            context as unknown as CanvasRenderingContext2D,
        );
        vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:ink");
        Object.assign(globalThis, {
            Path2D: class {
                constructor(public d: string) {}
            },
        });
    });

    afterEach(() => vi.restoreAllMocks());

    function renderPanel(overrides: Partial<Parameters<typeof InkPanel>[0]> = {}) {
        const props = {
            busy: false,
            onRecognize: vi.fn(),
            onClose: vi.fn(),
            ...overrides,
        };
        const view = render(
            <I18nProvider>
                <InkPanel {...props} />
            </I18nProvider>,
        );
        return { ...view, ...props };
    }

    const draw = (container: HTMLElement): void => {
        const canvas = container.querySelector("canvas")!;
        act(() => {
            for (const [type, x, y] of [
                ["pointerdown", 5, 5],
                ["pointermove", 15, 15],
                ["pointermove", 25, 25],
                ["pointerup", 25, 25],
            ] as const) {
                const event = new Event(type);
                Object.assign(event, { offsetX: x, offsetY: y, pressure: 0.5 });
                canvas.dispatchEvent(event);
            }
        });
    };

    it("undoes, redoes, clears and closes", async () => {
        const user = userEvent.setup();
        const { container, onClose } = renderPanel();
        expect(screen.getByRole("button", { name: "Undo" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Redo" })).toBeDisabled();

        draw(container);
        expect(screen.getByRole("button", { name: "Undo" })).toBeEnabled();
        await user.click(screen.getByRole("button", { name: "Undo" }));
        expect(screen.getByRole("button", { name: "Redo" })).toBeEnabled();
        await user.click(screen.getByRole("button", { name: "Redo" }));
        await user.click(screen.getByRole("button", { name: "Clear" }));
        expect(screen.getByRole("button", { name: "Undo" })).toBeDisabled();

        await user.click(screen.getByRole("button", { name: "Close handwriting" }));
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("only recognizes when there is ink", async () => {
        const user = userEvent.setup();
        const { container, onRecognize } = renderPanel();
        await user.click(screen.getByRole("button", { name: "Recognize" }));
        expect(onRecognize).not.toHaveBeenCalled();
        draw(container);
        await user.click(screen.getByRole("button", { name: "Recognize" }));
        expect(onRecognize).toHaveBeenCalledWith("data:ink");
    });

    it("shows the reading status and disables recognize while busy", () => {
        renderPanel({ busy: true });
        expect(screen.getByText("Reading handwriting")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Recognize" })).toBeDisabled();
    });

    it("sizes the canvas from the host width", () => {
        const width = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300);
        const { container, unmount } = renderPanel();
        expect(container.querySelector("canvas")).toHaveProperty("width", 300);
        unmount();
        expect(container.querySelector(".ink-canvas")).toBeNull();
        width.mockRestore();
    });

    it("falls back to the default width", () => {
        const { container } = renderPanel();
        expect(container.querySelector("canvas")).toHaveProperty("width", 620);
    });

    it("recognizes a stroke drawn with real pointer pressure", async () => {
        const user = userEvent.setup();
        const { container, onRecognize } = renderPanel();
        const canvas = container.querySelector("canvas")!;
        for (const [type, x, y, pressure] of [
            ["pointerdown", 5, 5, 0],
            ["pointermove", 15, 15, 0],
            ["pointerup", 15, 15, 0],
        ] as const) {
            const event = new Event(type);
            Object.assign(event, { offsetX: x, offsetY: y, pressure });
            canvas.dispatchEvent(event);
        }
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        await user.click(screen.getByRole("button", { name: "Recognize" }));
        expect(onRecognize).toHaveBeenCalledWith("data:ink");
    });
});
