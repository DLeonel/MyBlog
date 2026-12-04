import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const frontendDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDirectory = resolve(frontendDirectory, "src");
const dataDirectory = resolve(frontendDirectory, "data");
const outputDirectory = resolve(frontendDirectory, "dist");
const browserFiles = {
  "@swup/body-class-plugin": ["dist/index.modern.js", "LICENSE"],
  "@swup/fragment-plugin": ["dist/index.modern.js", "LICENSE"],
  "@swup/head-plugin": ["dist/index.modern.js", "LICENSE"],
  "@swup/parallel-plugin": ["dist/index.modern.js", "LICENSE"],
  "@swup/plugin": ["dist/index.modern.js", "LICENSE"],
  "bootstrap-icons": [
    "font/bootstrap-icons.min.css",
    "font/fonts/bootstrap-icons.woff",
    "font/fonts/bootstrap-icons.woff2",
    "LICENSE"
  ],
  "delegate-it": ["index.js", "delegate.js", "one-event.js", "license"],
  "gsap": ["index.js", "gsap-core.js", "CSSPlugin.js", "ScrollTrigger.js", "Observer.js", "README.md"],
  "path-to-regexp": ["dist.es2015/index.js", "LICENSE"],
  "qrcode-generator": ["dist/qrcode.mjs"],
  "swup": ["dist/Swup.modern.js", "LICENSE"]
};
const browserImports = {
  swup: "swup/dist/Swup.modern.js",
  "delegate-it": "delegate-it/index.js",
  "path-to-regexp": "path-to-regexp/dist.es2015/index.js",
  "@swup/plugin": "@swup/plugin/dist/index.modern.js",
  "@swup/body-class-plugin": "@swup/body-class-plugin/dist/index.modern.js",
  "@swup/fragment-plugin": "@swup/fragment-plugin/dist/index.modern.js",
  "@swup/head-plugin": "@swup/head-plugin/dist/index.modern.js",
  "@swup/parallel-plugin": "@swup/parallel-plugin/dist/index.modern.js",
  "qrcode-generator": "qrcode-generator/dist/qrcode.mjs",
  gsap: "gsap/index.js",
  "gsap/ScrollTrigger": "gsap/ScrollTrigger.js"
};
const contentToken = /\{\{data:([a-z0-9-]+)\}\}/g;
const nodeModulesReference = /(?:\.\.\/)+node_modules\//g;
const importMapScript = /(<script\b[^>]*type=["']importmap["'][^>]*>)([\s\S]*?)(<\/script\s*>)/i;
const escapeCharacters = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};

function findHtmlFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = resolve(directory, entry.name);
    if (entry.isDirectory()) return findHtmlFiles(entryPath);
    return entry.isFile() && entry.name.endsWith(".html") ? [entryPath] : [];
  });
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => escapeCharacters[character]);
}

function addBrowserImportMap(html, relativePath) {
  if (relativePath.split(sep)[0] !== "pages") return html;

  const match = html.match(importMapScript);
  if (!match) {
    throw new Error(`Missing import map in ${relativePath}`);
  }

  const importMap = JSON.parse(match[2]);
  if (!importMap.imports || typeof importMap.imports !== "object" || Array.isArray(importMap.imports)) {
    throw new Error(`Invalid import map in ${relativePath}`);
  }

  const nodeModulesPath = `${relative(dirname(relativePath), "node_modules").split(sep).join("/")}/`;
  for (const [specifier, packagePath] of Object.entries(browserImports)) {
    if (!Object.hasOwn(importMap.imports, specifier)) {
      importMap.imports[specifier] = `${nodeModulesPath}${packagePath}`;
    }
  }

  const replacement = `${match[1]}\n${JSON.stringify(importMap, null, 2)}\n  ${match[3]}`;
  return html.replace(importMapScript, replacement);
}

async function renderPage(sourceFile) {
  const relativePath = relative(sourceDirectory, sourceFile);
  const dataFile = resolve(dataDirectory, relativePath.replace(/\.html$/i, ".js"));
  if (!existsSync(dataFile)) {
    throw new Error(`Missing page data module for ${relativePath}: ${relative(dataDirectory, dataFile)}`);
  }

  const { default: content } = await import(pathToFileURL(dataFile).href);
  if (!content || typeof content !== "object" || Array.isArray(content)) {
    throw new Error(`Page data module must export a default object: ${relative(dataDirectory, dataFile)}`);
  }

  const source = readFileSync(sourceFile, "utf8");
  const keysUsed = new Set();
  const rendered = source.replace(contentToken, (token, key) => {
    if (!Object.hasOwn(content, key)) {
      throw new Error(`Missing data key "${key}" in ${relative(dataDirectory, dataFile)}`);
    }
    if (typeof content[key] !== "string") {
      throw new Error(`Data key "${key}" must be a string in ${relative(dataDirectory, dataFile)}`);
    }
    keysUsed.add(key);
    return escapeHtml(content[key]);
  });

  const unusedKeys = Object.keys(content).filter((key) => !keysUsed.has(key));
  if (unusedKeys.length > 0) {
    throw new Error(`Unused data keys in ${relative(dataDirectory, dataFile)}: ${unusedKeys.join(", ")}`);
  }
  if (rendered.includes("{{data:")) {
    throw new Error(`Unresolved content token in ${relativePath}`);
  }

  const nodeModulesPath = `${relative(dirname(relativePath), "node_modules").split(sep).join("/")}/`;
  return {
    relativePath,
    rendered: addBrowserImportMap(rendered.replace(nodeModulesReference, nodeModulesPath), relativePath)
  };
}

const sourceFiles = findHtmlFiles(sourceDirectory);
if (sourceFiles.length === 0) {
  throw new Error(`No HTML pages found in ${sourceDirectory}`);
}

const renderedPages = await Promise.all(sourceFiles.map(renderPage));
const thirdPartyNotices = [];
for (const [packageName, files] of Object.entries(browserFiles)) {
  const sourcePackage = resolve(frontendDirectory, "node_modules", packageName);
  if (!existsSync(resolve(sourcePackage, "package.json"))) {
    throw new Error(`Missing browser dependency "${packageName}". Run npm install in frontend first.`);
  }
  const { version, license } = JSON.parse(readFileSync(resolve(sourcePackage, "package.json"), "utf8"));
  thirdPartyNotices.push(`${packageName}@${version} - ${license}`);
  for (const file of files) {
    if (!existsSync(resolve(sourcePackage, file))) {
      throw new Error(`Missing browser dependency file "${packageName}/${file}".`);
    }
  }
}

rmSync(outputDirectory, { recursive: true, force: true });
cpSync(sourceDirectory, outputDirectory, { recursive: true });
for (const [packageName, files] of Object.entries(browserFiles)) {
  for (const file of files) {
    const sourceFile = resolve(frontendDirectory, "node_modules", packageName, file);
    const outputFile = resolve(outputDirectory, "node_modules", packageName, file);
    mkdirSync(dirname(outputFile), { recursive: true });
    cpSync(sourceFile, outputFile);
  }
}

for (const { relativePath, rendered } of renderedPages) {
  const outputFile = resolve(outputDirectory, relativePath);
  mkdirSync(dirname(outputFile), { recursive: true });
  writeFileSync(outputFile, rendered, "utf8");
}

writeFileSync(
  resolve(outputDirectory, "THIRD_PARTY_NOTICES.txt"),
  `${thirdPartyNotices.join("\n")}\n`,
  "utf8"
);

console.log(
  `Built ${renderedPages.length} static HTML files with ${Object.keys(browserFiles).length} browser dependencies in ${relative(outputDirectory, frontendDirectory)}.`
);
