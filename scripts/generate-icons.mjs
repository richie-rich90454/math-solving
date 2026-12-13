import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const svg = readFileSync("public/favicon.svg", "utf8");
const browser = await chromium.launch();
const page = await browser.newPage();

async function render(size, { background = null, scale = 1 } = {}) {
    await page.setViewportSize({ width: size, height: size });
    const content = size * scale;
    const offset = (size - content) / 2;
    await page.setContent(
        `<style>
            html, body { margin: 0; width: ${size}px; height: ${size}px; overflow: hidden; ${
                background ? `background: ${background};` : ""
            } }
            svg { display: block; width: ${content}px; height: ${content}px; margin: ${offset}px; }
        </style>${svg}`,
    );
    return page.screenshot({ omitBackground: !background });
}

function write(path, buffer) {
    writeFileSync(path, buffer);
    console.log(`${path} ${buffer.length} bytes`);
}

function buildIco(images) {
    const header = Buffer.alloc(6);
    header.writeUInt16LE(0, 0);
    header.writeUInt16LE(1, 2);
    header.writeUInt16LE(images.length, 4);
    const entries = [];
    const payloads = [];
    let offset = 6 + images.length * 16;
    for (const image of images) {
        const entry = Buffer.alloc(16);
        entry.writeUInt8(image.size >= 256 ? 0 : image.size, 0);
        entry.writeUInt8(image.size >= 256 ? 0 : image.size, 1);
        entry.writeUInt8(0, 2);
        entry.writeUInt8(0, 3);
        entry.writeUInt16LE(1, 4);
        entry.writeUInt16LE(32, 6);
        entry.writeUInt32LE(image.buffer.length, 8);
        entry.writeUInt32LE(offset, 12);
        offset += image.buffer.length;
        entries.push(entry);
        payloads.push(image.buffer);
    }
    return Buffer.concat([header, ...entries, ...payloads]);
}

const favicon16 = await render(16);
const favicon32 = await render(32);
const favicon48 = await render(48);
write("public/favicon-16x16.png", favicon16);
write("public/favicon-32x32.png", favicon32);
write("public/favicon-48x48.png", favicon48);
write(
    "public/favicon.ico",
    buildIco([
        { size: 16, buffer: favicon16 },
        { size: 32, buffer: favicon32 },
        { size: 48, buffer: favicon48 },
    ]),
);

write("public/apple-touch-icon.png", await render(180, { background: "#00a6a6" }));
write("public/icon-192.png", await render(192));
write("public/icon-512.png", await render(512));
write("public/maskable-192.png", await render(192, { background: "#00a6a6", scale: 0.76 }));
write("public/maskable-512.png", await render(512, { background: "#00a6a6", scale: 0.76 }));
write("public/mstile-150x150.png", await render(150, { background: "#00a6a6", scale: 0.86 }));

await browser.close();
