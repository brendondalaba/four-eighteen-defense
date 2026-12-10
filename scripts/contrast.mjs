// Checks WCAG 2.x contrast for the color pairs below, reading values from src/styles/tokens.css.
// Usage: npm run contrast            print the table, exit 1 if a pair fails
//        npm run contrast -- --write also replace the table in docs/DESIGN.md
import fs from "node:fs";

const TOKENS = new URL("../src/styles/tokens.css", import.meta.url);
const DESIGN = new URL("../docs/DESIGN.md", import.meta.url);

// [label, foreground token, background token, minimum ratio]
const PAIRS = [
  ["foreground on background", "foreground", "background", 4.5],
  ["foreground on surface", "foreground", "surface", 4.5],
  ["muted-foreground on background", "muted-foreground", "background", 4.5],
  ["muted-foreground on muted", "muted-foreground", "muted", 4.5],
  ["muted-foreground on surface", "muted-foreground", "surface", 4.5],
  ["primary-foreground on primary", "primary-foreground", "primary", 4.5],
  [
    "secondary-foreground on secondary",
    "secondary-foreground",
    "secondary",
    4.5,
  ],
  ["accent-foreground on accent", "accent-foreground", "accent", 4.5],
  ["inverse-foreground on inverse", "inverse-foreground", "inverse", 4.5],
  [
    "inverse-muted-foreground on inverse",
    "inverse-muted-foreground",
    "inverse",
    4.5,
  ],
  ["overlay-foreground on overlay", "overlay-foreground", "overlay", 4.5],
  [
    "overlay-muted-foreground on overlay",
    "overlay-muted-foreground",
    "overlay",
    4.5,
  ],
  ["success-foreground on success", "success-foreground", "success", 4.5],
  ["warning-foreground on warning", "warning-foreground", "warning", 4.5],
  ["danger-foreground on danger", "danger-foreground", "danger", 4.5],
  ["danger (as error text) on background", "danger", "background", 4.5],
  ["input border on background", "input", "background", 3],
  ["focus ring on background", "ring", "background", 3],
];

const OKLCH = /oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/g;

/** Every `--name: value;` in :root, resolved to [light, dark] oklch triples. */
function readTokens(css) {
  const raw = Object.fromEntries(
    [...css.matchAll(/^\s*--([\w-]+):\s*([^;]+);/gm)].map(m => [m[1], m[2]])
  );
  const resolve = name => {
    const value = raw[name];
    if (!value) throw new Error(`Unknown token --${name}`);
    const ref = value.match(/^var\(--([\w-]+)\)$/);
    if (ref) return resolve(ref[1]);
    const colors = [...value.matchAll(OKLCH)].map(m => m.slice(1).map(Number));
    if (colors.length === 0) throw new Error(`--${name} is not an oklch color`);
    return colors.length === 1 ? [colors[0], colors[0]] : colors;
  };
  return resolve;
}

function luminance([l, c, h]) {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const lms = [
    l + 0.3963377774 * a + 0.2158037573 * b,
    l - 0.1055613458 * a - 0.0638541728 * b,
    l - 0.0894841775 * a - 1.291485548 * b,
  ].map(v => v ** 3);
  const rgb = [
    4.0767416621 * lms[0] - 3.3077115913 * lms[1] + 0.2309699292 * lms[2],
    -1.2684380046 * lms[0] + 2.6097574011 * lms[1] - 0.3413193965 * lms[2],
    -0.0041960863 * lms[0] - 0.7034186147 * lms[1] + 1.707614701 * lms[2],
  ].map(v => Math.min(1, Math.max(0, v)));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function ratio(fg, bg) {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const resolve = readTokens(fs.readFileSync(TOKENS, "utf8"));
let failed = false;
const rows = PAIRS.map(([label, fg, bg, min]) => {
  const cells = [0, 1].map(theme => {
    const r = ratio(resolve(fg)[theme], resolve(bg)[theme]);
    if (r < min) failed = true;
    return r < min ? `**${r.toFixed(2)}** ✗` : r.toFixed(2);
  });
  return `| ${label} | ${cells[0]} | ${cells[1]} |`;
});
const table = ["| Pair | Light | Dark |", "| --- | --- | --- |", ...rows].join(
  "\n"
);

process.stdout.write(`${table}\n`);
if (process.argv.includes("--write")) {
  const doc = fs.readFileSync(DESIGN, "utf8");
  const updated = doc.replace(
    /(<!-- contrast:start -->\n)[\s\S]*?(\n<!-- contrast:end -->)/,
    `$1${table}$2`
  );
  if (updated === doc && !doc.includes(table)) {
    throw new Error("contrast markers not found in docs/DESIGN.md");
  }
  fs.writeFileSync(DESIGN, updated);
  process.stdout.write("\nUpdated docs/DESIGN.md\n");
}
if (failed) {
  console.error(
    "\nSome pairs are below the minimum (text 4.5, borders and rings 3)."
  );
  process.exit(1);
}
