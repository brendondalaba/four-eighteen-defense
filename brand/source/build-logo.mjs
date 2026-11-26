// Generates the 4:18 Defense logo set as outlined SVGs (no font dependencies).
// Geometry is traced from the client's original raster logo, centered on x = 0.
// Usage: node build-logo.mjs <outDir>
// Requires (outside this project): npm i opentype.js @fontsource/cormorant-garamond @fontsource/montserrat
import fs from "node:fs";
import path from "node:path";
import opentype from "opentype.js";

const outDir = process.argv[2];
fs.mkdirSync(outDir, { recursive: true });

const r = n => Math.round(n * 100) / 100;
const mirror = pts => pts.map(([x, y]) => [-x, y]);

// ---------- Shield: one closed ring, open at the bottom where the blade passes ----------
// Left-half control points; the right half is the mirror image.
const shield = [
  // start at inner bottom-left end, climb the inner edge
  "M -62 1003",
  "C -175 885 -262 720 -270 462", // inner left side
  "C -180 452 -72 405 0 375", // inner top-left to inner peak
  "C 72 405 180 452 270 462", // inner top-right
  "C 262 720 175 885 62 1003", // inner right side down
  "L 62 1078", // right cut
  "C 220 940 330 760 333 405", // outer right side up
  "C 220 392 80 330 0 300", // outer top-right to peak
  "C -80 330 -220 392 -333 405", // outer top-left
  "C -330 760 -220 940 -62 1078", // outer left side down
  "Z",
].join(" ");

// ---------- Sword (cross) ----------
const W = 28; // half-width of grip and blade
const swordRight = [
  [0, 435],
  [39, 471],
  [W, 490],
  [W, 614],
  [160, 612],
  [196, 645],
  [162, 677],
  [W, 673],
  [W, 1132],
  [0, 1218],
];
const swordPts = [...swordRight, ...mirror(swordRight.slice(1, -1)).reverse()];
const sword = `M ${swordPts.map(([x, y]) => `${x} ${y}`).join(" L ")} Z`;
// Fuller: the thin groove down the blade (cut out with evenodd)
const fuller = "M 0 960 L 3.5 995 L 3.5 1150 L 0 1188 L -3.5 1150 L -3.5 995 Z";

const markPaths = `<path fill-rule="evenodd" d="${shield}"/><path fill-rule="evenodd" d="${sword} ${fuller}"/>`;
const MARK_BOX = { x: -333, y: 300, w: 666, h: 918 };

// ---------- Type ----------
const fontDir = "node_modules/@fontsource";
const serif = opentype.loadSync(
  `${fontDir}/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff`
);
const sans = opentype.loadSync(
  `${fontDir}/montserrat/files/montserrat-latin-500-normal.woff`
);

// Serif numerals use the lining-figure glyphs (the font's default figures are old-style).
const LINING = { 1: "one.lf", 4: "four.lf", 8: "eight.lf" };
function serifGlyph(ch) {
  const name = LINING[ch];
  for (let i = 0; i < serif.glyphs.length; i++) {
    const g = serif.glyphs.get(i);
    if (g.name === name) return g;
  }
  throw new Error(`missing glyph ${name}`);
}
function glyphPath(font, ch, x, baseline, size) {
  if (font === serif) return serifGlyph(ch).getPath(x, baseline, size);
  return font.getPath(ch, x, baseline, size);
}
function advance(font, ch, size) {
  if (font === serif)
    return (serifGlyph(ch).advanceWidth * size) / serif.unitsPerEm;
  return font.getAdvanceWidth(ch, size);
}
function bbox(p) {
  return p.getBoundingBox();
}

// Numerals "4:18": "4" ends left of the sword tip, the colon sits under it, "18" starts right of it.
function numerals({ cx, baseline, height }) {
  // Size so the "1" (lining figure) reaches `height` above baseline.
  const probe = glyphPath(serif, "1", 0, 0, 1000);
  const size = (height / -bbox(probe).y1) * 1000;
  const gap = height * 0.17;
  const four = glyphPath(serif, "4", 0, baseline, size);
  const fb = bbox(four);
  const fourShift = cx - gap - fb.x2;
  const four2 = glyphPath(serif, "4", fourShift, baseline, size);
  const one = glyphPath(serif, "1", 0, baseline, size);
  const ob = bbox(one);
  const oneX = cx + gap - ob.x1;
  const one2 = glyphPath(serif, "1", oneX, baseline, size);
  const eightX = oneX + advance(serif, "1", size) - height * 0.02;
  const eight = glyphPath(serif, "8", eightX, baseline, size);
  const dotR = height * 0.07;
  const dots = [baseline - height * 0.61, baseline - height * 0.34]
    .map(
      cy =>
        `M ${r(cx - dotR)} ${r(cy)} a ${r(dotR)} ${r(dotR)} 0 1 0 ${r(dotR * 2)} 0 a ${r(dotR)} ${r(dotR)} 0 1 0 ${r(-dotR * 2)} 0 Z`
    )
    .join(" ");
  const d =
    [four2, one2, eight].map(p => p.toPathData(2)).join(" ") + " " + dots;
  const xs = [bbox(four2).x1, bbox(eight).x2];
  return { d, x1: xs[0], x2: xs[1], top: baseline - height, bottom: baseline };
}

