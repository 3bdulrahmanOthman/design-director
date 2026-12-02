# Site Review

Site Review is a browser-evidence workflow for evaluating an existing website, deployed preview, or rendered implementation. It complements — and does not replace — Whole-Page Review, Craft Floor, UX review, or package integrity.

## Boundary

Design Director owns the review criteria, inspection plan, findings, and design recommendations. The host owns browser access, authentication, navigation permissions, and execution. Site Review does not authorize login, form submission, purchases, publishing, destructive actions, or other consequential interactions. Ask for approval before any such action.

Use the semantic capabilities already defined by the skill:
- `browser_recon` to navigate and inspect the site;
- `visual_inspection` to inspect rendered pages at declared viewports;
- `ux_qa` to evaluate task flows and usability;
- `research` only when a finding requires external evidence.

Do not introduce a mandatory Playwright dependency. Use an approved browser interface that the host actually exposes. Playwright may be a suitable implementation adapter, not the creative authority and not a guaranteed capability.

## When to run

Run when the user asks to audit/review an existing site, when a rendered site is available for a requested QA pass, or when a design package explicitly requires live-site validation. Do not run on every design task. A static screenshot review is valid as a limited review, but must be labelled `PROVIDED_SCREENSHOTS`; it is not a live browser test.

## Inspection plan

1. Confirm the target URL or rendered artifact and the permitted scope.
2. Infer critical pages from the user's request and product structure. Prefer a representative set: entry/landing, primary task, detail/content, and conversion/account page when relevant. Do not crawl the entire site by default.
3. Declare target viewports before inspection. For responsive review, include at least one desktop and one mobile viewport; add tablet only when layout behavior or audience warrants it.
4. Inspect each selected page at each required viewport. Capture a screenshot or equivalent host-observed visual evidence, URL, viewport dimensions, observation time, and the host inspection-session reference. Never invent a screenshot, viewport, or browser result.
5. Inspect critical journeys using safe, non-destructive actions. Record each step as observed, blocked, or not tested. Never treat a visible control as proof that its interaction works.
6. Review page hierarchy, navigation, content clarity, interaction feedback, accessibility signals, responsive behavior, visual consistency, performance symptoms visible to the user, and error/empty/loading states when in scope.
7. Record findings with severity, affected page/viewport/journey, evidence reference, impact, and actionable recommendation.
8. Revisit only findings whose correction materially changes the reviewed result. Do not repeatedly inspect an unchanged page/version.

## Evidence and claim integrity

- `LIVE_BROWSER` means the host actually opened and inspected the target in a browser. It requires page/viewport observations, evidence references, a screenshot SHA-256, and a host inspection-session reference.
- `PROVIDED_SCREENSHOTS` means only supplied screenshots/images were inspected. Do not claim navigation, responsive behavior, interaction, accessibility-tree, or runtime behavior was tested.
- `STATIC_SOURCE` means source files were reviewed without a rendered browser. Do not claim visual or interaction verification.
- Distinguish `OBSERVED`, `INFERRED`, and `NOT_TESTED` in notes.
- A screenshot proves only the captured visual state at its recorded URL and viewport. The review ledger records what the reviewer/host declared; it does not cryptographically prove reviewer identity, independence, or screenshot authenticity. Use the host's existing render/inspection attestation where available, and never present a plain hash as an authenticity attestation. It does not prove other routes, breakpoints, states, or interactions.
- A browser run is not an accessibility audit unless the relevant checks were actually performed and evidence is recorded.
- A `PASS` requires sufficient evidence for the declared scope. Missing evidence produces `PARTIAL` or `BLOCKED`, never a fabricated pass.

## Severity and disposition

- `CRITICAL`: blocks a core task, creates serious user harm/security exposure, or makes the experience unusable.
- `MAJOR`: materially harms a key journey, content comprehension, responsive usability, or trust.
- `MINOR`: localized friction or visual inconsistency with a viable workaround.
- `INFO`: observation or improvement opportunity without a demonstrated defect.

Disposition is `BLOCKED` when a critical finding or required inspection blocker prevents the declared goal; `REFINE` when material findings remain; `PARTIAL` when scope/evidence is incomplete; otherwise `PASS`. An observed journey failure is a `REFINE` finding; a journey that was blocked or not tested makes the result `PARTIAL`. Do not average severity into a numeric quality score.

## Canonical record

Use `schemas/site-review.schema.json` and `templates/site-review.json`. The record is a site-level inspection ledger, not a runtime, crawler, screenshot generator, or replacement for the existing `schemas/whole-page-review.schema.json`.
