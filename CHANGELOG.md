## v2.1.0 — CP13–CP20 Hardening (2026-10-05)

Release of the CP13–CP20 contract/design-engine hardening line on top of the `v2.0.1` visual-polish release. Additive only: new schemas, registries, validators, checkpoint packs, and fixtures — no removed contracts and no breaking changes.

Hardening delivered in `v2.1.0`.

- added output-class-aware required surface coverage contracts
- added explicit FACTUAL / ILLUSTRATIVE / PLACEHOLDER / REFERENCE claim taxonomy
- added package-integrity recomputation that fail-closes APPROVED/HANDOFF_READY when required QA, coverage, artifacts, gates, evaluation, or delivery eligibility fail
- added negative fixtures for incomplete coverage, unproven factual claims, missing approval gates, and invalid artifacts
- documented the host-boundary limitation: opaque external evidence refs still require host-state resolution

### CP18 Multi-Lens Evaluation + Calibration

- added output-class-aware Design / UX / Production judge results and calibration traps
- made evaluation PASS fail-closed on missing required lenses, unresolved material findings, missing calibration, or opaque universal scores

### CP16 Creative Search + Diversity

- added canonical Creative Search and computed pairwise diversity enforcement
- bounded near-duplicate rejection and pivot/reject-all behavior

### CP17 Domain + Research Routing

- Added canonical domain selection and research-plan contracts.
- Added need-driven routing registries with a three-domain ceiling and bounded question planning.
- Added negative routing fixtures for unjustified activation and over-research.
- Preserved `NOT_NEEDED` research as a valid outcome when evidence resolves the decision.

### CP14 Medium Strategy + Output-Class Compatibility

- added canonical medium strategy and output-class compatibility/fallback enforcement
- blocked degraded/specification-only outputs from silently becoming final deliverables

### CP15 Reference Intelligence + Fidelity

Converts material visual references into canonical identity analysis and evidence-backed fidelity assessment.

- added canonical `PRESERVE` / `EVOLVE` / `REINVENT` reference modes
- added `KEEP / DEVELOP / REJECT / INVENT` identity treatment contract
- added Reference Analysis and Reference Fidelity schemas/templates
- bound reference analysis/fidelity IDs into durable design state and visual concepts
- added deterministic negative fixtures for preserve drift, unauthorized identity change, and pass-with-drift bypasses

### CP13 Contract Enforcement Foundation

Hardening delivered in `v2.1.0`.

## v2.0.1 — Visual Polish (2026-10-05)

Visual and documentation polish following the `v2.0.0` architecture release. No architecture, capability, contract, or evaluation changes.

- installed the approved campaign cover (`docs/assets/AI Design Director Studio.png`) as the README hero, replacing the `hero-*.svg` picture block
- added the process companion visual (`docs/assets/AI Design Director Architecture.png`): pinned input and visual knowledge → design program call sheet under the design authority stamp → three materially different creative-search directions (A/B/C) → independent design/UX/production review with the refine–pivot–converge loop → design package → implementation beyond the dashed provider boundary (`PROVIDERS ARE REPLACEABLE`)
- rebuilt the README hero presentation around the two approved visuals
- rebuilt the reproducible SHA-256 release manifest (396 files) and synced the `2.0.1` version identity across package, skill, manifest, architecture, checkpoint, and release documents

## v2.0.0 — Final Release (2026-10-05)

## CP12 — Release

`design-director` v2.0.0 is the completed provider-neutral Design Authority + Creative Search + Visual Evaluation architecture line. This private release supersedes the older public `v1.0.0` baseline without rewriting or reusing its tag.

### Commit lineage

The release was built as a staged sequence so every architectural phase remains independently auditable and recoverable:

