# Contract Reconciliation — design-director 1.2.8

This record states where each shared contract now lives, what changed during the current reconciliation, and which validator guards it. The architecture was reconciled, not rewritten: all edits are field-level alignment or pointer declarations.

## Canonical sources of truth

| Contract | Canonical source | Mirrors (must not redefine) | Validator |
|---|---|---|---|
| Release version | `package.json` | SKILL metadata, `MANIFEST.md` header, architecture header, `evals/evals.json`, `evals/checkpoints/canonical-map.json` | `final-audit.mjs`, R02 |
| Checkpoint identity (id ↔ name ↔ phase ↔ purpose) | `evals/checkpoints/canonical-map.json` | `CPn.md` summaries + all pack files | `run-checkpoints.mjs` (R01) |
| Budget ceilings (FAST/STANDARD/DEEP) | Architecture §15 | `policies/budgets.md`, `research/budget.md` | R05 |
| Preflight record fields | `schemas/preflight.schema.json` | Architecture §7, `core/preflight.md`, SKILL §3 summary | R17 |
| Human-gate record fields | `schemas/gate.schema.json` | Architecture §30.3, `core/gates.md`, `templates/HUMAN-GATE.md`, `design-state.gates[]` | R04 |
| Motion contract fields | `schemas/motion.schema.json` | Architecture §22.2, `capabilities/motion.md`, `creative/motion.md` | R15 |
| Canonical state fields | `schemas/design-state.schema.json` | Architecture §13.1, `core/state.md`, `templates/state.json` | R08 |
| Direction fields | `schemas/direction.schema.json` | Architecture §18.1, `templates/ART-DIRECTION.md`, `templates/direction.yaml` | R03 |
| Evidence fields | `schemas/evidence.schema.json` | Architecture §16 | R07 |
| Capability IDs + required fields | `registries/capabilities.json` | SKILL §4 list, architecture §8.2, capability packs | `validate-manifests.mjs`, `validate-schemas.mjs` |
| Provider IDs | `providers/*.md` cards | `capabilities.json` providers/fallbacks, `recovery-matrix.json` | `validate-manifests.mjs`, R06 |
| Source IDs | `research/source-registry.json` | `research/router.md`, SKILL §6 families | R11 |
| Critique severity enum | `schemas/review.schema.json` | `qa/critique.md`, `qa/quality-rubric.md`, anti-pattern severities | R10 |
| Eval IDs | `evals/evals.json` (`<class>-<NNN>`) | docs/checkpoints, regression records | R16 |
| Repo tree | actual filesystem | Architecture §53 | R13 |

## Architecture edits made in earlier reconciliation passes (historical)

1. §13.1 canonical state example: added `gates`, `budget`, `blockers` + pointer to the state schema as field-identity source.
2. §15: declared the canonical budget numbers in-document; `policies/budgets.md` and `research/budget.md` mirror verbatim.
3. §22.2: motion contract replaced by the canonical schema field list (renamed `start`→`initial`, `interruption`→`interruptibility`, `duration_range`→`duration`, `easing_character`→`easing`); no semantic change to motion requirements.
4. §30.3: gate record replaced by the canonical schema field list (`alternatives`→`options`, added `nextState`); no change to when gates fire.
5. §53: repository tree synchronized with the filesystem (lifecycle, visual-genome, taste, capabilities README/recovery-matrix, gate/motion schemas) and made machine-checkable.
6. §56: added the pointer to `benchmarks/regression/restaurant-pos/` for the permanent POS regression benchmark.

## 1.2.8 corrections (final contract hardening)

- architecture/schema field identity reconciled across §§8.1, 13.1, 16, 17, and 18.1
- evidence example now includes `decisionImpact` and uses canonical camelCase keys
- provider/source namespaces separated by distinct internal ids; `60fps-design` is the source id while `60fps` remains the provider id
- provider card permission wording split into provider/account vs project-artifact scopes
- R07/R08/R11/R13/R14 and final domain floor strengthened

## 1.2.8 corrections (preflight + registry hygiene)

1. Preflight contract canonicalized: new `schemas/preflight.schema.json`; architecture §7 aligned to the same camelCase field set as `core/preflight.md` and the SKILL §3 summary; drift guarded by R17.
2. `asset_generation` capability corrected to `write: true` + `sideEffects: write-scoped`, matching its provider card (`approved-image-generator.md`).
3. Architecture §23.2 asset-manifest field list aligned with `schemas/asset-manifest.schema.json` (`crop_behavior` → `aspectRatio`, added `id`/`status`) with a canonical-field pointer.
4. `capabilities/provider-state.md` example record now satisfies every required field of `schemas/provider-state.schema.json` (R08 extended to guard it).
5. SKILL progressive-disclosure map extended with `ports/*.md` and `adapters/*.md` so the AOS/standalone adapters are runtime-discoverable.
6. Dead `examples/` module removed (unreferenced; redundant with the behavioral scenarios).
7. Architecture §53 tree updated (`package.json`, `preflight.schema.json`); CP10/RESULT domain-count wording and the CHECKPOINT-LEDGER CP10 status wording fixed; `validate-evaluation-isolation.mjs` made root-relative and wired into `npm test`; MANIFEST audit-artifact list completed.

## Duplicate-definition policy

Where a contract must appear in more than one file for operational reasons (budgets in policy + research docs, gate fields in architecture + core + template), the non-canonical files now declare the canonical source by name, and a parser-level check asserts numeric/field equality. Prose summaries of the recovery ladder remain intentional (SKILL summary vs operational packs) but the authoritative ordering is `capabilities/recovery.md` + `capabilities/recovery-matrix.json`.

## Runtime-only boundary (unchanged)

Nothing in this reconciliation claims live Stitch/Figma/SearXNG/60fps/agent-browser execution. Every benchmark/checkpoint record keeps the explicit `STATIC VERIFIED` vs `RUNTIME REQUIRED` split; the audits enforce honest disclosure fields (e.g. `Runtime provider evidence state: NOT_RUN`) rather than live-integration claims.
