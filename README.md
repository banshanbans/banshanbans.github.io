# banshanbans.github.io

Bilingual personal portfolio for Jin Dian, built as an operational field index across four selected systems:

- SocialDog - campus café operations software
- 13110 - same-checkpoint multi-agent policy simulation
- AnjuGuard - multimodal elder-friendly home-safety assessment
- DeepLoc Benchmark - plant-protein localization model evaluation

## Routes

- English: `/`
- Chinese: `/zh/`
- Project records: `/work/{slug}/` and `/zh/work/{slug}/`

## Development

```bash
npm install
npm run dev
```

Build and verify the public artifact:

```bash
npm run build
npm run check:public
npm run test:sites
```

`dist/client` is deployed by GitHub Actions. The Product Design runtime files are kept intact, so the same verified build remains compatible with Sites if a separate deployment is requested later.

## Content contract

`src/data/portfolio-content.json` is generated from canonical structured content. The release check rejects local paths, non-public repository URLs, and sensitive operating data.

Project screenshots come from public repositories or supplied research materials. The SocialDog shift-note image is explicitly conceptual and contains no real operating data.