| Checkpoint | Commit purpose | Commit |
|---|---|---|
| CP0 | Canonical Architecture Reconciliation | reconciled v2 architecture baseline |
| CP1 | Core — Design Program + CDIR foundation | `67acce81ad6e55d601a47d152a0b83ce6cccf58f` |
| CP2 | Capability Layer — provider-neutral semantic capabilities | `fd71a29ab326f96a7f571dcddb001ab5944ea471` |
| CP3 | Research — Visual Knowledge + reference synthesis | staged CP3 commit preserved in Git history |
| CP4 | Art Direction — Creative Synthesis + Visual Concepts | `70802bcc9acac7291348b195b66d4239f9a7c9e0` |
| CP5 | Generation — artifact generation contracts | `713c9e48ea9b968ad12481e3a1bded4b61d95705` |
| CP6 | Critique — independent Design/UX/Production judges | `7ae7607c11f01b87c6f785a6289415a0410ec23c` |
| CP7 | Recovery — safe retries, degradation, resume points | `4f816206d1c2aac01e753f65e0c05727fe6c760a` |
| CP8 | Efficiency — budgets + context packets | `4175996af51f887b1bf7b3c19ca001373aa65331` |
| CP9 | Handoff / QA — Design Package + implementation boundary | `89410250ad97f8de49edfd202c498db5567e7f84` |
| CP10 | Benchmark — 18 cross-modality benchmark cases | `1d811f01120c22c3396406e18c058e46cca099b5` |
| CP11 | Stress Test — 12 adversarial stress cases | `1f82027bcfbaee8d063481823eed6f6c7c8b0d4b` |
| CP12 | Release — package, manifest, integrity, and disclosure | `d7a3a49fc0a21c25c98c8eefb791ce074df22063` |
| Final | Release hygiene — F-03/F-04/F-05 + v2 identity | final cleanup commit before `v2.0.0` tag |

### Release changes

- reconciled the final architecture around Design Program → Visual Knowledge → Creative Synthesis → CDIR → Creative Search → Independent Evaluation → Design Package → Handoff
- removed frontend implementation authority from the Design Director; implementation remains downstream
- established provider-neutral visual workbench, artifact generation, inspection, motion, vector, procedural, and 3D capability contracts
- added 39 schema contracts, 57 static evaluations, 18 benchmark cases, 12 stress cases, and 28 runtime-external behavioral scenarios
- finalized release integrity, checkpoint completeness, evaluation isolation, version consistency, and reproducible file-level SHA-256 manifest
- retained explicit `NOT_RUN` disclosure for live provider/model quality, pairwise human review, resource counters, and target-runtime stress execution
- removed stale CP1 migration-only material from the shipped payload and aligned the CLI/manual installation docs

### Release posture

The package is **contract-complete and release-ready as a documented skill package**. Runtime-specific quality and integration claims remain pending until the target host executes the real workflow and records artifacts/evidence.

## v1.0.0 — First Public Release (2026-09-29)

`design-director` was previously published as the public `v1.0.0` baseline. `v2.0.0` is the new staged architecture release in the private repository.

Before this release, the project matured through a private internal development line
(internal `1.0.0` → `1.2.8`) focused on contract hardening, architecture reconciliation,
provider/source separation, evaluation isolation, and repeated independent audits.
Those internal version numbers were never public GitHub releases; the public version
baseline starts fresh at `1.0.0`.

### Historical v1 baseline

- Adaptive design-direction workflow: intent inference, task classification, preflight, capability-first routing, evidence synthesis, art direction, critique, human gates, and handoff
- Capability/provider separation with an explicit provider-state model and recovery ladder
- Research intelligence: question-first pipeline, curated source registry (20 sources), research budgets, evidence model with confidence and decision impact
- Progressive disclosure / context economy across 98 on-demand guidance modules
- 39 JSON schemas covering design program, CDIR, visual knowledge, generation, critique, recovery, efficiency, benchmark, stress, handoff, motion, QA, and more
- Evaluation suite: CP0–CP12 checkpoint packs, 57 static evaluations, 28 behavioral scenarios (runtime-external), 18 benchmark cases, 12 stress cases, regression and clean-room fixtures, evaluation isolation audit
- Package validation toolchain (`npm test`, `validate`, `final:audit`, and supporting audits)
- Repository packaging: `.gitignore` and `.gitattributes` (LF-normalized), reconciled into the §53 root tree

### Verification posture at release

- Package/contract validation: PASS
- Schema, architecture, behavior-contract, reconciliation, and evaluation-isolation audits: PASS
- Runtime provider integration: PENDING — behavioral scenarios require execution by a capable host agent/runtime; live provider integrations (Stitch, Figma, SearXNG, Visual Research MCP, browser, and similar) are not yet runtime-verified

---

## Historical internal development history (pre-public)

