# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

## Selected visual direction

- The user selected displayed ideation option 2 on 2026-08-26.
- Source visual: `design/reference-option-2.png`.
- Preserve the operational field-notes direction: cool-white paper, condensed typography, thin rules, one diagonal cobalt trace, safety-orange registration marks, and four domain panels.
- Keep English and Chinese as first-class routes. Avoid gradients, glow, glassmorphism, rounded SaaS cards, custom cursors, and scroll hijacking.
- Use public project assets or explicitly conceptual, non-sensitive imagery. Never publish private SocialDog screenshots or operating data by default.
- Optimize the public site for a recruiter or interviewer to understand Jin Dian within roughly 30 seconds: identity, thesis, real-world product story, selected work, recognition, and a next action should appear before exhaustive technical detail.
- Do not turn the site into a conventional skills dashboard. Avoid proficiency percentages, technology-logo walls, contribution widgets, and other signals that compete with the product-and-systems narrative.
- Public SocialDog visuals may use privacy-safe release-build surfaces only when explicitly authorized; never expose customer, staff, order, payment, inventory, revenue, phone, or other operating data.
- Resume and email calls to action must be sourced from confirmed public Career Source links. Do not render placeholders or infer a recruiting address from Git metadata.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.
