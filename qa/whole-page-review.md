# Whole-Page Review (Finish + Whole-Page Review)

Good local sections can compose into a monotonous page, so before final approval the authored experience is reviewed at three scales — `COMPONENT` → `SECTION` → `WHOLE PAGE` — and recorded separately in the canonical whole-page review (`schemas/whole-page-review.schema.json`, gate `scripts/validate-whole-page-review.mjs`). Each scale records `PASS | REFINE | BLOCKED` with a grounded note and evidence; no scale may be skipped, merged, or silently dropped, and the `WHOLE_PAGE` scale — the whole page itself, not the sum of its sections — is never treated as optional.

The whole-page scale answers the eight page-level questions of the finish contract, each with an assessment (`MET | CONCERN | UNMET`), a grounded note, and evidence:

- `authored-visual-identity` — is there authored visual identity?
- `focal-sequence` — does the page have a clear focal sequence?
- `intentional-rhythm-variation` — does the rhythm vary intentionally?
- `imagery-sufficiency` — are imagery/visual assets sufficient for the chosen world?
- `systematic-repetition` — does repetition feel systematic rather than accidental?
- `signature-mechanism` — is there a signature mechanism or memorable moment?
- `world-consistency` — does the page still look like the same world from top to bottom?
- `composed-genericity` — does the page become generic when sections are viewed together? (recorded as an inversion: `MET` means the composition survives being seen as a whole)

The `finishDisposition` (`FINAL_ELIGIBLE | REFINE | BLOCKED`) must follow from the record: any `BLOCKED` scale or `UNMET` check forces `BLOCKED`, any `REFINE` scale or `CONCERN` check forces `REFINE`, and only an all-PASS/all-MET record may claim `FINAL_ELIGIBLE`. The critical invariant is fail closed: a page may not be `FINAL_ELIGIBLE` solely because every section individually passed — the finish claim itself requires the whole-page scale to have been reviewed, and it additionally requires rendered whole-page evidence bound through the canonical render-attestation machinery. A desk-checked page review is never proof of visual quality on its own; rendering stays host-bound.

## Consumption path

The whole-page review feeds final approval through the package boundary: `qa/final-design-package.md` requires, before `APPROVED` or `HANDOFF_READY`, a page-scale subject to carry a whole-page review whose `finishDisposition` is `FINAL_ELIGIBLE` — the package's design QA record (consumed by the CP19 package-integrity gate through its `requiredQa` policy) may only claim page-level design acceptance on top of it. The whole-page review does not replace or overwrite the per-dimension craft floor (`schemas/craft-review.schema.json`, guidance `qa/craft-floor.md`), the Bolder Pass / anti-slop record, the North-Star composition record, the asset plan, the anti-pattern registry, or the CP19 package-integrity gate itself; a page is finish-eligible only when the subject-level floor and the page-level review both agree.

## Relationship to Site Review

Whole-Page Review evaluates the composition and finish of one authored page. It does not prove cross-route consistency, responsive behavior across multiple viewports, or completion of user journeys. When those questions are in scope for an existing site or rendered preview, use the separate optional Site Review contract (`research/site-review.md`, `schemas/site-review.schema.json`). Neither record substitutes for the other.

## Boundaries

- This is a review record, not a style guide: it imposes no hardcoded aesthetic bans and no universal numeric score (No score worship).
- Findings are grounded judgments with evidence; an unevidenced pass is not a pass, and placeholder or filler notes are blocked.
- No implementation leakage: the record states what was observed at each scale and what must change — never how to produce it in a specific tool.
