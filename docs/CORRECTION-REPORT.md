# Correction Report — design-director 1.2.4

Scope: full FIX → RECONCILE → STRENGTHEN AUDITS → SELF-REVIEW → VERIFY pass executed after the independent Final Static / Forensic Review concluded `NEEDS CORRECTIONS` (16 confirmed issues) against release 1.2.3.

Method rule: fix the source of truth (contract/schema/validator), not only the prose; register every change; no architecture rewrite.

## The 16 confirmed corrections

| # | Problem (1.2.3) | Correction (1.2.4) | Verification |
|---|---|---|---|
| 1 | `RESULT.md` in CP5–CP10 (and CP4 title) were stale records from the previous checkpoint numbering; six checkpoints documented the wrong topic; CP10/RESULT carried "release candidate 1.2.2" | All RESULT records rebuilt against their own SPEC topic; canonical identity now lives in `evals/checkpoints/canonical-map.json`; `run-checkpoints.mjs` semantically validates id + topic of every summary and pack file (R01) | `npm run checkpoints` |
| 2 | Stale version strings: `CHECKPOINT-LEDGER.md` (1.2.2), `docs/research-basis.md` (1.2.2), `CP10/RESULT.md` (1.2.2) | Updated; release synced to 1.2.4 across package, SKILL metadata, manifest, architecture, evals, ledger, audits; stale-version scan added with explicit historical allowlist (R02) | `npm run reconcile:audit` |
| 3 | `templates/ART-DIRECTION.md` used `shapeSurface`, contradicting `direction.schema.json` (`shape` + `surfaceMaterial`) | Template aligned to schema; both direction templates are now schema-checked for missing and unknown top-level fields (R03) | `npm run reconcile:audit` |
| 4 | Three conflicting human-gate record definitions (architecture §30.3, `core/gates.md`, `templates/HUMAN-GATE.md`) | One canonical contract: `schemas/gate.schema.json` with `id, purpose, options, selected, rationale, evidence, timestamp, reopened, nextState`; architecture §30.3, core/gates.md, and the template now state it identically (R04) | `npm run reconcile:audit` |
| 5 | Research budget ceilings disagreed across architecture §15, `policies/budgets.md`, and `research/budget.md` | Architecture §15 declared canonical (with in-document note); `research/budget.md` aligned to FAST 0–2/0–3, STANDARD 2–4/3–6, DEEP 4–8/6–12; parser-based drift check across all three files (R05) | `npm run reconcile:audit` |
| 6 | `capabilities/recovery-matrix.json`: mixed `rendered_prototype`/`rendered-prototype` and `host_browser`/`host-browser`; Motionographer (a research source) used as a provider fallback | IDs unified to canonical hyphen forms; 60fps fallbacks changed to `web-retrieval` + `agent-browser`; validator now rejects unknown IDs, underscore variants, and any source ID used as a provider, in both the matrix and capability registries (R06) | `npm run validate`, `npm run reconcile:audit` |
| 7 | `schemas/evidence.schema.json` rejected the architecture §16 evidence contract (`strengths`, `risks`) due to `additionalProperties: false` | Both fields added as formal optional arrays; schema ↔ architecture presence checked (R07) | `npm run reconcile:audit` |
| 8 | `core/state.md` canonical example lacked the schema-required `gates` field | Example updated; all state examples (core + template) checked against `design-state.schema.json` required fields (R08) | `npm run reconcile:audit` |
| 9 | `ARCHITECTURE-REVIEW-RESULT.md` called Stitch and Figma "interchangeable" | Reworded to job-dependent, operation-aware selection; wording + `capabilities/canvas.md` job-fit language enforced (R09) | `npm run reconcile:audit` |
| 10 | `qa/critique.md` severity enum lacked `observation` (rubric and review schema include it) | Enum unified to `critical | major | minor | observation` in critique, rubric, and review schema; presence checked (R10) | `npm run reconcile:audit` |
| 11 | `research/router.md` did not route Posts.design (and omitted Awwwards) | Both routes added; every source in `source-registry.json` must now appear in the router (R11) | `npm run reconcile:audit` |
| 12 | SKILL progressive-disclosure map omitted 7 existing operational modules; duplicate section number "15" | Map now indexes all operational modules (core/task-classification.md, core/lifecycle.md, policies/token-economy.md, policies/fallbacks.md, research/quality.md, qa/anti-patterns.md, qa/definition-of-done.md) with an explicit on-demand-only statement; numbering fixed; coverage + dead-reference audit added (R12) | `npm test`, `npm run reconcile:audit` |
| 13 | Architecture §53 repo tree drifted from the real tree (5 missing entries) and later from the new schemas | Tree reconciled (core/lifecycle.md, research/visual-genome.md, creative/taste.md, capabilities/README.md + recovery-matrix.json, gate/motion schemas); machine-verified bidirectionally for the six contract directories (R13) | `npm run reconcile:audit` |
| 14 | Thin provider cards (font-metadata, approved-image-generator, plus others without failure/fallback contracts) | Compact full contracts written for font-metadata, approved-image-generator, host-browser, project-runtime, internal-design-system, rendered-prototype, approved-image-search, web-retrieval; failure/fallback sections added to agent-browser, playwright, searxng; completeness audit added (R14) | `npm run reconcile:audit` |
| 15 | Motion contract fields defined three ways (start/interruption/duration_range vs duration/easing vs visual change) | One canonical schema: `schemas/motion.schema.json` (`purpose, trigger, initial, transition, settle, duration, easing, stagger, interruptibility, reducedMotion`); architecture §22.2, capabilities/motion.md, creative/motion.md aligned; legacy terms banned (R15) | `npm run reconcile:audit` |
| 16 | Eval IDs mixed conventions (`economy-*` classed efficiency, `routing-*` classed capability, `safety-*` classed autonomy, `quality-004/005` orphans) | All IDs normalized to `<class>-<NNN>` contiguous per class with `legacyId` traceability; convention + class match + contiguity checked (R16) | `npm run reconcile:audit` |

