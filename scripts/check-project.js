const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const parse5 = require("parse5");

const root = path.resolve(__dirname, "..");
const excludedDirectories = new Set([".git", ".wrangler", "backup", "dist", "node_modules", "partials"]);
const buildAssetSources = new Map([
  ["/assets/lucide.min.js", "node_modules/lucide/dist/umd/lucide.min.js"]
]);
const errors = [];

function listFiles(directory) {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!excludedDirectories.has(entry.name)) {
        files.push(...listFiles(path.join(directory, entry.name)));
      }
    } else {
      files.push(path.join(directory, entry.name));
    }
  }
  return files;
}

function getAttribute(node, name) {
  return node.attrs.find((attribute) => attribute.name === name)?.value || "";
}

function getText(node) {
  if (node.nodeName === "#text") return node.value;
  return (node.childNodes || []).map(getText).join("");
}

function walk(node, visit) {
  visit(node);
  for (const child of node.childNodes || []) walk(child, visit);
  if (node.content) walk(node.content, visit);
}

function checkFormFieldLabels(html, relative) {
  const document = parse5.parse(html, { sourceCodeLocationInfo: true });
  const ids = new Map();
  const labels = [];
  const fields = [];

  walk(document, (node) => {
    if (!node.tagName) return;
    if (getAttribute(node, "id")) ids.set(getAttribute(node, "id"), node);
    if (node.tagName === "label") labels.push(node);
    if (["input", "select", "textarea"].includes(node.tagName)) {
      const type = getAttribute(node, "type").toLowerCase();
      if (node.tagName !== "input" || !["hidden", "button", "submit", "reset", "image"].includes(type)) {
        fields.push(node);
      }
    }
  });

  for (const field of fields) {
    const id = getAttribute(field, "id");
    const labelledBy = getAttribute(field, "aria-labelledby").trim().split(/\s+/).filter(Boolean);
    const namedByAria = Boolean(getAttribute(field, "aria-label").trim()) ||
      (labelledBy.length > 0 && labelledBy.every((labelId) => ids.has(labelId) && getText(ids.get(labelId)).trim()));
    const associatedLabels = labels.filter((label) =>
      (id && getAttribute(label, "for") === id) ||
      (() => {
        for (let parent = field.parentNode; parent; parent = parent.parentNode) {
          if (parent === label) return true;
        }
        return false;
      })()
    );
    const namedByLabel = associatedLabels.some((label) => getText(label).trim());
    const namedByTitle = Boolean(getAttribute(field, "title").trim());

    if (!namedByAria && !namedByLabel && !namedByTitle) {
      const location = field.sourceCodeLocation;
      errors.push(`${relative}:${location?.startLine || 1}: ${id ? `#${id}` : `<${field.tagName}>`} lacks an accessible label`);
    }
  }
}

function checkHtml(file) {
  const html = fs.readFileSync(file, "utf8");
  const relative = path.relative(root, file);
  const required = [
    ["document language", /<html\b[^>]*\blang=["'][^"']+["']/i],
    ["page title", /<title>\s*[^<]+\s*<\/title>/i],
    ["meta description", /<meta\b[^>]*\bname=["']description["'][^>]*\bcontent=["'][^"']+["']/i],
    ["canonical URL", /<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']https:\/\/watne\.app\/[^"']*["']/i],
    ["manifest link", /<link\b[^>]*\brel=["']manifest["'][^>]*\bhref=["']\/manifest\.json["']/i]
  ];

  // 404-siden vises på vilkårlige adresser og skal derfor ikke ha canonical
  const isNotFoundPage = relative === "404.html";
  for (const [label, pattern] of required) {
    if (isNotFoundPage && label === "canonical URL") continue;
    if (!pattern.test(html)) errors.push(`${relative}: missing or invalid ${label}`);
  }

  checkFormFieldLabels(html, relative);

  const canonicalCount = [...html.matchAll(/<link\b[^>]*\brel=["']canonical["']/gi)].length;
  if (!isNotFoundPage && canonicalCount !== 1) errors.push(`${relative}: expected one canonical link, found ${canonicalCount}`);

  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    const attributes = match[1];
    const source = match[2].trim();
    if (/\bsrc\s*=/.test(attributes) || !source) continue;

    if (/\btype=["']application\/ld\+json["']/i.test(attributes)) {
      try {
        JSON.parse(source);
      } catch (error) {
        errors.push(`${relative}: invalid JSON-LD (${error.message})`);
      }
    } else {
      try {
        new vm.Script(source, { filename: relative });
      } catch (error) {
        errors.push(`${relative}: invalid inline JavaScript (${error.message})`);
      }
    }
  }

  const references = /<(?:script|img|link)\b[^>]*?\b(?:src|href)=["']([^"']+)["'][^>]*>/gi;
  for (const match of html.matchAll(references)) {
    const reference = match[1];
    if (/^(?:[a-z][a-z\d+.-]*:|#|\/\/)/i.test(reference)) continue;

    const url = new URL(reference, `https://watne.app/${relative.replace(/\\/g, "/")}`);
    const target = path.join(root, decodeURIComponent(url.pathname).replace(/^[/\\]+/, ""));
    const candidates = [target, path.join(target, "index.html")];
    const buildSource = buildAssetSources.get(url.pathname);
    const sourceExists = buildSource && fs.existsSync(path.join(root, buildSource));
    if (!sourceExists && !candidates.some((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile())) {
      errors.push(`${relative}: missing local asset ${reference}`);
    }
  }
}

const files = listFiles(root);
const htmlFiles = files.filter((file) => file.endsWith(".html"));
const jsFiles = files.filter((file) => file.endsWith(".js"));

for (const file of htmlFiles) checkHtml(file);

for (const file of jsFiles) {
  const source = fs.readFileSync(file, "utf8");
  const relative = path.relative(root, file);
  try {
    new vm.Script(source, { filename: relative });
  } catch (error) {
    errors.push(`${relative}: invalid JavaScript (${error.message})`);
  }

  if (relative === path.join("js", "production-addons.js")) {
    const markup = source.match(/const productionCalculatorMarkup = `([\s\S]*?)`;/);
    if (!markup) {
      errors.push(`${relative}: production calculator markup could not be checked`);
    } else {
      checkFormFieldLabels(markup[1], `${relative} production calculator markup`);
    }
  }
}

const manifestPath = path.join(root, "manifest.json");
try {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  if (!manifest.name || !manifest.start_url || !Array.isArray(manifest.icons) || manifest.icons.length === 0) {
    errors.push("manifest.json: missing required PWA fields");
  }
  for (const icon of manifest.icons || []) {
    const iconPath = path.join(root, icon.src.replace(/^[/\\]+/, ""));
    if (!fs.existsSync(iconPath)) errors.push(`manifest.json: missing icon ${icon.src}`);
  }
} catch (error) {
  errors.push(`manifest.json: ${error.message}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Project checks passed (${htmlFiles.length} HTML files, ${jsFiles.length} JavaScript files).`);
}
