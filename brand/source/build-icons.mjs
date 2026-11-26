// Generates the site's app/browser icons from the logo mark.
// Usage (from a folder with @resvg/resvg-js installed):
//   node build-icons.mjs <path/to/brand/svg/logo-mark-white.svg> <path/to/public>
// Outputs: favicon.svg, favicon.ico (16/32/48), apple-touch-icon.png (180),
//          icon-192.png, icon-512.png, icon-maskable-512.png
import fs from "node:fs";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";

const [, , markFile, outDir] = process.argv;
const BG = "#0a0a0a";
const r = (n, d = 2) => Number(n.toFixed(d));

const mark = fs.readFileSync(markFile, "utf8");
const [vx, vy, vw, vh] = mark.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
const inner = mark.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace(/<title>.*?<\/title>/, "");

/** Square icon: the mark scaled to `fill` of the canvas height, centered. */
function iconSvg({ fill, radius = 0, title = false }) {
  const S = 1000;
  const h = S * fill;
  const w = (h * vw) / vh;
  const x = (S - w) / 2;
  const y = (S - h) / 2;
  const k = h / vh;
  const t = title ? '<title>4:18 Defense</title>' : "";
  const a11y = title ? ' role="img" aria-label="4:18 Defense"' : "";
  return `<svg xmlns="http://www.w3.org/2000/svg"${a11y} viewBox="0 0 ${S} ${S}">${t}<rect width="${S}" height="${S}" rx="${radius}" fill="${BG}"/><g transform="translate(${r(x - vx * k)} ${r(y - vy * k)}) scale(${r(k, 5)})">${inner}</g></svg>\n`;
}

const png = (svg, size) =>
  new Resvg(svg, { fitTo: { mode: "width", value: size } }).render().asPng();

// Browser tab: rounded tile, mark large so it reads at 16px.
const tab = iconSvg({ fill: 0.84, radius: 180, title: true });
// Home screens: full-bleed square; the OS applies its own corner mask.
const square = iconSvg({ fill: 0.7 });
// Android maskable: mark inside the central 80% safe zone.
const maskable = iconSvg({ fill: 0.56 });

fs.writeFileSync(path.join(outDir, "favicon.svg"), tab);
fs.writeFileSync(path.join(outDir, "apple-touch-icon.png"), png(square, 180));
fs.writeFileSync(path.join(outDir, "icon-192.png"), png(square, 192));
fs.writeFileSync(path.join(outDir, "icon-512.png"), png(square, 512));
fs.writeFileSync(path.join(outDir, "icon-maskable-512.png"), png(maskable, 512));

// favicon.ico with embedded PNGs (supported by every browser since Vista-era IE).
const sizes = [16, 32, 48];
const images = sizes.map((s) => png(tab, s));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + i * 16;
  header.writeUInt8(s, e);
  header.writeUInt8(s, e + 1);
  header.writeUInt8(0, e + 2);
  header.writeUInt8(0, e + 3);
  header.writeUInt16LE(1, e + 4);
  header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(images[i].length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += images[i].length;
});
fs.writeFileSync(path.join(outDir, "favicon.ico"), Buffer.concat([header, ...images]));
console.log("icons written to", outDir);