## Additional corrections surfaced during the pass (logged, not hidden)

1. `README.md` duplicated the `npm run schema:audit` line — fixed; build/test list refreshed (reconcile:audit, benchmark).
2. `SKILL.md` had two sections numbered "15" — renumbered; `validate-skill.mjs` regex made number-agnostic so this cannot silently regress.
3. `scripts/run-clean-benchmark.mjs` expected benchmark disclosure text that no longer matched `BENCHMARK-REVIEW.md` (stale regex, script was orphaned) — regex aligned with the honest disclosure contract and the script is now wired into `npm test` / `npm run benchmark`.
4. Architecture §56 requires a permanent restaurant POS regression benchmark recording design quality and resource usage; only a scenario fixture existed. Added `benchmarks/regression/restaurant-pos/` (input, project truth, expected behavior, result record with the required resource-usage contract and an explicit no-live-claim status). This is closing an architecture-required contract gap, not a new feature.
5. Architecture §44.6 lists `portfolio` in the minimum generalization set; the matrix lacked it — added to `evals/generalization-matrix.json` (now 11 domains).
6. Canonical state contract: architecture §13.1 example did not carry the schema-required `gates`/`budget`/`blockers` fields — reconciled with a pointer declaring `schemas/design-state.schema.json` the field-identity source of truth.

## Explicitly not changed

- Core philosophy, capability-first routing, recovery ladder semantics, autonomy/side-effect policy, human-gate triggers, non-goals, and the runtime-only boundary (STATIC VERIFIED vs RUNTIME REQUIRED) are untouched.
- No feature was removed; no provider or capability was dropped; no live-provider success is claimed anywhere.

## Version

Release line moved 1.2.3 → 1.2.4 because contracts changed (gate schema, motion schema, evidence schema fields, budget numbers, recovery matrix, eval IDs). Historical version strings remain only in `CHANGELOG.md` (history) and in the dated audit/review records (`docs/FINAL-COMPLETENESS-AUDIT.md`, `docs/CORRECTION-REPORT.md`, `docs/CONTRACT-RECONCILIATION.md`, `docs/FINAL-STATIC-REVIEW.md`, `evals/REGRESSION-CORRECTIONS.md`), which the R02 scanner allowlists as explicit historical records.
