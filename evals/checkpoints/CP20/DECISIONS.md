# CP20 — Site Review + Browser Evidence

Status: PASS (contract + deterministic semantic validator + local live fixture review)

## Decisions

- Execute the live positive case against a committed local fixture site so the evidence is reproducible and hash-verifiable without external network access or third-party assets.

- Site Review is optional and intent-triggered, not a mandatory lifecycle stage.
- Use existing browser_recon, visual_inspection, and ux_qa capabilities; do not add a mandatory browser provider.
- Keep LIVE_BROWSER, PROVIDED_SCREENSHOTS, and STATIC_SOURCE claims distinct.
- Reuse Whole-Page Review for composition finish criteria; Site Review adds cross-page, viewport, journey, and browser-evidence coverage.
- Browser interactions are read-only/safe by default; consequential actions require explicit host/user approval.
