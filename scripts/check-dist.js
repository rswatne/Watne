const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const expectedAssets = [
  "404.html",
  "manifest.json",
  "sw.js",
  "fonts.css",
  "assets/lucide.min.js",
  "assets/LUCIDE-LICENSE.txt",
  "assets/pdfjs/pdf.min.mjs",
  "assets/pdfjs/pdf.worker.min.mjs",
  "assets/pdfjs/LICENSE.txt",
  "assets/fonts/OFL-inter.txt",
  "assets/fonts/OFL-barlow-condensed.txt",
  "assets/fonts/OFL-jetbrains-mono.txt",
  "assets/fonts/inter-latin-400-normal.woff2",
  "assets/fonts/inter-latin-500-normal.woff2",
  "assets/fonts/inter-latin-600-normal.woff2",
  "assets/fonts/inter-latin-700-normal.woff2",
  "assets/fonts/inter-latin-800-normal.woff2",
  "assets/fonts/barlow-condensed-latin-500-normal.woff2",
  "assets/fonts/barlow-condensed-latin-600-normal.woff2",
  "assets/fonts/barlow-condensed-latin-700-normal.woff2",
  "assets/fonts/barlow-condensed-latin-800-normal.woff2",
  "assets/fonts/jetbrains-mono-latin-400-normal.woff2",
  "assets/fonts/jetbrains-mono-latin-500-normal.woff2",
  "assets/fonts/jetbrains-mono-latin-700-normal.woff2"
];
const errors = [];

for (const asset of expectedAssets) {
  if (!fs.existsSync(path.join(dist, asset))) errors.push(`dist is missing ${asset}`);
}

for (const page of [
  "cnc-kalkulator",
  "dato-tid",
  "hage-utendors",
  "kontakt",
  "lonnskalkulator",
  "mengdekalkulator",
  "om",
  "personvern",
  "privatokonomi",
  "strom-elbil",
  "verktoy-tabeller"
]) {
  const file = path.join(dist, page, "index.html");
  if (!fs.existsSync(file)) {
    errors.push(`dist is missing ${page}/index.html`);
    continue;
  }

  const html = fs.readFileSync(file, "utf8");
  if (!html.includes('<header class="seo-header">')) errors.push(`${page}: shared header was not generated`);
  if (!html.includes('<footer class="seo-footer">')) errors.push(`${page}: shared footer was not generated`);
  if (html.includes("@include:")) errors.push(`${page}: unresolved HTML include`);
}

const index = fs.readFileSync(path.join(dist, "index.html"), "utf8");
if ((index.match(/rel="manifest"/g) || []).length !== 1) {
  errors.push("dist/index.html must contain exactly one manifest link");
}
if (!index.includes("js/pdfjs-loader.js")) {
  errors.push("dist/index.html does not load the local PDF.js loader");
}
if (/fonts\.googleapis\.com|unpkg\.com\/lucide/i.test(index)) {
  errors.push("dist/index.html still loads fonts or Lucide from a CDN");
}

for (const file of ["js/manual-library.js", "js/salary-comparison.js"]) {
  const source = fs.readFileSync(path.join(dist, file), "utf8");
  if (/cdnjs\.cloudflare\.com\/ajax\/libs\/pdf\.js/i.test(source)) {
    errors.push(`${file} still loads PDF.js from a CDN`);
  }
}

const fontsCss = fs.readFileSync(path.join(dist, "fonts.css"), "utf8");
for (const match of fontsCss.matchAll(/url\(["']?([^)"']+)["']?\)/g)) {
  const url = new URL(match[1], "https://watne.app/fonts.css");
  if (url.origin !== "https://watne.app") continue;
  const asset = path.join(dist, decodeURIComponent(url.pathname).replace(/^[/\\]+/, ""));
  if (!fs.existsSync(asset)) errors.push(`fonts.css references missing asset ${url.pathname}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Production output checks passed.");
}
