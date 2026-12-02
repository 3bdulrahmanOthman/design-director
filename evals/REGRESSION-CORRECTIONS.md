# Regression Suite — Correction Pass (R01–R17)

Static-only regression suite guarding the 1.2.4 corrections and later contract passes. All checks run without external services.

`R01` lives in `scripts/run-checkpoints.mjs`; `R02`–`R17` live in `scripts/validate-reconciliation.mjs` (`npm run reconcile:audit`), which `tests/run-tests.mjs` executes as part of `npm test`.

| ID | Guards against | Mechanism |
|---|---|---|
| R01 | Checkpoint folder/summary/pack topic drift (e.g. CP5 folder = Generation but RESULT = Critique) | Every `CPn.md` and pack file title is parsed and matched against `evals/checkpoints/canonical-map.json` (id + normalized topic); pack completeness; benchmark packages present |
| R02 | Stale release strings reappearing; version desync | Repo-wide scan for pre-release versions outside the explicit historical allowlist (CHANGELOG, dated audit records, correction-pass records); package/SKILL/manifest/architecture/evals version equality |
| R03 | A direction template that could produce a schema-invalid artifact | Top-level keys of `templates/ART-DIRECTION.md` and `templates/direction.yaml` must be exactly within `direction.schema.json` properties and include all required fields |
| R04 | Human-gate contract re-fragmenting | Gate fields parsed from the template and architecture §30.3 and `core/gates.md` must equal `gate.schema.json` required fields; unknown fields rejected |
| R05 | Budget numbers diverging again | FAST/STANDARD/DEEP search + inspection ranges parsed from architecture §15, `policies/budgets.md`, `research/budget.md` and compared pairwise |
| R06 | Underscore/hyphen provider ID drift; research sources modeled as providers | Every recovery-matrix fallback must be a known provider card in kebab-case; any source-registry ID used as a provider without a card fails (matrix + capability registries) |
| R07 | Evidence schema dropping architecture-contract fields | `strengths`/`risks` must exist in `evidence.schema.json` and architecture §16 |
| R08 | A canonical state example failing its own schema | JSON example extracted from `core/state.md` must contain every `design-state.schema.json` required field |
| R09 | Vendor-preference wording (e.g. "interchangeable") returning | Repo-wide ban on "interchangeable"; job-fit selection language required in `capabilities/canvas.md` for both Stitch and Figma |
| R10 | Severity enum fragmentation | `critical/major/minor/observation` presence checked in critique doc, quality rubric, and review schema |
| R11 | Source routing gaps (registry source unroutable) | Every `source-registry.json` source name must appear in `research/router.md` |
| R12 | Operational modules undiscoverable / dead disclosure references | Every module md in core/capabilities/policies/research/creative/qa/handoff must appear in the SKILL disclosure map; every mapped path must exist on disk (dynamic placeholders exempt) |
| R13 | Architecture tree drifting from the filesystem | §53 tree parsed: no ghost entries; for the six contract directories the listed file set must equal the actual file set in both directions |
| R14 | Provider cards without a failure/fallback contract | Every `providers/*.md` must contain a Role statement, a failure-mode statement, and a fallback/alternative statement |
| R15 | Motion terminology re-fragmenting | Canonical field tokens required in architecture §22.2, capabilities/motion.md, creative/motion.md; legacy terms (`duration_range`, `easing_character`, "visual change") banned; motion schema must parse |
| R16 | Eval ID convention drift | IDs must match `<class>-<NNN>`, prefix must equal `class`, numbering contiguous per class, `legacyId` must differ from `id` |
| R17 | Preflight contract re-fragmenting (no schema, architecture §7 vs core divergence) | `schemas/preflight.schema.json` is canonical; fields parsed from architecture §7 and the JSON example in `core/preflight.md` must cover every required field and contain no unknown fields; `core/preflight.md` must declare the canonical pointer |

Cross-file contract checks beyond R01–R17 (pre-existing, kept): package file presence, JSON validity, capability registry field completeness, capability ↔ provider-card resolution, capability/source boundary in registries, provider-state enum, behavioral/scenario fixture counts, skill length/forbidden-pattern checks, checkpoint pack completeness, benchmark disclosure honesty, final release audit.


## CP13 additions

| CP13-01 | Gate self-approval bypass | A human-required gate cannot be APPROVED by SYSTEM; explicit USER/HOST_POLICY approval is required. |
| CP13-02 | Illegal gate transition | `RECOMMENDED → APPROVED` is rejected when `humanRequired=true`; approval must originate at `HUMAN_REVIEW_REQUIRED`. |
| CP13-03 | Approval evidence loss | Human approval requires non-empty evidence, approval source, actor reference, and approval timestamp. |
| CP13-04 | Dangling approval | Approved decisions must reference an approved gate in the same durable state. |
| CP13-05 | Unsupported artifact advancement | Schema-invalid design-program output classes are rejected rather than silently accepted. |
