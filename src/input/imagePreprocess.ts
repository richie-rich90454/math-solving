export interface RgbaImage {
    data: Uint8ClampedArray;
    width: number;
    height: number;
}

export interface PreprocessOptions {
    /** White border added around the scaled content, in output pixels. */
    padding?: number;
    /** Target content height before the border is added. */
    minHeight?: number;
    maxScale?: number;
    /** Override the automatic Otsu threshold. */
    threshold?: number;
}

function luminanceAt(data: Uint8ClampedArray, i: number): number {
    const alpha = data[i + 3]! / 255;
    const raw = 0.299 * data[i]! + 0.587 * data[i + 1]! + 0.114 * data[i + 2]!;
    return raw * alpha + 255 * (1 - alpha);
}

function whiteImage(width: number, height: number): RgbaImage {
    const data = new Uint8ClampedArray(width * height * 4).fill(255);
    return { data, width, height };
}

function otsu(histogram: number[]): number {
    let total = 0;
    let sum = 0;
    for (let i = 0; i < 256; i++) {
        const count = histogram[i]!;
        total += count;
        sum += i * count;
    }

    let sumBackground = 0;
    let weightBackground = 0;
    let best = -1;
    let threshold = 127;
    for (let t = 0; t < 256; t++) {
        weightBackground += histogram[t]!;
        if (weightBackground === 0) continue;
        const weightForeground = total - weightBackground;
        if (weightForeground === 0) break;
        sumBackground += t * histogram[t]!;
        const meanBackground = sumBackground / weightBackground;
        const meanForeground = (sum - sumBackground) / weightForeground;
        const between =
            weightBackground * weightForeground * (meanBackground - meanForeground) ** 2;
        if (between > best) {
            best = between;
            threshold = t;
        }
    }
    return threshold;
}

export function preprocessForOcr(image: RgbaImage, options: PreprocessOptions = {}): RgbaImage {
    const { padding = 16, minHeight = 160, maxScale = 4, threshold } = options;
    const { data, width, height } = image;
    if (width === 0 || height === 0) return whiteImage(width, height);

    let borderSum = 0;
    let borderCount = 0;
    for (let x = 0; x < width; x++) {
        borderSum += luminanceAt(data, (x * 4) | 0);
        borderSum += luminanceAt(data, ((height - 1) * width + x) * 4);
        borderCount += 2;
    }
    for (let y = 0; y < height; y++) {
        borderSum += luminanceAt(data, y * width * 4);
        borderSum += luminanceAt(data, (y * width + width - 1) * 4);
        borderCount += 2;
    }
    const background = borderSum / Math.max(1, borderCount);
    const darkBackground = background < 128;
    const isInk = (lum: number): boolean =>
        darkBackground ? lum > background + 60 : lum < background - 60;

    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (!isInk(luminanceAt(data, (y * width + x) * 4))) continue;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
        }
    }
    if (maxX < 0 || maxY < 0) return whiteImage(width, height);

    minX = Math.max(0, minX - 2);
    minY = Math.max(0, minY - 2);
    maxX = Math.min(width - 1, maxX + 2);
    maxY = Math.min(height - 1, maxY + 2);

    const cropWidth = maxX - minX + 1;
    const cropHeight = maxY - minY + 1;
    const scale = Math.min(maxScale, Math.max(1, Math.ceil(minHeight / cropHeight)));
    const contentWidth = cropWidth * scale;
    const contentHeight = cropHeight * scale;
    const outWidth = contentWidth + padding * 2;
    const outHeight = contentHeight + padding * 2;

    const grays = new Uint8Array(contentWidth * contentHeight);
    const histogram = new Array<number>(256).fill(0);
    for (let y = 0; y < contentHeight; y++) {
        const sourceY = minY + Math.floor(y / scale);
        for (let x = 0; x < contentWidth; x++) {
            const sourceX = minX + Math.floor(x / scale);
            let value = luminanceAt(data, (sourceY * width + sourceX) * 4);
            if (darkBackground) value = 255 - value;
            const index = y * contentWidth + x;
            grays[index] = Math.round(value);
            histogram[grays[index]!]!++;
        }
    }

    const cut = threshold ?? otsu(histogram);
    const out = new Uint8ClampedArray(outWidth * outHeight * 4).fill(255);
    for (let y = 0; y < contentHeight; y++) {
        for (let x = 0; x < contentWidth; x++) {
            if (grays[y * contentWidth + x]! > cut) continue;
            const target = ((y + padding) * outWidth + (x + padding)) * 4;
            out[target] = 0;
            out[target + 1] = 0;
            out[target + 2] = 0;
            out[target + 3] = 255;
        }
    }

    return { data: out, width: outWidth, height: outHeight };
}
