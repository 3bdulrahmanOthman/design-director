# CP20 — Site Review + Browser Evidence

Status: PASS (contract + deterministic semantic validator + local live fixture review)

## Evaluation Plan

Executed at this head: the deterministic validator covers the negative cases, and `evals/fixtures/site-review/records/` contains the live, screenshot-only, and static-source positive records with hash-verified screenshot evidence.

Positive cases: complete live desktop/mobile review; visual-only screenshot review with explicit limits; static-source review; no findings and complete coverage.

Negative cases: missing mobile observation; unknown page/viewport; duplicate page/viewport observation; LIVE_BROWSER without screenshot evidence/hash; screenshot-only mode claiming live journey success; finding without evidence; critical finding declared PASS; incomplete scope declared PASS.

All fixtures are evaluation-only and must never be loaded during normal design execution.
