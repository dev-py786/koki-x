import { readdirSync, existsSync } from "node:fs";
import { resolve, relative } from "node:path";

const root = process.cwd();
const sourceRoots = ["src"];
const extraFiles = ["index.html"];
const assetPattern = /["'`](\/(?:sprites|assets)\/[A-Za-z0-9_./-]+\.(?:webp|png|jpe?g|svg|avif))["'`]/g;

function walk(directory) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolute = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...walk(absolute));
    else if (/\.(?:ts|tsx|js|jsx|css|html)$/.test(entry.name)) files.push(absolute);
  }
  return files;
}

const files = [
  ...sourceRoots.flatMap((directory) => walk(resolve(root, directory))),
  ...extraFiles.map((file) => resolve(root, file)),
];
const references = new Map();

for (const file of files) {
  const source = await import("node:fs/promises").then(({ readFile }) => readFile(file, "utf8"));
  for (const match of source.matchAll(assetPattern)) {
    const assetPath = match[1];
    const locations = references.get(assetPath) ?? new Set();
    locations.add(relative(root, file));
    references.set(assetPath, locations);
  }
}

const missing = [...references.entries()].filter(([assetPath]) =>
  !existsSync(resolve(root, "public", assetPath.slice(1))),
);

if (missing.length > 0) {
  console.error(`Missing ${missing.length} referenced public asset(s):`);
  for (const [assetPath, locations] of missing) {
    console.error(`- ${assetPath} (referenced by ${[...locations].join(", ")})`);
  }
  process.exitCode = 1;
} else {
  console.log(`Asset check passed: ${references.size} unique public asset paths referenced across ${files.length} source files.`);
}
