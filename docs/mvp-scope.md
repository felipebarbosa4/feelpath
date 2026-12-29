# Alexithymia — MVP scope (2026-12-28)

Owner decision: focus exclusively on the emotion wheel. The emotional check-in requires no typing, questionnaires, scores, journaling prompts, training, or personal plans. An optional physical-sensation wheel is allowed. Keep the interface simple.

## Active MVP
- Open directly on the three-layer emotion wheel; progressive camera focus; plain-language tap options and keyboard fallback.
- Optional two-layer body-sensation wheel; separate record or attach to an emotional record. Do not infer emotions from bodily sensations.
- Stop at any chosen layer, or choose uncertainty; confirm and save with one tap.
- Minimal local chronological history and deletion. Existing records preserved; older notes are read-only and collapsed.
- No text input or mandatory rating. No diagnosis or clinical outcome claim.

## Deferred
Training, assessment, adaptive plans, detailed progress dashboard, cloud sync, account UI and SMTP (#13) are outside the current MVP. Previous source and records are preserved, and account preview remains an isolated development route. Earlier sprint scope documents are historical; this document supersedes them for the MVP.

## Test result
Mobile viewport Playwright (Edge): no input/textarea/select fields, SVG click and viewBox zoom, three-layer emotion selection, body-only and combined records, uncertainty, persistence after reload, legacy record access; all passed. Real iPhone manual testing and clinician review remain pending. Taxonomies are original experimental classifications, not validated instruments.
