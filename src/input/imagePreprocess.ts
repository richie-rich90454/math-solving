export interface RgbaImage {
    data: Uint8ClampedArray;
    width: number;
    height: number;
}

export interface PreprocessOptions {
    padding?: number;
    minHeight?: number;
    threshold?: number;
}

const luminance = (data: Uint8ClampedArray, i: number): number =>
    0.299 * data[i]! + 0.587 * data[i + 1]! + 0.114 * data[i + 2]!;

function whiteImage(width: number, height: number): RgbaImage {
    const data = new Uint8ClampedArray(width * height * 4).fill(255);
    return { data, width, height };
}

export function preprocessForOcr(image: RgbaImage, options: PreprocessOptions = {}): RgbaImage {
    const { padding = 8, minHeight = 160, threshold = 170 } = options;
    const { data, width, height } = image;

    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            if (data[i + 3]! < 32) continue;
            if (luminance(data, i) >= 200) continue;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
        }
    }

    if (maxX < 0 || maxY < 0) return whiteImage(width, height);

    minX = Math.max(0, minX - padding);
    minY = Math.max(0, minY - padding);
    maxX = Math.min(width - 1, maxX + padding);
    maxY = Math.min(height - 1, maxY + padding);

    const cropWidth = maxX - minX + 1;
    const cropHeight = maxY - minY + 1;
    const scale = Math.max(1, Math.ceil(minHeight / cropHeight));
    const outWidth = cropWidth * scale;
    const outHeight = cropHeight * scale;
    const out = new Uint8ClampedArray(outWidth * outHeight * 4);

    for (let y = 0; y < outHeight; y++) {
        const sourceY = minY + Math.floor(y / scale);
        for (let x = 0; x < outWidth; x++) {
            const sourceX = minX + Math.floor(x / scale);
            const source = (sourceY * width + sourceX) * 4;
            const alpha = data[source + 3]! / 255;
            const value = luminance(data, source) * alpha + 255 * (1 - alpha);
            const tone = value < threshold ? 0 : 255;
            const target = (y * outWidth + x) * 4;
            out[target] = tone;
            out[target + 1] = tone;
            out[target + 2] = tone;
            out[target + 3] = 255;
        }
    }

    return { data: out, width: outWidth, height: outHeight };
}
