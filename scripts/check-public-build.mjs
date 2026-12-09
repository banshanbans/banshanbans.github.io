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

const selectedOrder = content.projects.map((project) => project.name).join(",");
if (selectedOrder !== "SocialDog,AnjuGuard,13110,ClassEcho") {
  failures.push(`unexpected selected project order: ${selectedOrder}`);
}

const publicRepositories = content.projects
  .filter((project) => project.repository)
  .map((project) => project.name)
  .sort();
if (publicRepositories.join(",") !== "13110,AnjuGuard") {
  failures.push(`unexpected public repository set: ${publicRepositories.join(",")}`);
}

const recognitions = content.projects.filter((project) => project.recognition).map((project) => project.name);
if (recognitions.join(",") !== "AnjuGuard,13110") {
  failures.push(`unexpected recognition set: ${recognitions.join(",")}`);
}

const shortRecognitions = content.projects
  .filter((project) => project.recognitionShort)
  .map((project) => project.name);
if (shortRecognitions.join(",") !== "AnjuGuard,13110") {
  failures.push(`unexpected homepage recognition set: ${shortRecognitions.join(",")}`);
}

for (const project of content.projects) {
  if (!project.caseStudy || !["problem", "built", "why"].every((field) => project.caseStudy[field]?.en && project.caseStudy[field]?.zh)) {
    failures.push(`${project.name} is missing a bilingual case study`);
  }
}

for (const project of content.alsoBuilt) {
  if (!project.description?.en || !project.description?.zh) {
    failures.push(`${project.name} is missing a bilingual also-built description`);
  }
}

const socialdog = content.projects.find((project) => project.id === "socialdog");
if (!socialdog || socialdog.images.length !== 4 || socialdog.images.some((image) => typeof image !== "object")) {
  failures.push("SocialDog must expose four structured, privacy-safe product surfaces");
}

const classecho = content.projects.find((project) => project.id === "classecho");
if (!classecho || classecho.images.length !== 2 || classecho.images.some((image) => typeof image !== "object")) {
  failures.push("ClassEcho must expose two structured, conceptual architectural surfaces");
}

const privateMarkers = [
  "/Users/",
  "/private/tmp/",
  "UOfferPilotPrivate",
  "https://github.com/banshanbans/SocialDog",
  "https://github.com/banshanbans/ClassEcho-iOS",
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
  "work/classecho/index.html",
  "zh/work/socialdog/index.html",
  "zh/work/13110/index.html",
  "zh/work/anjuguard/index.html",
  "zh/work/classecho/index.html",
  "404.html",
  ".nojekyll",
];

for (const route of requiredRoutes) {
  if (!existsSync(path.join(root, "dist", "client", route))) {
    failures.push(`missing GitHub Pages artifact: ${route}`);
  }
}

const htmlRoutes = requiredRoutes.filter((route) => route.endsWith(".html") && route !== "404.html");
for (const route of htmlRoutes) {
  const file = path.join(root, "dist", "client", route);
  if (!existsSync(file)) continue;
  const html = readFileSync(file, "utf8");
  const routePath = route === "index.html" ? "" : route.replace(/index\.html$/, "");
  const canonical = `https://banshanbans.github.io/${routePath}`;
  if (!html.includes(`<link rel="canonical" href="${canonical}"`)) {
    failures.push(`${route} has an incorrect canonical URL`);
  }
  if (!html.includes('property="og:image" content="https://banshanbans.github.io/assets/og/portfolio-preview.jpg"')) {
    failures.push(`${route} is missing the social preview image`);
  }
  if (!html.includes('name="twitter:card" content="summary_large_image"')) {
    failures.push(`${route} is missing large Twitter card metadata`);
  }
}

const optimizedAssets = filesUnder(path.join(root, "public", "assets", "projects"))
  .filter((file) => path.basename(file).startsWith("socialdog-") && /\.(?:avif|webp)$/.test(file));
if (optimizedAssets.length !== 12) failures.push(`expected 12 optimized SocialDog assets, found ${optimizedAssets.length}`);
for (const asset of optimizedAssets) {
  if (statSync(asset).size > 300_000) failures.push(`${path.basename(asset)} exceeds 300 KB`);
}

const classEchoAssets = filesUnder(path.join(root, "public", "assets", "projects"))
  .filter((file) => path.basename(file).startsWith("classecho-") && /\.(?:avif|webp)$/.test(file));
if (classEchoAssets.length !== 8) failures.push(`expected 8 optimized ClassEcho assets, found ${classEchoAssets.length}`);
for (const asset of classEchoAssets) {
  if (statSync(asset).size > 300_000) failures.push(`${path.basename(asset)} exceeds 300 KB`);
}

if (existsSync(path.join(root, "public", "assets", "projects", "socialdog-shift-note.png"))) {
  failures.push("legacy 2 MB SocialDog image must not ship");
}

const socialPreview = path.join(root, "public", "assets", "og", "portfolio-preview.jpg");
if (!existsSync(socialPreview)) failures.push("missing social preview image");
else if (statSync(socialPreview).size > 500_000) failures.push("social preview image exceeds 500 KB");

if (failures.length) {
  for (const failure of failures) console.error(`ERROR: ${failure}`);
  process.exit(1);
}

console.log(
  `Public build verified: projects=${content.projects.length}, alsoBuilt=${content.alsoBuilt.length}, routes=${requiredRoutes.length}`,
);
