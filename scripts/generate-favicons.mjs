import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

// Use the checked-in official mark; do not redraw or alter its paths or color.
// Sharp is already installed by Next.js. This script adds no runtime dependency.
const source = await readFile(new URL('../public/futurestack-icon-black.svg', import.meta.url));
const publicRoot = new URL('../public/', import.meta.url);

async function render(size, background = { r: 0, g: 0, b: 0, alpha: 0 }) {
  const inset = Math.round(size / 8);
  const mark = await sharp(source, { density: 384 })
    .resize(size - inset * 2, size - inset * 2)
    .png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: mark, left: inset, top: inset }])
    .png({ compressionLevel: 9, palette: true, effort: 10, dither: 0 }).toBuffer();
}

for (const [name, size] of [
  ['favicon-48x48.png', 48],
  ['favicon-192x192.png', 192],
]) {
  const png = await render(size);
  await writeFile(new URL(name, publicRoot), png);
  console.log(`${name}: ${size}×${size}, ${png.length} bytes`);
}

// Keep the Apple home screen artwork on its existing opaque white canvas.
const appleIcon = await render(180, '#ffffff');
await writeFile(new URL('apple-touch-icon.png', publicRoot), appleIcon);
console.log(`apple-touch-icon.png: 180×180, ${appleIcon.length} bytes`);

// An ICO directory wrapping PNG frames keeps the file compact and supports
// standard 16px browser tabs, 32px displays and 48px search-result surfaces.
const sizes = [16, 32, 48];
const frames = await Promise.all(sizes.map(async size =>
  sharp(await render(size)).ensureAlpha().png({ compressionLevel: 9 }).toBuffer(),
));
const header = Buffer.alloc(6 + 16 * frames.length);
header.writeUInt16LE(1, 2); // Image type: icon.
header.writeUInt16LE(frames.length, 4);
let offset = header.length;
frames.forEach((frame, index) => {
  const entry = 6 + 16 * index;
  header[entry] = sizes[index];
  header[entry + 1] = sizes[index];
  header.writeUInt16LE(1, entry + 4); // Color planes.
  header.writeUInt16LE(32, entry + 6); // Bits per pixel.
  header.writeUInt32LE(frame.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += frame.length;
});
const ico = Buffer.concat([header, ...frames]);
assert.equal(ico.length, offset);
await writeFile(new URL('favicon.ico', publicRoot), ico);
console.log(`favicon.ico: ${sizes.join('/')}px, ${ico.length} bytes`);