The entries below document the internal development line (internal `1.0.0` → `1.2.8`).
None of these versions were published as public GitHub releases.

### 1.2.8 (internal)

- added and tracked the canonical npm lockfile; reconciled the authoritative §53 root tree and package validation so a clean `npm ci`/`npm install` workspace remains audit-clean.
Final contract-cleanup amendment after independent audit of 1.2.7.

- completed the SKILL §3 preflight summary so it mirrors the canonical 15-field preflight contract, including `taskClass`
- extended R17 to verify the SKILL preflight summary, not only architecture §7 and `core/preflight.md`
- migrated the source registry contract from mixed snake_case to canonical camelCase (`accessMode`, `bestFor`, `avoidFor`, `inspectionCost`) across schema, registry, documentation, and validators
- unified critique severity spelling to the canonical lowercase enum (`critical | major | minor | observation`) across architecture and quality rubric
- strengthened R10 to compare the complete severity enum across critique guidance, rubric, and schema
- aligned the duplicate manifest-domain guards with the enforced 10 runtime / 11 evaluation domain floor
### 1.2.7 (internal)

Final contract-hardening amendment after independent forensic review of 1.2.6.

- aligned authoritative architecture examples with canonical schema field names for capability, state, evidence, design-intent, and direction contracts
- added `decisionImpact` to the architecture evidence example and strengthened evidence/state example validation
- separated provider/account permissions from project-artifact permissions for image generation
- renamed the internal 60fps source registry id to `60fps-design` so source and provider namespaces cannot collide; strengthened source/provider collision guards
- strengthened R07/R08/R11/R13/R14/final-audit regression checks instead of relying on keyword/presence tests
- expanded architecture-tree validation to cover all top-level operational packs and every file-listed directory
- added final-audit enforcement of the canonical 10 runtime-domain / 11 evaluation-domain floor and documented the distinction
- added explicit CP11 stress scenarios for conflicting evidence, stale cache, malformed content, and long sessions
- clarified checkpoint/audit wording so fixture coverage is never presented as live runtime execution
- runtime provider execution remains pending host-runtime validation by design

### 1.2.6 (internal)

Final static/forensic re-audit correction pass (preflight contract, registry hygiene, disclosure completeness).

- canonicalized the preflight contract: new `schemas/preflight.schema.json`; architecture §7 aligned with `core/preflight.md`; SKILL §3 summary alignment was completed later in 1.2.8 with R17 coverage
- corrected the `asset_generation` capability to `write: true` + `sideEffects: write-scoped`, matching its provider card
- aligned the architecture §23.2 asset-manifest field list with `asset-manifest.schema.json` (crop_behavior → aspectRatio, added id/status) with a canonical-field pointer
- `capabilities/provider-state.md` example record now satisfies `provider-state.schema.json`; R08 extended to guard it
- added `ports/*.md` and `adapters/*.md` to the SKILL progressive-disclosure map so the AOS/standalone adapters are runtime-discoverable
- removed the dead, unreferenced `examples/` module (redundant with the behavioral scenarios)
- architecture §53 tree updated (`package.json`, `preflight.schema.json`); CP10/RESULT domain-count wording and the CHECKPOINT-LEDGER CP10 status wording fixed
- `validate-evaluation-isolation.mjs` made root-relative and wired into `npm test`; vestigial `design-director`/`rendered-prototype` provider exemptions removed from `validate-manifests.mjs`; MANIFEST audit-artifact list completed
- release line synced at 1.2.6 across package, skill metadata, manifest, architecture, evals, canonical map, ledger, and audit docs


### 1.2.5 (internal)

- Isolated evaluation fixtures under `evals/fixtures/` so regression and clean-room artifacts cannot be mistaken for runtime design knowledge.
- Added explicit evaluation-only loading policy and static isolation audit.
- Updated benchmark references and package version metadata to 1.2.5.
- Preserved MAGDY POS as a regression fixture rather than a design reference.


### 1.2.4 (internal)

Full correction pass after the independent final static/forensic review. See `docs/CORRECTION-REPORT.md`.

