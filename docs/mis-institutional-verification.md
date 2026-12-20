# MIS institutional sections verification

Refinement on the existing `codex/mis-institutional-operations` branch.

## Scope and design

- Refactored the existing component, scoped stylesheet and typed content file.
- Security cards are 200px tall on desktop/tablet and 88px horizontal rows on mobile.
- Descriptions and all 62 capabilities moved into accessible detail panels.
- Ecosystem content is balanced into three groups of three, on a warm full-width band.
- Operations uses a 5/7 grid for metrics and the targets table; mobile priorities become cards.
- Section padding is 65% of the existing section-space token, a 35% reduction.
- All existing capabilities, descriptions, headings, notes and closing CTA copy are preserved.
  The shorter operations intro, ecosystem expansions and UI labels follow the refinement brief.
- The exact wording and four hosting qualifications are in `mis-institutional-copy-review.md`.
  Product capabilities and service arrangements still require owner review before release.

## Native dialog fallback

A Popover implementation was tested first. Opening Next from inside an auto popover
kept both panels open. Keyboard focus could also leave the non-modal panel. The
permitted native `<dialog>` fallback supplies modal focus, background inertness and
Esc behavior. A small delegated controller switches dialogs, handles backdrop clicks,
focuses the close control and restores the original invoking button. It is mounted
through the existing React lifecycle so client-side navigation works too.

The measured increase in the existing JavaScript bundles is **857 bytes** raw,
267 bytes gzip. Initial JavaScript requests remain eight. This is the explicitly
permitted fallback exception to the zero-JavaScript target. No dependencies or new
stylesheet/image/font requests were added. SVG symbols reuse individually imported
Lucide icons in the same document. Scoped CSS is compacted and embedded at export.

With JavaScript disabled, noscript CSS exposes all panel content inline. Browsers
without native dialog styling also retain readable inline content. Opening motion
uses @starting-style; reduced motion removes transitions and translations.

## Measured height

Excludes open detail panels; measured on the production static export.

| Width | Before | After |
| --- | ---: | ---: |
| 320px | 6,108.00px | 3,722.23px |
| 768px | 3,702.78px | 2,542.19px |
| 1024px | 3,547.55px | 2,415.02px |
| 1280px | 3,232.41px | 1,912.92px |

At 1280px this is a 40.82% reduction, below the 2,400px target.

## Checks

- `npm run build`, `npm run typecheck`, `npm run check:seo` and `git diff --check` passed.
- `npm run lint` could not run: this project has no lint script or configured linter.
  No lint dependency was introduced. There is no configured frontend unit-test command.
- Browser verification passed at 320, 768, 1024 and 1280px with zero horizontal page overflow.
- Tab, Shift+Tab, Enter, Space and Esc tested; focus does not reach background controls.
  Native browser chrome can participate in Tab traversal, as with standard modal dialogs.
- Initial focus, original-trigger focus restoration, Next switching, stretched-card
  pointer activation and light dismissal passed. Only one detail dialog stays open.
- Chromium accessibility tree exposes each tested modal with its correct name and modal state.
- No-JavaScript inline content and internal client-side navigation passed.
- Reduced-motion styles have zero transition duration. Minimum measured visible text
  contrast is 6.98:1. All 62 capabilities and four hosting labels remain in HTML.
- The existing hero, demo heading, live demo, Key outcomes, audience and rollout
  markup, widths and heading typography match the baseline at all four widths.
- Zero observed layout shifts originate from the new sections. Console errors: zero.

## Lighthouse

Cached Lighthouse 13.9.1, default mobile profile, same local static server, sequential
before-and-after audits. The preview server serves uncompressed files without cache
headers; production measurements have not been performed.

| Metric | Before | After |
| --- | ---: | ---: |
| Performance | 98 | 97 |
| Accessibility | 100 | 100 |
| Largest contentful paint (ms) | 1,658 | 1,958 |
| Total blocking time (ms) | 92 | 107 |
| Whole-page CLS | 0.000625 | 0.000625 |

**The strict no-performance-drop target is not met in this local audit.**
Accessibility remains 100. The first pair measured 99/97, prompting stylesheet
compaction and SVG reuse. The final pair is 98/97. The richer static HTML remains
larger; no production performance guarantee is inferred from these local timings.
The existing whole-page CLS remains approximately 0.000625; the added sections
themselves contributed zero observed shifts.

## Artifacts and files

Screenshots: before/after at 320, 768 and 1280px, plus open-panel captures at each
width. `verification.json`, Lighthouse JSON and comparison reports are stored in
the task visualization directory under `mis-refinement`. Section screenshots are
cropped to the added chapter; the visible blue outline demonstrates keyboard focus.

Changed in this refinement:

- `src/components/mis-institutional.tsx`
- `src/components/mis-institutional.css`
- `src/data/mis-institutional.ts`
- `src/components/mis-capability-controller.tsx` (new)
- `docs/mis-institutional-copy-review.md`
- `docs/mis-institutional-verification.md`

The earlier insertion-slot changes in the MIS page, DetailPage and ProductContext
remain in the branch and were not edited during this refinement.

Manual NVDA/VoiceOver and real-device Safari testing were not available. Chromium
keyboard/accessibility-tree checks and automated Lighthouse checks are the evidence
reported here.
