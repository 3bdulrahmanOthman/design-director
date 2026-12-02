# CP20 — Site Review + Browser Evidence

Status: PASS (contract + deterministic semantic validator + local live fixture review)

## Specification

Site Review is a composite QA workflow, not a new execution runtime. It uses existing semantic capabilities `browser_recon`, `visual_inspection`, and `ux_qa`.

The canonical record is `schemas/site-review.schema.json`. The deterministic policy gate is `scripts/validate-cp20-site-review.mjs`.

Required semantic invariants:
1. Every page's declared required viewport has exactly one observation.
2. Every observation references an existing page and viewport.
3. LIVE_BROWSER observations require evidence refs and a SHA-256 screenshot digest.
4. RESPONSIVE scope requires at least one MOBILE and one DESKTOP viewport, and each declared page must be observed at both.
5. PROVIDED_SCREENSHOTS and STATIC_SOURCE cannot claim successful live journeys.
6. Every finding has a known page and evidence refs.
7. Critical findings force BLOCKED; major/minor findings prevent PASS; incomplete evidence forces PARTIAL or BLOCKED.
8. No evidence or result may be fabricated by the validator; it only validates declared records.