// Tracked word fitted to an exact width.
function trackedWord(word, { x1, x2, baseline, capHeight }) {
  const probe = glyphPath(sans, "E", 0, 0, 1000);
  const size = (capHeight / -bbox(probe).y1) * 1000;
  const glyphs = [...word];
  const inkWidths = glyphs.map(ch => {
    const b = bbox(glyphPath(sans, ch, 0, 0, size));
    return { ch, x1: b.x1, w: b.x2 - b.x1 };
  });
  const totalInk = inkWidths.reduce((s, g) => s + g.w, 0);
  const space = (x2 - x1 - totalInk) / (glyphs.length - 1);
  let x = x1;
  const parts = inkWidths.map(g => {
    const p = glyphPath(sans, g.ch, x - g.x1, baseline, size);
    x += g.w + space;
    return p.toPathData(2);
  });
  return parts.join(" ");
}

// ---------- Compose ----------
function svg({
  viewBox,
  body,
  fill = "currentColor",
  title = "4:18 Defense",
  bg,
}) {
  const [vx, vy, vw, vh] = viewBox;
  const rect = bg
    ? `<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="${bg}"/>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.map(r).join(" ")}" role="img" aria-label="${title}"><title>${title}</title>${rect}<g fill="${fill}">${body}</g></svg>\n`;
}

// Stacked (primary) lockup, matching the original layout.
const num = numerals({ cx: 0, baseline: 1425, height: 240 });
const defense = trackedWord("DEFENSE", {
  x1: -425,
  x2: 425,
  baseline: 1565,
  capHeight: 84,
});
const stackedBody = `${markPaths}<path d="${num.d}"/><path d="${defense}"/>`;
const PAD = 60;
const stackedBox = [-425 - PAD, 300 - PAD, 850 + PAD * 2, 1565 - 300 + PAD * 2];

// Horizontal lockup: mark, then numerals over a tracked "DEFENSE" sized to the numerals' width.
const hNumH = 420;
const textX = MARK_BOX.x + MARK_BOX.w + 110; // left edge of text block
const hBaseline = 300 + 590;
const hnumRaw = numerals({ cx: 0, baseline: hBaseline, height: hNumH });
const hShift = textX - hnumRaw.x1;
const hDefense = trackedWord("DEFENSE", {
  x1: textX,
  x2: textX + (hnumRaw.x2 - hnumRaw.x1),
  baseline: hBaseline + 255,
  capHeight: 112,
});
const horizontalBody = `${markPaths}<path transform="translate(${r(hShift)} 0)" d="${hnumRaw.d}"/><path d="${hDefense}"/>`;
const hRight = textX + (hnumRaw.x2 - hnumRaw.x1);
const horizontalBox = [
  MARK_BOX.x - PAD,
  300 - PAD,
  hRight - MARK_BOX.x + PAD * 2,
  918 + PAD * 2,
];

// Mark only.
const markBox = [
  MARK_BOX.x - PAD,
  MARK_BOX.y - PAD,
  MARK_BOX.w + PAD * 2,
  MARK_BOX.h + PAD * 2,
];
// Square mark for favicons / app icons.
const side = MARK_BOX.h + 220;
const squareBox = [
  -side / 2,
  MARK_BOX.y + MARK_BOX.h / 2 - side / 2,
  side,
  side,
];

const files = {
  "logo-stacked.svg": svg({ viewBox: stackedBox, body: stackedBody }),
  "logo-horizontal.svg": svg({ viewBox: horizontalBox, body: horizontalBody }),
  "logo-mark.svg": svg({ viewBox: markBox, body: markPaths }),
  "logo-stacked-white.svg": svg({
    viewBox: stackedBox,
    body: stackedBody,
    fill: "#ffffff",
  }),
  "logo-stacked-black.svg": svg({
    viewBox: stackedBox,
    body: stackedBody,
    fill: "#000000",
  }),
  "logo-horizontal-white.svg": svg({
    viewBox: horizontalBox,
    body: horizontalBody,
    fill: "#ffffff",
  }),
  "logo-horizontal-black.svg": svg({
    viewBox: horizontalBox,
    body: horizontalBody,
    fill: "#000000",
  }),
  "logo-mark-white.svg": svg({
    viewBox: markBox,
    body: markPaths,
    fill: "#ffffff",
  }),
  "logo-mark-black.svg": svg({
    viewBox: markBox,
    body: markPaths,
    fill: "#000000",
  }),
  "favicon.svg": (() => {
    const [x, y, w, h] = squareBox;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[x, y, w, h].map(r).join(" ")}"><rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${r(w * 0.18)}" fill="#000"/><g fill="#fff">${markPaths}</g></svg>\n`;
  })(),
  "preview-stacked-on-black.svg": svg({
    viewBox: stackedBox,
    body: stackedBody,
    fill: "#fff",
    bg: "#000",
  }),
  "preview-horizontal-on-black.svg": svg({
    viewBox: horizontalBox,
    body: horizontalBody,
    fill: "#fff",
    bg: "#000",
  }),
};
for (const [name, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(outDir, name), content);
}
console.log(`wrote ${Object.keys(files).length} files to ${outDir}`);
