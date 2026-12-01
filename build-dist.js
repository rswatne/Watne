// Bygger en produksjonsmappe (dist/) med minifiserte HTML-filer. Kildefilene endres ikke.
const fs = require('fs');
const path = require('path');
const { minify } = require('html-minifier-terser');

const root = __dirname;
const out = path.join(root, 'dist');
const skip = new Set(['node_modules', '.git', '.wrangler', 'backup', 'dist', 'partials', 'scripts', 'tests', 'package.json', 'package-lock.json', 'wrangler.jsonc', '.assetsignore', 'build-dist.js', 'input.css', 'tailwind.config.js', 'README.md', '.gitignore']);
const includePattern = /<!--\s*@include:([a-z-]+)\s*-->/g;
const bundledAssets = [
    ['node_modules/lucide/dist/umd/lucide.min.js', 'assets/lucide.min.js'],
    ['node_modules/lucide/LICENSE', 'assets/LUCIDE-LICENSE.txt'],
    ['node_modules/pdfjs-dist/build/pdf.min.mjs', 'assets/pdfjs/pdf.min.mjs'],
    ['node_modules/pdfjs-dist/build/pdf.worker.min.mjs', 'assets/pdfjs/pdf.worker.min.mjs'],
    ['node_modules/pdfjs-dist/LICENSE', 'assets/pdfjs/LICENSE.txt'],
    ['node_modules/@fontsource/inter/LICENSE', 'assets/fonts/OFL-inter.txt'],
    ['node_modules/@fontsource/barlow-condensed/LICENSE', 'assets/fonts/OFL-barlow-condensed.txt'],
    ['node_modules/@fontsource/jetbrains-mono/LICENSE', 'assets/fonts/OFL-jetbrains-mono.txt'],
    ['node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2', 'assets/fonts/inter-latin-400-normal.woff2'],
    ['node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2', 'assets/fonts/inter-latin-500-normal.woff2'],
    ['node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-500-normal.woff2', 'assets/fonts/barlow-condensed-latin-500-normal.woff2'],
    ['node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2', 'assets/fonts/jetbrains-mono-latin-400-normal.woff2'],
    ['node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2', 'assets/fonts/inter-latin-600-normal.woff2'],
    ['node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2', 'assets/fonts/inter-latin-700-normal.woff2'],
    ['node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2', 'assets/fonts/inter-latin-800-normal.woff2'],
    ['node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2', 'assets/fonts/barlow-condensed-latin-600-normal.woff2'],
    ['node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2', 'assets/fonts/barlow-condensed-latin-700-normal.woff2'],
    ['node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2', 'assets/fonts/barlow-condensed-latin-800-normal.woff2'],
    ['node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2', 'assets/fonts/jetbrains-mono-latin-500-normal.woff2'],
    ['node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2', 'assets/fonts/jetbrains-mono-latin-700-normal.woff2']
];

function expandIncludes(html, source) {
    return html.replace(includePattern, (marker, name) => {
        const includePath = path.join(root, 'partials', `${name}.html`);
        if (!fs.existsSync(includePath)) {
            throw new Error(`Unknown HTML include "${name}" in ${path.relative(root, source)}`);
        }
        return fs.readFileSync(includePath, 'utf8');
    });
}

async function copy(src, dest) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
        if (src === root && skip.has(entry.name)) continue;
        const from = path.join(src, entry.name);
        const to = path.join(dest, entry.name);
        if (entry.isDirectory()) await copy(from, to);
        else if (entry.name.endsWith('.html')) {
            const html = expandIncludes(fs.readFileSync(from, 'utf8'), from);
            const min = await minify(html, {
                collapseWhitespace: true,
                conservativeCollapse: true,
                removeComments: true,
                minifyCSS: true,
                minifyJS: false
            });
            fs.writeFileSync(to, min);
            console.log(`${path.relative(root, from)}: ${html.length} -> ${min.length}`);
        } else fs.copyFileSync(from, to);
    }
}

fs.rmSync(out, { recursive: true, force: true });
copy(root, out)
    .then(() => {
        for (const [source, destination] of bundledAssets) {
            const from = path.join(root, source);
            const to = path.join(out, destination);
            if (!fs.existsSync(from)) throw new Error(`Required build asset not found: ${source}`);
            fs.mkdirSync(path.dirname(to), { recursive: true });
            fs.copyFileSync(from, to);
        }
    })
    .catch(err => { console.error(err); process.exit(1); });
