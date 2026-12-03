# Outcome Strategy — Architecture Review

- Status: **COMPLETE** (static architectural review; no runtime behavior changed)
- Reviewed against: `main` @ `a26c20e` (the commit `experiment/outcome-strategy` is branched from)
- Tracking: [Issue #27](https://github.com/3bdulrahmanOthman/design-director/issues/27)

This review verifies the existing-capability claims in [SPEC.md](SPEC.md) against the current repository, maps every proposed datum to an existing contract, and states what is genuinely missing. It does not evaluate behavior; behavior is evaluated in [EVALUATION-PLAN.md](EVALUATION-PLAN.md) and [results/FINAL-REPORT.md](results/FINAL-REPORT.md).

## 1. Method

Files inspected directly (not summarized from memory):

- `SKILL.md`, `core/intent.md`, `core/preflight.md`, `core/domain-routing.md`, `core/design-program.md`
- `schemas/design-program.schema.json`, `schemas/domain-selection.schema.json`, `schemas/research-plan.schema.json`
- `schemas/claim.schema.json`, `schemas/evidence.schema.json`, `qa/claim-integrity.md`
- `schemas/design-package.schema.json`, `schemas/coverage-record.schema.json`, `registries/package-integrity.json`
- `schemas/journey-screen-map.schema.json`, `creative/experience-architecture.md`, `creative/creative-brief.md`
- `registries/domain-routing.json`, `registries/research-routing.json`, `registries/output-classes.json`
- `qa/evaluation-policy.md`, `evals/README.md`, `evals/scenarios.json`, `evals/evals.json`, `schemas/benchmark-run.schema.json`
- `.github/PROJECT-GOVERNANCE.md`, `scripts/validate-cp12-release.mjs`, `scripts/validate-reconciliation.mjs`, `tests/run-tests.mjs`

Repository-wide search for existing outcome/conversion/positioning/objection/activation vocabulary, and a full `npm test` run (63 suite rows) used as the contract baseline.

## 2. Verified claims about existing capabilities

| Claim in SPEC / issue #27 | Source verified | Verdict | Correction |
|---|---|---|---|
| Design Program records product, audience, primaryJob, knowns, unknowns, successCriteria, required/optional capabilities | `core/design-program.md`, `schemas/design-program.schema.json` | TRUE | Also `surface`, `platform`, `constraints`, `qualityTarget`, and reference/system/research ids. The schema sets `additionalProperties: false` and lists all 16 fields as required, so **a new Design Program field is a canonical schema change and is out of scope for this experiment**. |
| Design Program `successCriteria` covers intended outcomes | `schemas/design-program.schema.json` | PARTIAL | It is an array of free-text strings with `minItems: 1`. It records acceptance criteria, not an outcome model: no audience reference, no evidence binding, no distinction between desired outcome, task success, activation, or ongoing value. |
| `audience` models the people the experience serves | `schemas/design-program.schema.json` | PARTIAL | `audience` is `type: ["string","null"]`: one free-text audience. There is no model of decision roles (evaluator, buyer, approver) anywhere in the repository. |
| Domain Selection routes output class and task signals, including MARKETING_SITE, PRODUCT_UI, DASHBOARD, PRODUCT_GUIDE_SITE, MOBILE_APP | `registries/domain-routing.json`, `schemas/domain-selection.schema.json` | TRUE | `taskSignals` enum already contains `conversion-oriented`; `activationEvidence.reasonCodes` are `OUTPUT_CLASS`, `TASK_SIGNAL`, `EXPLICIT_USER_INTENT`, `MATERIAL_QUESTION`. That vocabulary is reusable for experiment routing. |
| Research routing covers conversion questions | `registries/research-routing.json`, `schemas/research-plan.schema.json`, `research/router.md` | TRUE | `CONVERSION` exists as a research question class and maps to CTA-oriented sources. It routes research; it does not model a conversion goal. |
| Package integrity covers value content, proof, and conversion for marketing sites | `registries/package-integrity.json` | TRUE BUT NARROW | `coverageProfiles["marketing-site"].requiredSurfaceIds` = `HERO`, `VALUE_CONTENT`, `PROOF`, `CONVERSION`, `FOOTER`. These are **surface coverage ids that must reach PASS with an artifact and evidence ref**, not a semantic model of a value proposition, a claim-to-proof map, or a conversion event. The SPEC must not imply this contract models conversion. |
| Claim schema and Claim Integrity own claim provenance | `schemas/claim.schema.json`, `qa/claim-integrity.md` | TRUE | `kind` = `FACTUAL \| ILLUSTRATIVE \| PLACEHOLDER \| REFERENCE`; `provenance.mode` = `EVIDENCE \| SOURCE \| USER \| GENERATED \| EXPLICIT_NONE`; `scope` = `PACKAGE \| ARTIFACT \| SURFACE`. FACTUAL claims require evidence refs. There is no proof-gap record and no strategy-level view of which material claims lack proof. |
| Evidence vocabulary exists for research findings | `schemas/evidence.schema.json` | TRUE | Required: `question`, `source`, `pattern`, `portablePrinciples`, `decisionImpact`; optional `confidence`, `freshness`, `contextLimits`. This is a research-evidence record, not a strategy record, and it has no `unknown`/`conflict` status. |
| Experience Architecture covers roles, journeys, information architecture, task flow | `creative/experience-architecture.md`, `schemas/journey-screen-map.schema.json` | TRUE | Optional and structural: activation requires `MULTI_SCREEN`, `MULTIPLE_ROLES`, `DEEP_HIERARCHY`, or `CONTENT_HEAVY`. It records jobs and screens; it does not model desired outcomes, task success criteria, activation, or ongoing value. |
| Existing review covers design/UX/production findings and evidence | `qa/evaluation-policy.md`, `registries/judge-policy.json` | TRUE | Output-class-aware lenses, reviewer identity (`INDEPENDENT_REVIEWER` / `SAME_MODEL_REVIEW` / `HUMAN_REVIEW`), calibration. Reusable for scoring; it is not a strategy artifact. |
| Existing evaluation discipline can host a baseline/candidate comparison | `evals/README.md`, `evals/scenarios.json` (28), `evals/evals.json` (62), `evals/benchmark-suite.json` (18), `evals/stress-suite.json` (12), `schemas/benchmark-run.schema.json` | TRUE | The CP10 protocol already separates `contractReadiness` from `qualityMeasurement = NOT_RUN`. The experiment adopts that discipline and reports observed execution separately from static validation. |

Repository-wide search result: `conversion` appears only as a research question class, a task signal, a package surface id, and in evaluation fixtures. `positioning`, `value proposition`, `objection`, `activation`, and `retention` have **no contract anywhere** in the tree. No artifact in the repository links an intended outcome to evidence and then to downstream design decisions.

## 3. Contract map — every proposed datum

Decision vocabulary: **REFERENCE** (an existing contract owns it; the experiment cites its id), **EXTEND-VIEW** (a read-only projection over an existing record, no second authority), **NEW** (no equivalent exists and a downstream capability consumes it).

| Proposed datum | Existing equivalent | Decision | Why the existing contract is not enough | Downstream consumer |
|---|---|---|---|---|
| `designProgramId`, `domainSelectionId` | Design Program, Domain Selection ids | REFERENCE | — | Everything below; routing |
| Profile selection (`MARKET_COMMUNICATION` / `PRODUCT_EXPERIENCE` / `NONE`) | None (output class + task signals are inputs, not a profile decision) | NEW | Output class is a deliverable class, not an outcome question; the same class can need either profile or neither | Preflight/planning in an integrated version; evaluation routing |
| `audience` | `designProgram.audience` (string) | REFERENCE | — | Message hierarchy, content priorities |
| `decisionRoles` (end user / evaluator / buyer / approver / influencer) | None | NEW, only when evidence shows roles differ | A single audience string cannot express a B2B decision where the evaluator, buyer, and approver are different people | Content order, proof placement, objection handling |
| `primaryJob`, user job | `designProgram.primaryJob`; `journey-screen-map.roles[].jobs` | REFERENCE | — | Task flows, navigation |
| `desiredOutcome` | `designProgram.successCriteria` (partial) | NEW statement that must cite `successCriteria` entries | Success criteria are acceptance criteria for the design work; they are not the user's intended outcome and carry no evidence binding | Hierarchy, task design, QA criteria |
| `taskSuccess` (criteria, recovery requirement) | `successCriteria` (partial); interaction-resilience contracts cover recovery mechanics | NEW, referencing existing ids | Recovery mechanics exist as interaction contracts; what is missing is the definition of correct, complete, recoverable task completion for the flow | Interaction states, error/recovery design, UX review criteria |
| `activation`, `ongoingValue` | None | NEW, both explicitly conditional (`applicable: false` valid) | No contract distinguishes first meaningful value from retention; forcing either onto a one-off utility is the specific failure this must avoid | Onboarding and empty-state design, content priorities |
| `successSignals`, `guardrails` | `evidence` records (partial); `qa` review criteria | NEW with `kind: PROPOSED \| MEASURED` | A proposed signal is a hypothesis; a measured signal needs instrumentation evidence. Nothing in the tree separates them, and nothing prevents an invented metric | QA criteria, review decisions |
| `valueProposition` | None (Creative Brief carries a core message, which is creative, not evidentiary) | NEW, evidence-gated | The Creative Brief core message is a visual/verbal thesis; it has no claim or evidence binding and must not become the source of product value claims | Hero/message hierarchy, Creative Brief message |
| `positioning` / differentiation | None | NEW, evidence-gated (`status: UNKNOWN` when unsupported) | Invented differentiation is the most likely fabrication in this capability; nothing existing blocks it | Comparison sections, proof placement |
| `claims[]` with `proofStatus` | `schemas/claim.schema.json` | EXTEND-VIEW over claim ids | The claim record stores provenance per claim; a strategy needs the inverse view (which material claims lack proof) without becoming a second claim authority | Proof sections, objection handling, package integrity |
| `objections` / trust requirements | None | NEW | Decision-critical questions are not a claim, not a research question class, and not an IA node | FAQ/disclosure placement, proof choice |
| `conversionGoal`, `primaryAction`, `conversionEvent` | None | NEW as three distinct fields | The repository has a `CONVERSION` coverage surface and a `CONVERSION` research class; neither distinguishes an intended business/user outcome, the interface action, and an observed completion event | CTA hierarchy, flow design, QA acceptance |
| `assumptions`, `unknowns`, `conflicts` | `designProgram.unknowns`; `journey-screen-map.assumptions/openDecisions/limitations` | NEW typed lists that cite existing ids | Existing homes are free text and structural, and none carries materiality or an explicit unresolved-conflict state | User questions, gating, research decisions |
| `downstreamImplications` | None at strategy level (Creative Brief, IA, journey, interaction records exist) | NEW trace list that cites those records | No contract connects an intended outcome to a specific design decision, which is exactly what the experiment must test | Hierarchy, content, navigation, interaction, CTA flow, QA criteria |
| `userQuestions` | `preflight.importantUnknowns` | NEW, minimal | A question is only justified when it blocks a decision; the record must state the blocked decision | Preflight, user interaction |

No proposed datum duplicates a product, audience, job, claim, evidence, or package model. Everything that already exists is referenced by id.

## 4. Boundary decisions

1. **Separate record, not a Design Program field.** The Design Program schema is closed (`additionalProperties: false`) and is a canonical runtime contract. The experiment therefore emits a task-scoped record that references the Design Program rather than extending it. This also keeps one source of truth for product/audience/job facts.
2. **Provenance reuses the claim vocabulary.** Statement-level status uses `EVIDENCED | INFERRED | HYPOTHESIS | UNKNOWN`, mapped to the existing claim modes: `EVIDENCED` maps to `EVIDENCE`/`SOURCE`/`USER`, `INFERRED` and `HYPOTHESIS` map to `GENERATED` with an explicit label, `UNKNOWN` maps to `EXPLICIT_NONE`. The mapping is documented in the schema and enforced by the validator: a statement marked `EVIDENCED` must carry at least one evidence reference.
3. **Proof gaps are a view, never an authority.** `claims[].proofStatus` cites a claim id; it never restates or overrides the claim record.
4. **Metrics cannot be invented.** `successSignals[].kind = MEASURED` requires evidence refs; `PROPOSED` signals are explicitly hypotheses and are never presented as findings.
5. **Conflicts stay visible.** An unresolved conflict keeps `resolution: null`; the validator rejects a conflict marked resolved without a resolution and evidence.
6. **Conditional means conditional.** `activation` and `ongoingValue` carry `applicable: false` with a reason; the validator rejects a product-experience record that omits them rather than deciding applicability.
7. **`NONE` is a first-class outcome.** A record with `profile: NONE` carries an `inactiveReason` and no profile section. Selecting a profile with no material outcome question is a defect, not a success.

## 5. Research basis verification

| Source | Verified | What it supports | Limit |
|---|---|---|---|
| [NN/g — Minimize Design Risk by Focusing on Outcomes Not Features](https://www.nngroup.com/articles/outcomes-vs-features/) (Hoa Loranger, 2016-08-14) | Title, author, date, and body read directly | Distinguishes an output (what is built) from an outcome (the problem it solves); argues for defining the problem before features | Practitioner article, not empirical evidence about this capability |
| [GOV.UK Service Standard 1 — Understand users and their needs](https://www.gov.uk/service-manual/service-standard/point-1-understand-user-needs) | Title and body read directly | Understand the full context of what the user is trying to achieve, not just the interaction; test assumptions early | Government service standard, different context from commercial work |
| [GOV.UK — Learning about users and their needs](https://www.gov.uk/service-manual/user-research/start-by-learning-user-needs) | Title and body read directly | User needs must be satisfiable by the service for the user to get the right outcome; needs are stated independently of a solution | Same context limit |
| [Rodden, Hutchinson & Fu — Measuring the User Experience on a Large Scale (HEART), CHI 2010](https://doi.org/10.1145/1753326.1753687) | DOI resolves to the ACM record; title and venue confirmed | Maps product goals to user-centered metric families (happiness, engagement, adoption, retention, task success) | Abstract not inspected from this environment; cited for the goal-to-signal mapping only |
| [FTC — Bringing Dark Patterns to Light](https://search.ftc.gov/system/files/ftc_gov/pdf/P214800%20Dark%20Patterns%20Report%209.14.2022%20-%20FINAL.pdf) (staff report, September 2022) | Report confirmed on `search.ftc.gov`; the `ftc.gov/reports/...` path did not resolve | Design practices can obscure or subvert consumer choice; supports the guardrail list | Regulatory framing of consumer harm, not a design method |

The earlier SPEC cited the FTC report through a `ftc.gov/reports/` URL that does not resolve from here; the corrected URL is above. No source is cited for a claim it does not make, and none is treated as evidence that this capability improves Design Director.

## 6. Corrections applied to SPEC.md

- The existing-contract map now names the exact fields, enums, and ids that exist, and marks `successCriteria`, `audience`, and package `CONVERSION` coverage as partial rather than equivalent.
- Provenance rules name the canonical vocabulary (`claim.kind`, `claim.provenance.mode`) and define the mapping for statement status instead of leaving it open.
- The artifact-shape section states the closed-schema constraint on the Design Program and the decision to reference rather than extend it.
- The research basis table records verification level per source and corrects the FTC URL.
- Candidate activation rules reuse the existing `reasonCodes` vocabulary (`OUTPUT_CLASS`, `TASK_SIGNAL`, `EXPLICIT_USER_INTENT`, `MATERIAL_QUESTION`) instead of inventing a parallel routing vocabulary.

## 7. What is genuinely new

1. A profile decision with an explicit `NONE` path, and a reason code for choosing or omitting a profile.
2. The conversion triple (`conversionGoal` / `primaryAction` / `conversionEvent`) with observability states, so a click is never recorded as a completed conversion.
3. A conditional product-experience ladder (`desiredOutcome` to `taskSuccess` to `activation` to `ongoingValue` to `successSignals`/`guardrails`) where activation and retention can be explicitly not applicable.
4. Decision-role distinctions that reference the single Design Program audience instead of replacing it.
5. A traceable chain from intended outcome to specific downstream design implications, with each implication bound to evidence or labelled as inference.

Everything else the experiment needs already exists and is referenced.
