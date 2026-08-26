#!/usr/bin/env node
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const client = path.join(root, "dist", "client");
const index = path.join(client, "index.html");

if (!existsSync(index)) {
  throw new Error(`Missing client entry: ${index}`);
}

const projectSlugs = ["socialdog", "13110", "anjuguard", "deeploc"];
const routes = [
  "zh",
  ...projectSlugs.map((slug) => path.join("work", slug)),
  ...projectSlugs.map((slug) => path.join("zh", "work", slug)),
];

for (const route of routes) {
  const directory = path.join(client, route);
  mkdirSync(directory, { recursive: true });
  copyFileSync(index, path.join(directory, "index.html"));
}

copyFileSync(index, path.join(client, "404.html"));
writeFileSync(path.join(client, ".nojekyll"), "", "utf8");
console.log(`Prepared ${routes.length} direct GitHub Pages routes plus 404 fallback`);
