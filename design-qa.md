# Design QA

## Comparison target

- Source visual truth: `design/reference-option-2.png`
- Final implementation screenshot: `design/implementation-home-1536x1024-final.png`
- Full-view comparison: `design/comparison-home-final.png`
- Focused hero comparison: `design/comparison-hero-final.png`
- Focused work-index comparison: `design/comparison-work-final.png`
- Source pixels: 1536 x 1024
- Implementation pixels: 1536 x 1024
- CSS viewport: 1536 x 1024
- Device pixel ratio: 1
- Density normalization: none required; both artifacts are 1x and equal-sized
- State: English homepage, desktop, initial route after the entrance sequence has completed

## Evidence reviewed

The full-view comparison was used to judge overall hierarchy, first-screen density, the two-column hero, four-domain strip, diagonal trace, and the opening of Selected Work. The focused hero comparison made the name, thesis, bilingual hierarchy, navigation, current note, timing scale, and registration marks readable at equal scale. The focused work comparison was required because the real project imagery and first project headings are too small to judge reliably in the full-view composite.

Responsive evidence:

- Mobile homepage: `design/implementation-home-390x844.png`
- Chinese project route: `design/implementation-project-13110-zh-390x844.png`
- Mobile CSS viewport: 390 x 844 at device pixel ratio 1
- Mobile horizontal overflow: none (`clientWidth` and `scrollWidth` both 390)

Primary interactions tested in the in-app browser:

- English `/` to Chinese `/zh/` language switch
- Chinese `lang="zh-CN"` document state and localized Selected Work heading
- Chinese 13110 project navigation at `/zh/work/13110/`
- Public 13110 repository link resolution
- Console error check: zero errors

## Required fidelity surfaces

- Fonts and typography: Barlow Condensed reproduces the tall compressed display rhythm; IBM Plex Mono handles field labels and operational notes; Inter and Noto Sans SC provide readable bilingual body copy. The hierarchy, line height, wrapping, optical weight, and Chinese display weight are consistent with the reference at desktop and mobile widths.
- Spacing and layout rhythm: the 5/7 hero split, 60 px navigation, 440 px hero, fixed 300 px field strip, thin rules, and Selected Work opening align closely with the source. The responsive layout collapses without horizontal overflow.
- Colors and visual tokens: cool-white paper, near-black ink, cobalt trace, safety orange, coral, and muted green are mapped to CSS tokens. Contrast remains readable and no gradients, glow, or glass effects were introduced.
- Image quality and asset fidelity: the reference's four conceptual diagrams were replaced intentionally with source-backed assets: a deliberately fictional and non-sensitive SocialDog shift note, public 13110 screenshots, public AnjuGuard screenshots, and rendered DeepLoc report pages. All assets are real raster files; no diagrams were approximated with CSS, inline SVG, or placeholder boxes.
- Copy and content: English and Chinese project copy is generated from Career Source. Private SocialDog repository URLs, local paths, internal evidence IDs, unverified metrics, and fabricated deployment claims are absent.

## Comparison history

### Iteration 1 - blocked

- [P1] The four-domain strip expanded to the intrinsic image height, pushing Selected Work entirely below the first screen.
  - Fix: constrained the stage to 300 px and made the panel media crop within that measured slot.
- [P1] The language control rendered duplicated Chinese text instead of the intended `EN / 中文` pair.
  - Fix: rendered both locale labels explicitly and styled the active locale with cobalt.
- [P2] Selected Work began too low and its first project headings were not visible in the 1536 x 1024 state.
  - Fix: reduced the section's upper rhythm, moved its thesis into the measured header band, and kept the project cards visible without a below-fold reveal dependency.

### Iteration 2 - passed

- Post-fix evidence: `design/comparison-home-final.png`, `design/comparison-hero-final.png`, and `design/comparison-work-final.png`.
- No actionable P0, P1, or P2 differences remain.
- The use of truthful project imagery instead of the mock's invented diagrams is an intentional content-integrity constraint, not design drift.

## Findings

No actionable P0, P1, or P2 findings remain.

## Open questions

- None blocking. Future project-specific art direction can replace the current source-backed captures if new public assets become available.

## Implementation checklist

- [x] Equal-size source and implementation comparison
- [x] Focused hero and work-index comparisons
- [x] Desktop and mobile layouts
- [x] English and Chinese routes
- [x] Primary project navigation and repository links
- [x] Reduced-motion support and visible keyboard focus
- [x] Zero horizontal overflow at 390 px
- [x] Zero browser console errors

## Follow-up polish

- [P3] The free display font is slightly less narrow than the generated mock's fictional typeface; the current choice preserves the intended compressed character without adding a proprietary font dependency.
- [P3] Project-specific imagery makes the work strip more literal and visually denser than the mock's line drawings; this is intentional and improves factual integrity.

final result: passed