- rebuilt checkpoint RESULT records CP4–CP10 to match the canonical checkpoint identity (`evals/checkpoints/canonical-map.json`), and made checkpoint identity semantically validated by `run-checkpoints.mjs`
- removed stale version references; release line synced at 1.2.4 across package, skill metadata, manifest, architecture, evals, and audit docs
- unified the human-gate record into one canonical contract (`schemas/gate.schema.json`) across architecture, core/gates.md, and the HUMAN-GATE template
- unified motion contract field names into one canonical schema (`schemas/motion.schema.json`); retired duplicate terminology (start/interruption/duration_range variants)
- aligned research budget ceilings to the architecture-canonical numbers in `research/budget.md` (FAST 0–2/0–3, STANDARD 2–4/3–6, DEEP 4–8/6–12) and added drift detection
- fixed recovery-matrix provider IDs (`rendered-prototype`, `host-browser`) and removed research sources modeled as providers (Motionographer replaced by web-retrieval/agent-browser fallbacks)
- added `strengths`/`risks` to the evidence schema so the architecture evidence contract validates
- canonical state example (`core/state.md`) now includes the schema-required `gates` field
- corrected "Stitch and Figma are interchangeable" wording to job-dependent, operation-aware provider selection
- unified critique severity enum to critical | major | minor | observation across critique, rubric, and review schema
- research router now routes all 20 registered source families, including Awwwards and Posts.design
- progressive-disclosure map now indexes every operational module (task-classification, lifecycle, token-economy, fallbacks, research quality, anti-patterns, definition-of-done); section numbering fixed
- architecture repository tree reconciled with the actual tree (lifecycle, visual-genome, taste, capabilities README/recovery-matrix, gate/motion schemas); tree is now machine-verified
- completed thin provider cards (font-metadata, approved-image-generator, host-browser, project-runtime, internal-design-system, rendered-prototype, approved-image-search, web-retrieval, agent-browser, playwright) with full compact contracts
- eval IDs normalized to `<class>-<NNN>` with contiguous numbering and legacyId traceability
- added the MAGDY POS regression benchmark package required by architecture §56, and `portfolio` to the generalization matrix required by §44.6
- new `scripts/validate-reconciliation.mjs` (R02–R16 regression suite) and extended schema/manifest/checkpoint/final audits; fixed stale clean-benchmark expectation

### 1.2.3 (internal)
- final full-content forensic audit completed
- aligned capability IDs with the capability schema contract
- persisted human-gate state in canonical design state
- aligned provider/source routing and task-fit selection precedence
- strengthened Stitch/Figma provider guidance and asset provenance contracts
- hardened checkpoint, schema, benchmark-disclosure, and regression checks
- removed unused duplicate provider cards to reduce routing ambiguity


### 1.2.1 (internal)

- audited the complete skill against architecture/contracts and prior v7 requirements
- fixed progressive-disclosure duplicates and source/provider documentation drift
- aligned capability/review schemas with runtime registries
- strengthened provider recovery/setup paths and native-canvas preference
- added direct source homepages for efficient routing

### 1.2.0 (internal)

Full architecture reconciliation after audit.

- reconciled architecture with implementation and checkpoint count (CP0–CP12)
- restored high-value v7 creative domains and craft guidance as on-demand packs
- added explicit design-system, visual-generation, implementation, and motion-implementation capabilities
- added accessibility, observability, reasoning-routing, security, handoff, quality-rubric, and approval contracts
- added four-file checkpoint packs and stress/release reviews
- strengthened schema/registry drift checks and behavioral fixtures
- fixed benchmark forbidden-claim validation and package metadata/version consistency

### 1.1.0 (internal)

Checkpoint-complete hardened release candidate.

- exact-operation capability probing
- richer capability/source registries
- explicit recovery and autonomy semantics
- compact context/tool-loading guidance
- current Figma MCP capability notes
- provider-verified visual generation guidance
- 11 checkpoint review artifacts
- clean-project benchmark for Rosewood Museum

### 1.0.0 (internal)

First architecture-aligned implementation of `design-director`.

## CP11 — Stress Test

- Added contract-level stress suite for provider failures, stale/conflicting evidence, malformed input, missing assets, RTL/localization, long sessions, concurrency, budget exhaustion, and approved-artifact safety.
- Added explicit live-stress `NOT_RUN` disclosure; no provider or runtime performance claims are inferred from offline fixtures.


### CP29 Package System Binding

