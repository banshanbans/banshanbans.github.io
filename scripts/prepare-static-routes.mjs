#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const client = path.join(root, "dist", "client");
const index = path.join(client, "index.html");
const content = JSON.parse(readFileSync(path.join(root, "src", "data", "portfolio-content.json"), "utf8"));
const siteOrigin = "https://banshanbans.github.io";

if (!existsSync(index)) {
  throw new Error(`Missing client entry: ${index}`);
}

const baseHtml = readFileSync(index, "utf8");
const projectSlugs = content.projects.map((project) => project.slug);
const routes = [
  "zh",
  ...projectSlugs.map((slug) => path.join("work", slug)),
  ...projectSlugs.map((slug) => path.join("zh", "work", slug)),
];

function text(value, language) {
  return value?.[language] ?? value?.en ?? value;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function replaceRequired(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`Missing metadata marker: ${label}`);
  return html.replace(pattern, replacement);
}

function metaFor(route) {
  const segments = route.split(path.sep).filter(Boolean);
  const language = segments[0] === "zh" ? "zh" : "en";
  const slug = segments.at(-2) === "work" ? segments.at(-1) : null;
  const project = slug ? content.projects.find((item) => item.slug === slug) : null;
  const bareRoute = language === "zh" ? segments.slice(1).join("/") : segments.join("/");
  const enPath = bareRoute ? `/${bareRoute}/` : "/";
  const zhPath = bareRoute ? `/zh/${bareRoute}/` : "/zh/";

  const home = language === "zh"
    ? {
        title: "金典 — AI 产品构建者与软件工程师",
        description: "金典是一名计算机科学本科生，构建让复杂决策变得可见、可用的 AI 产品与软件系统。",
      }
    : {
        title: "Jin Dian — AI Product Builder & Software Engineer",
        description: "Jin Dian is a Computer Science undergraduate building AI products and software systems that make complex decisions visible.",
      };

  return {
    language,
    title: project ? `${project.name} — Jin Dian` : home.title,
    description: project ? text(project.detailIntro, language) : home.description,
    canonical: `${siteOrigin}${language === "zh" ? zhPath : enPath}`,
    enUrl: `${siteOrigin}${enPath}`,
    zhUrl: `${siteOrigin}${zhPath}`,
    imageAlt: project
      ? `${project.name} — Jin Dian portfolio project`
      : "Jin Dian portfolio preview",
  };
}

function renderRoute(route) {
  const meta = metaFor(route);
  let html = baseHtml;
  html = replaceRequired(html, /<html lang="[^"]*">/, `<html lang="${meta.language === "zh" ? "zh-CN" : "en"}">`, "html lang");
  html = replaceRequired(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(meta.title)}</title>`, "title");
  html = replaceRequired(html, /(<meta name="description" content=")[^"]*(" \/>)/, `$1${escapeHtml(meta.description)}$2`, "description");
  html = replaceRequired(html, /(<link rel="canonical" href=")[^"]*(" \/>)/, `$1${meta.canonical}$2`, "canonical");
  html = replaceRequired(html, /(<link rel="alternate" hreflang="en" href=")[^"]*(" \/>)/, `$1${meta.enUrl}$2`, "alternate en");
  html = replaceRequired(html, /(<link rel="alternate" hreflang="zh-CN" href=")[^"]*(" \/>)/, `$1${meta.zhUrl}$2`, "alternate zh");
  html = replaceRequired(html, /(<meta property="og:title" content=")[^"]*(" \/>)/, `$1${escapeHtml(meta.title)}$2`, "og:title");
  html = replaceRequired(html, /(<meta property="og:description" content=")[^"]*(" \/>)/, `$1${escapeHtml(meta.description)}$2`, "og:description");
  html = replaceRequired(html, /(<meta property="og:url" content=")[^"]*(" \/>)/, `$1${meta.canonical}$2`, "og:url");
  html = replaceRequired(html, /(<meta property="og:image:alt" content=")[^"]*(" \/>)/, `$1${escapeHtml(meta.imageAlt)}$2`, "og:image:alt");
  html = replaceRequired(html, /(<meta name="twitter:title" content=")[^"]*(" \/>)/, `$1${escapeHtml(meta.title)}$2`, "twitter:title");
  html = replaceRequired(html, /(<meta name="twitter:description" content=")[^"]*(" \/>)/, `$1${escapeHtml(meta.description)}$2`, "twitter:description");
  return html;
}

writeFileSync(index, renderRoute(""), "utf8");
for (const route of routes) {
  const directory = path.join(client, route);
  mkdirSync(directory, { recursive: true });
  writeFileSync(path.join(directory, "index.html"), renderRoute(route), "utf8");
}

writeFileSync(path.join(client, "404.html"), renderRoute(""), "utf8");
writeFileSync(path.join(client, ".nojekyll"), "", "utf8");
console.log(`Prepared ${routes.length} direct GitHub Pages routes with localized metadata plus 404 fallback`);
