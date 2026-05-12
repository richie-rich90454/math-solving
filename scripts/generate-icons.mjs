import { createGzip } from "node:zlib";
import { writeFileSync } from "node:fs";

function createPNG(size, outPath) {
    const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

    const ihdrData = Buffer.alloc(13);
    ihdrData.writeUInt32BE(size, 0);
    ihdrData.writeUInt32BE(size, 4);
    ihdrData[8] = 8;
    ihdrData[9] = 2;
    ihdrData[10] = 0;
    ihdrData[11] = 0;
    ihdrData[12] = 0;
    const ihdr = makeChunk("IHDR", ihdrData);

    const rawData = Buffer.alloc(size * size * 3 + size);
    const turq = [0, 0xa6, 0xa6];
    const white = [0xff, 0xff, 0xff];

    for (let y = 0; y < size; y++) {
        rawData[y * (size * 3 + 1)] = 0;
        for (let x = 0; x < size; x++) {
            const cx = size / 2,
                cy = size / 2,
                scale = size / 3;
            const mx = Math.abs(x - cx) / scale;
            const my = (y - cy) / scale;
            const isM =
                y >= size * 0.2 &&
                y <= size * 0.8 &&
                ((Math.abs(x - cx) < (my + 0.8) * scale * 0.4 &&
                    Math.abs(x - cx) > (my + 0.8) * scale * 0.15 &&
                    my < 0 &&
                    my > -0.6) ||
                    (my > 0 && my < 0.6 && Math.abs(x - cx) < scale * 0.3));

            const [r, g, b] = isM ? white : turq;
            const off = y * (size * 3 + 1) + 1 + x * 3;
            rawData[off] = r;
            rawData[off + 1] = g;
            rawData[off + 2] = b;
        }
    }

    const gzip = createGzip({ level: 6 });
    const chunks = [];
    gzip.on("data", (chunk) => chunks.push(chunk));
    gzip.on("end", () => {
        const idat = makeChunk("IDAT", Buffer.concat(chunks));
        const iend = makeChunk("IEND", Buffer.alloc(0));
        writeFileSync(outPath, Buffer.concat([signature, ihdr, idat, iend]));
        console.log(`Created ${outPath} (${size}x${size})`);
    });
    gzip.end(rawData);
}

function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeAndData = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const crc = crc32(typeAndData);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc, 0);
    return Buffer.concat([len, typeAndData, crcBuf]);
}

function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
        crc ^= buf[i];
        for (let j = 0; j < 8; j++) {
            crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
        }
    }
    return (crc ^ 0xffffffff) >>> 0;
}

createPNG(192, "public/icon-192.png");
createPNG(512, "public/icon-512.png");