- added optional `systemVersion`, `systemProofRef`, and `systemGovernanceRef` to the Design Package `designSystem` record so package and handoff can identify the system version and proof state
- validates reference resolution, version agreement, an approved system naming a proven proof for the same version, and no draft, deprecated, retired, or ungoverned system in a final package
- omitting the fields keeps existing packages valid; the CP19 systemization gate is unchanged

### CP28 System Proof and Governance Contracts

- added an optional System Proof record that links requirements for tokens, components, patterns, themes, and states to rendered evidence bound through render attestation and to existing Whole-Page Review, Craft Floor, Site Review, and package-integrity results
- added an optional System Governance record for version lifecycle, provenance, compatibility, deprecation, migration, consumer usage, and drift classification that extends `qa/drift.md`
- schema validation alone is never proof; partial and unproven outcomes stay honest
- no duplicate drift engine and no new SKILL.md disclosure

### CP27 System Relationship Modes and Contract Strengthening

- added optional system relationship modes `ADOPT`, `EXTEND`, `EVOLVE`, `NEW_DIRECTION`, `REPLACE`, and `PARALLEL`; `MIGRATE` is a plan, not a mode
- strengthened the existing design-system schema with optional token layers and alias lineage, component contracts, pattern contracts, and version and compatibility metadata, with negative compatibility fixtures
- no new compiler; direction-first compilation and existing gates are preserved

### CP26 System Source Intake Contracts

- added an optional, semantic System Source Intake record: source types, inspection status, stance and freshness, per-category authority, facts with observations, conflicts, and unresolved questions
- validates unavailable sources inferred as inspected, unrecorded conflicts, authority violations, stale documentation, and universal hierarchies; provider names are rejected in the schema
- does not duplicate Reference Intelligence, and does not compile or redesign a system

### CP25 Content and Entity Model Contracts

- added an optional, semantic Content and Entity Model: entities, attributes, relationships with cardinality, collection and detail views, and references from screens, journeys, and patterns
- validates broken relationships, missing required attributes, orphaned entities, and unsupported activation; lifecycle and localization appear only when relevant
- does not duplicate a database schema or CMS configuration; a simple single-entity product fixture intentionally omits activation

### CP24 User Journey, Task Flow, and Screen Map Contracts

- added an optional, authored journey and Screen Map record: roles and jobs, journeys with branch, failure, and recovery paths, and screens
- validates unresolved endpoints, orphan steps and screens, missing critical coverage, missing recovery coverage, and broken job-to-screen traceability
- optional link to the Information Architecture record keeps route ids and role visibility consistent; single-screen work does not activate it
- kept authored journey intent separate from post-hoc Site Review evidence

### CP23 Information Architecture and Navigation Contracts

- added an optional, authored Information Architecture and Navigation record: node hierarchy with stable ids, roles, navigation models, and cross links
- activation is complexity-driven and checked against the declared structure; single-screen work does not activate it
- added deterministic validation for hierarchy, navigation consistency, role visibility, and per-role reachability, with three positive and twenty-one negative fixtures
- kept authored intent separate from Site Review and UX Judge findings

### CP22 Interaction Resilience Contracts

- added an optional recovery and accessibility subcontract that references Interaction Contract state and transition ids
- recovery: state coverage, failure transitions, retry, cancel, exit, and idempotency expectations for asynchronous operations
- accessibility: accessible name and role, keyboard, focus, and announcement behavior, with reduced-motion links to the Motion Contract
- added deterministic validation and three positive and sixteen negative fixtures; no new SKILL.md disclosure line

### CP21 Interaction State, Event, and Transition Contracts

- added an optional Interaction Contract for component and flow behavior: states, typed events, guards, effects, and transitions
- kept behavior separate from the visual Motion Contract; motion may only reference an existing behavioral transition
- added deterministic validation for duplicate or unreachable states, undefined events, invalid endpoints, contradictory transitions, dead ends, and missing feedback, cancel, or undo paths
- added three positive and nineteen negative fixtures

### CP20 Site Review + Browser Evidence

- added optional evidence-bound Site Review across declared pages, viewports, and safe user journeys
- distinguished live browser inspection from screenshot-only and static-source review
- added a canonical Reference Intake precedence so external research is optional and user references remain primary
- added deterministic semantic validation for responsive coverage, evidence lineage, journey claims, and review disposition
