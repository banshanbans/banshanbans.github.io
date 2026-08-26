#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentPath = path.join(root, "src", "data", "portfolio-content.json");
const content = JSON.parse(readFileSync(contentPath, "utf8"));

const failures = [];
if (content.projects.length !== 4) failures.push("portfolio must contain exactly four selected projects");
if (content.alsoBuilt.length !== 4) failures.push("portfolio must contain exactly four also-built projects");

const publicRepositories = content.projects.filter((project) => project.repository).map((project) => project.name);
if (publicRepositories.join(",") !== "13110,AnjuGuard") {
  failures.push(`unexpected public repository set: ${publicRepositories.join(",")}`);
}

const recognitions = content.projects.filter((project) => project.recognition).map((project) => project.name);
if (recognitions.join(",") !== "AnjuGuard") {
  failures.push(`unexpected recognition set: ${recognitions.join(",")}`);
}

const privateMarkers = [
  "/Users/",
  "/private/tmp/",
  "UOfferPilotPrivate",
  "https://github.com/banshanbans/SocialDog",
  "https://github.com/banshanbans/UOfferPilot",
];

const narrativeMarkers = ["Career Source of Truth", "evidence-backed", "Boundary"];

function filesUnder(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory).flatMap((name) => {
    const target = path.join(directory, name);
    return statSync(target).isDirectory() ? filesUnder(target) : [target];
  });
}

const textFiles = [
  ...filesUnder(path.join(root, "src")),
  ...filesUnder(path.join(root, "dist", "client")),
].filter((file) => /\.(?:html|js|css|json|txt|xml)$/.test(file));

for (const file of textFiles) {
  const text = readFileSync(file, "utf8");
  for (const marker of privateMarkers) {
    if (text.includes(marker)) failures.push(`${path.relative(root, file)} contains forbidden marker: ${marker}`);
  }
  if (/(["'])ev-[a-z0-9-]+\1/.test(text)) {
    failures.push(`${path.relative(root, file)} exposes an internal evidence id`);
  }
}

for (const file of [contentPath, path.join(root, "src", "App.jsx")]) {
  const text = readFileSync(file, "utf8");
  for (const marker of narrativeMarkers) {
    if (text.includes(marker)) failures.push(`${path.relative(root, file)} contains dossier marker: ${marker}`);
  }
}

const requiredRoutes = [
  "index.html",
  "zh/index.html",
  "work/socialdog/index.html",
  "work/13110/index.html",
  "work/anjuguard/index.html",
  "work/deeploc/index.html",
  "zh/work/socialdog/index.html",
  "zh/work/13110/index.html",
  "zh/work/anjuguard/index.html",
  "zh/work/deeploc/index.html",
  "404.html",
  ".nojekyll",
];

for (const route of requiredRoutes) {
  if (!existsSync(path.join(root, "dist", "client", route))) {
    failures.push(`missing GitHub Pages artifact: ${route}`);
  }
}

if (failures.length) {
  for (const failure of failures) console.error(`ERROR: ${failure}`);
  process.exit(1);
}

console.log(
  `Public build verified: projects=${content.projects.length}, alsoBuilt=${content.alsoBuilt.length}, routes=${requiredRoutes.length}`,
);
