# DESIGN-DIRECTOR-ARCHITECTURE.md

**Project:** `design-director`
**Architecture version:** `2.1.0`
**Status:** CP29 development head reconciled against the v2.0.1 release baseline; CP13–CP29 are post-release hardening; v1 contracts remain regression baseline; live provider/runtime evidence is still host-specific and not fabricated
**Scope:** Autonomous, adaptive design intelligence for product/UI/web/brand/creative/3D/motion experiences
**Supersedes:** `aos-design-intelligence` v7 architecture as the implementation target; v7 remains regression/reference material.

---

## 0. Executive Decision

`design-director` is not a large design manual and not a collection of MCP integrations.

It is an **adaptive Design Director** that converts minimal user intent into a researched, art-directed, visually generated, critiqued, and validated design outcome while minimizing unnecessary context, tool calls, research, screenshots, and iterations.

The architecture is built around seven non-negotiable principles:

1. **Minimum Sufficient Workflow** — use the smallest process that can reach the required quality.
2. **Capability-first routing** — ask what capability is needed, then select a provider/tool.
3. **Progressive disclosure** — do not expose or load detailed tool/skill knowledge until it is needed.
4. **Evidence-to-decision continuity** — research must produce decisions, not reports for their own sake.
5. **Visual Knowledge continuity** — material visual research must become portable evidence, visual genomes, and synthesis inputs rather than a screenshot/link dump.
6. **Design claims must be verified against the rendered artifact** — never trust rationale alone.
7. **Graceful recovery** — missing, broken, unauthenticated, quota-limited, or paid capabilities trigger a bounded recovery path instead of silent skipping or uncontrolled side effects.

The architecture intentionally keeps the core small and pushes specialized behavior into dynamically loaded capability packs.

> **Audience:** this is the maintainer and technical-contributor reference for the canonical design contracts. It is not an installation guide or a required reading path for users; start with the repository [README](README.md) and [documentation guide](docs/README.md).

### CP2 Capability-Layer Amendment

The capability layer is now canonicalized around semantic media-agnostic needs:

```text
visual_workbench
visual_artifact_generation
visual_inspection
procedural_visual_generation
vector_artifact_generation
motion_artifact_generation
3d_artifact_generation
```

`visual_canvas` and `visual_generation` are legacy v1 names removed from active capability authority after CP2. `implementation` and `motion_implementation` are also removed from active Design Director capability authority.

A capability may be recognized before an execution provider exists. In that case the broker returns an explicit capability gap and may produce specification-only output when the task permits. The system must never manufacture provider evidence or silently substitute project HTML for creative exploration.

Frontend implementation is outside the Design Director. The terminal design state is `Design Package → implementation_handoff`.

---

# 1. Mission

## 1.1 Primary mission

> Turn a short product/design request into a coherent, distinctive, implementation-ready digital experience with minimal required user input and minimal unnecessary agent work.

## 1.2 Desired user experience

A user should be able to say something as small as:

> “Design a premium restaurant POS.”

or:

> “Create a distinctive landing page for my SaaS.”

and `design-director` should infer the missing design context, discover the capabilities it actually needs, research only material uncertainties, formulate a coherent visual thesis, generate/inspect/refine the design, and stop at the right human gate.

## 1.3 What the skill owns

`design-director` owns:

- design reasoning
- product/design intent inference
- adaptive design planning
- design-specific research planning
- source selection
- evidence synthesis
- art direction
- visual language
- typography direction
- asset direction
- motion direction
- visual generation orchestration
- design critique
- experience critique
- design-system intent
- design handoff
- design-specific validation strategy

## 1.4 What the skill does not own

The host runtime owns:

- model selection and billing
- global tool permissions
- credential storage
- account provisioning
- OS security
- arbitrary destructive operations
- global task state/governance
- repository governance outside the design domain
- external payment/subscription actions

`design-director` must use host contracts when those are available instead of recreating them.

---

# 2. Lessons Carried Forward from v7

v7 is not discarded. It becomes reference/regression material.

## 2.1 Preserve

- evidence-backed visual research
- explicit reference roles
- freshness awareness
- diversity/deduplication controls
- visual inspection before strong visual claims
- typography intelligence
- asset provenance
- motion purpose / reduced-motion handling
- section and state contracts
- rendered experience critique
- cost-aware browser QA
- human gates for identity-defining decisions
- adapters/ports where provider portability is valuable

## 2.2 Retire or redesign

### Retire as a default

- mandatory full lifecycle execution
- deep research as the normal path
- fixed large candidate funnels
- HTML anchors as the default visual exploration surface
- Playwright as a creative exploration substitute
- optional-tool language that does not influence routing
- generic “search everything” research
- single universal design score
- arbitrary visual rules treated as proof of quality
- provider-specific logic embedded in the core

### Redesign

- research → evidence → decision
- capability discovery
- recovery/provisioning
- context management
- visual generation
- visual critique
- adaptive complexity
- design memory
- behavioral evaluation

---

# 3. Architectural Model

Design Director is a single installable Skill with distinct authority layers. The diagram below shows ownership and dependencies, not workflow order. The sole canonical workflow sequence and its conditional branches live in `core/lifecycle.md`.

```text
USER INTENT
    |
    v
ENTRY SKILL — ROLE, HARD BOUNDARIES, ROUTING
    |
    +--------------------+---------------------+
    |                    |                     |
    v                    v                     v
OPERATION AUTHORITY   TASK / OUTPUT         DOMAIN AUTHORITY
operations registry   classification        domain routing
    |                    |                     |
    +--------------------+---------------------+
                         |
                         v
                CANONICAL LIFECYCLE
                 core/lifecycle.md
                         |
             +-----------+-----------+
             |                       |
             v                       v
      MODULE INDEX / RESOLVER   CANONICAL CONTRACTS
      selected guidance IDs    schemas, registries,
      reasons and load plan     templates, validators
             |                       |
             +-----------+-----------+
                         |
                         v
                CAPABILITY BROKER
                exact provider operation
                         |
                         v
              OBSERVED ARTIFACT / EVIDENCE
                         |
                         v
             STATE, GATES, PACKAGE, HANDOFF
```

Operation Intent selects the relevant subgraph but does not determine task class, reconstruction/inference mode, or output class. The canonical registry is `registries/operations.json`, the record contract is `schemas/operation-intent.schema.json`, and the resolution policy is `core/operation-routing.md`. CRITIQUE and AUDIT do not authorize edits; AUDIT records its declared checks in the Audit Coverage Ledger (`schemas/audit-coverage.schema.json`, `qa/audit-coverage.md`).

The lifecycle is a **dynamic graph**, not a mandatory checklist. This architecture document describes layer boundaries and contract ownership; it does not define another workflow order.

---

# 4. Core Mental Model

The system has four distinct layers.

## 4.1 Design Director

The reasoning layer.

It decides:

- what the task actually is
- what is known
- what is uncertain
- which uncertainties matter
- which capabilities are useful
- when research is sufficient
- what the visual thesis should be
- whether the current result passes
- whether to refine, reopen, or stop

## 4.2 Capabilities

Reusable abilities exposed by tools/providers:

- research
- browser inspection
- visual canvas
- typography
- motion
- assets
- image generation
- design-system operations
- rendered QA

## 4.3 Providers

Implementations of capabilities:

- Visual Research MCP
- SearXNG
- Firecrawl/other web retrieval providers
- `agent-browser`
- Stitch
- Figma
- 60fps
- motion references
- typography sources
- image generation providers
- Playwright

Providers are replaceable.

## 4.4 State

The durable representation of:

- goal
- constraints
- evidence
- decisions
- selected direction
- rejected directions
- capability state
- gates
- current phase
- next action

State is more important than raw history.

---

# 5. Minimal Core

`SKILL.md` must remain small.

It should contain only:

- mission
- authority boundary
- core decision rules
- adaptive lifecycle
- capability discovery rules
- recovery policy summary
- context economy summary
- human gate summary
- links to deeper modules

Everything else belongs in progressive-disclosure modules.

The core must never contain exhaustive schemas or provider-specific tool documentation.

---

# 6. Adaptive Complexity

Every task receives a task class.

```text
TRIVIAL
SIMPLE
STANDARD
COMPLEX
EXPLORATORY
```

## 6.1 Class boundaries

The examples below describe the amount of work that may be justified, not an ordered workflow. `core/task-classification.md` owns the class vocabulary; `core/lifecycle.md` owns the canonical path and branch conditions.

### TRIVIAL

“Make this button smaller.”

Use a direct edit and a targeted visual check. Do not open the Design Program, research, creative exploration, or broad QA unless new evidence changes the task class or scope.

### SIMPLE

“Create a basic marketing landing page.”

Keep discovery and execution narrow. Add research only for a material uncertainty; add review proportional to the requested outcome.

### STANDARD

“Design a professional SaaS dashboard.”

Use the preflight and Design Program needed to establish product truth, hierarchy, data/interaction requirements, and the intended deliverable. Add only the relevant UI, visualization, responsive, and QA contracts.

### COMPLEX

“Design a full restaurant POS product.”

Deeper product/UX architecture, domain research, content/entity modeling, interaction resilience, visual direction, and multi-lens QA may be justified by the scope and risks.

### EXPLORATORY

“Create something radically different from current SaaS patterns.”

A broader creative territory search, multiple materially distinct concepts, and comparative critique may be justified by novelty and explicit intent.

## 6.2 Principle

Complexity is earned by uncertainty, novelty, risk, or explicit user intent. It is never added because the system happens to have the capability.

---

# 7. Preflight Contract

Before substantive design work, the director builds a compact preflight state.

```yaml
preflight:
  taskClass:
  operationIntentId:
  requestedOperation:
  operationIntentSource:
  operationIntentStatus:
  product:
  surface:
  platform:
  audience:
  primaryJob:
  knowns: []
  importantUnknowns: []
  requiredCapabilities: []
  optionalCapabilities: []
  providerStates: []
  budgetMode:
  humanGateNeeded: false
  blockers: []
  nextAction:
```

Field identity is canonical in `schemas/preflight.schema.json`, mirrored in `core/preflight.md` and the SKILL preflight summary; the reconciliation audit fails on drift.

## 7.1 Preflight must not become a questionnaire

Infer everything reasonably inferable.

Ask the user only when:

- ambiguity materially changes the design
- the choice is brand/identity defining
- legal/commercial facts are needed
- a blocked external capability requires a human action
- the user explicitly controls the decision

## 7.2 Task modes: reconstruction vs design inference

Exact reconstruction and design inference are different tasks with different validity rules, so reference-driven and responsive-behavior work resolves an explicit task mode in the canonical responsive-inference record (`schemas/responsive-inference.schema.json`, guidance `core/responsive-inference.md`, gate `scripts/validate-responsive-inference.mjs`, suite row `responsive-inference-contract`). `RECONSTRUCTION` permits literal coordinate matching against a declared, evidenced reconstruction target (benchmark B1 territory). `DESIGN_INFERENCE` must record transformation rules in all nine categories — container behavior, grid layout, type scale, spacing scale, breakpoint hypotheses, image behavior, navigation transformation, card/list transformation, mobile hierarchy — each grounded, and each rule stays a `HYPOTHESIS` until verified against multiple viewport evidence points at two or more distinct widths (`VERIFIED`). The phase's critical invariant is enforced by the gate: a design-inference record that simply copies one reference width and scales every coordinate proportionally is a trace, not inference, and is blocked. The task mode is a separate axis from the task class (`core/task-classification.md` keeps owning class vocabulary), does not replace or overwrite `qa/responsive.md` (the QA stress checklist) or the composition record's `responsiveIntent` field (PHASE-05 composition evidence), and carries no score. B2 benchmark runs consume `DESIGN_INFERENCE` records.

---

# 8. Capability Model

Capabilities are semantic needs; providers are implementations.

## 8.1 Required fields

```yaml
capability:
  id:
  category:
  purpose:
  triggers:
  providers:
  prerequisites:
  permissions:
  auth:
  costClass:
  fallback:
  recovery:
```

## 8.2 Active capability families (CP2 canonical)

```text
research
browser_recon
visual_workbench
visual_artifact_generation
visual_inspection
procedural_visual_generation
vector_artifact_generation
motion_artifact_generation
3d_artifact_generation
asset_research
asset_generation
typography_research
motion_research
design_system
visual_qa
ux_qa
```

## 8.3 No tool names in core decisions

The core reasons in capabilities:

```text
need: visual_workbench
```

not:

```text
must_use_stitch
```

Provider choice happens after capability resolution.

## 8.4 Capability escalation

When a needed capability is unavailable, the workflow records a semantic capability requirement in the canonical capability-requirement record (`schemas/capability-requirement.schema.json`, guidance `core/capability-escalation.md`, gate `scripts/validate-capability-escalation.mjs`, suite row `capability-escalation-contract`) instead of silently degrading quality. The record declares: the `capability` (a semantic id from `registries/capabilities.json` — never a provider or tool name), `importance` (`REQUIRED` | `PREFERRED` | `OPTIONAL`), `reason` and `outputDependency`, `currentAvailability` (the provider-state vocabulary plus `UNKNOWN`), `availabilityProvenance` (`HOST_CATALOG` or `PROVIDER_PROBE` with evidence, or `UNKNOWN` — unknown is recorded as unknown, never assumed), `fallbackClass` (`PRESERVES_QUALITY_CLASS` | `DEGRADED_WITH_DECLARED_LOSS` | `NO_FALLBACK`), `qualityImpact`, and `escalation.eligibility`.

The phase's critical invariant is enforced by the gate: a `REQUIRED` capability that is not available must escalate — the resolver asks the host catalog for real availability/catalog data and never fabricates a better model, provider, tool, quota, or credential state; silent degradation (no escalation path, an asserted no-impact, or a claimed quality-preserving fallback) is blocked. User control is explicit at the escalation outcome (`SWITCH` | `CONTINUE` | `FALLBACK` | `PAUSE` | `STOP`). Escalation routes through `capabilities/broker.md` and `capabilities/recovery.md` — it does not replace or overwrite them — and single-model execution remains valid when the current model meets the required quality.

## 8.5 Model handoff

When the workflow must move from one model to another, it records the canonical model-handoff checkpoint (`schemas/model-handoff.schema.json`, guidance `core/model-handoff.md`, gate `scripts/validate-model-handoff.mjs`, suite row `model-handoff-contract`) so the transition preserves state, artifacts, and phase position. The record carries the checkpoint identity/version and the durable `stateRef` it preserves, the handoff reason (`ESCALATION_SWITCH` | `CAPABILITY_LIMIT` | `CONTEXT_LIMIT` | `SESSION_BOUNDARY` | `HOST_DIRECTED` | `USER_REQUESTED`), a `stateSnapshot` (current phase, task/output class, Visual World, identity/territory decisions, creative search candidates and the selected concept, asset plan, North-Star references, QA findings, gate state, evaluation results, decisions, open questions, evidence references, and pending recovery/escalation records), a per-section `completeness` declaration (`PRESERVED` | `ABSENT_JUSTIFIED`), semantic `requiredModelCharacteristics` (capability ids from `registries/capabilities.json` — never a provider or model name), a `resumePoint`, and a `disposition` (`READY` | `BLOCKED`).

The phase's critical invariant is enforced by the gate: a `READY` handoff requires complete preserved state — an unpreserved section, an unjustified absence, or a declared-absent section that actually has refs blocks the checkpoint; if state/evidence cannot be preserved the handoff is `BLOCKED` and is not a resume authority. The destination model must resume from the checkpoint — a record describing the transition as reconstructing the history from memory is a silent workflow restart and is blocked. The handoff consumes capability escalation (§8.4) and never re-declares capability availability; the host owns model availability and selection; a model switch is not independent review (the §8.6 reviewer-independence semantics stay distinct); and the handoff acquires no finish-eligibility, quality-scoring, asset-lifecycle, or render-attestation ownership. It reuses the resume-point infrastructure (`core/state.md`, the `HANDOFF` packet type in `core/context-packets.md`, and `statePreservation` in `schemas/recovery-record.schema.json`) and stays distinct from the CP9 design→implementation handoff (`schemas/handoff-record.schema.json`).

## 8.6 Independent review

Reviewer identity is a separate axis from the CP18-era isolation modes: the mode says how the review context was isolated, the identity (`reviewerIdentity` on the canonical review record `schemas/review.schema.json`) says what authority performed the review — `INDEPENDENT_REVIEWER` (creator and reviewer are distinct model/session authorities, declared through two distinct opaque `creatorRef`/`reviewerRef` authority ids), `SAME_MODEL_REVIEW` (the same model performed the review), or `HUMAN_REVIEW` (a human provided the required judgment). Every review also declares whether its evidence class requires independence and the `confidence` (`FULL` | `REDUCED`) of the outcome.

The phase's critical invariant is enforced by the gate (`scripts/validate-independent-review.mjs`, suite row `independent-review-contract`): when independence is required but a same-model review was used, the result can never pass as independent evidence — the record must declare `handling` (`ESCALATE` asks the host for a distinct reviewer, `GATE` routes the result behind the human gate, `REDUCED_CONFIDENCE` lowers the outcome's confidence) and carry `REDUCED` confidence, and a same-model review can never carry a `separate-agent` mode. Reviewer availability and selection are host-owned: authority references are opaque ids, provider/model vocabulary is a contract failure, and an `ESCALATE` handling asks the host — it never asserts reviewer/model availability inside the record. Independence comes from the distinct authority assessing the declared reviewed artifacts (`generatorRationaleExcluded` stays `true`; reliance on generator rationale as reviewer evidence is blocked; findings must cite the bound artifact refs) — never from a model switch: the §8.5 handoff preserves continuity and is not an independent assessment, and a review claiming independence because of a switch is blocked. The review is assessment-only: it consumes state/artifacts/evidence with provenance preserved and acquires no capability-availability, model-selection, finish-eligibility, asset-lifecycle, or render-attestation ownership.

---

# 9. Provider State Model

Every provider can be in one of these states:

```text
AVAILABLE
READ_ONLY
UNAVAILABLE
MISCONFIGURED
AUTH_REQUIRED
PERMISSION_REQUIRED
QUOTA_LIMITED
INSTALLABLE
STARTABLE
PAID_REQUIRED
UNSUPPORTED
TEMPORARILY_FAILED
```

“Installed” or “connected” alone is never treated as equivalent to “capability available”.

Example:

```yaml
figma:
  connected: true
  read: true
  write: false
  canvas: false
  reason: full_seat_required_for_write
```

The resolver evaluates the capability actually required, not the provider name.

---

# 10. Capability Recovery / Provisioning

Missing or broken capabilities must not silently disappear.

## 10.1 Recovery ladder

```text
1. Use current available provider
2. Retry once when transient failure is plausible
3. Reconnect / refresh safe connection
4. Try alternate interface
5. Try alternate provider
6. Perform policy-approved local repair
7. Ask human for approval/action
8. Gracefully stop or continue with an explicit reduced-capability state
```

## 10.2 Side-effect policy

### Auto-safe by default

- read-only inspection
- health checks
- querying configured services
- using existing project dependencies
- deterministic validation

### Ask before action

- installing a new MCP
- installing a system dependency
- starting a service that is not already configured for auto-start
- creating an external account
- OAuth/authentication
- modifying global configuration
- paid subscriptions/upgrades
- destructive repair

### Never autonomous

- bypassing authentication
- acquiring/payment for paid services
- using secrets from unapproved sources
- destructive external actions outside approved scope

## 10.3 Example: SearXNG

If SearXNG is configured but down:

```text
health check
→ diagnose
→ if safe auto-start policy applies: start
→ verify
→ if failed: attempt approved fallback
```

If it is not installed:

```text
identify installability
→ determine whether current policy permits install
→ otherwise ask human
```

The director may choose a web fallback instead of installation when that is sufficient for the current task.

## 10.4 Example: 60fps

If motion research is material and 60fps is unavailable:

```text
probe 60fps
→ try direct/browser source if valid
→ use another approved motion source if equivalent
→ if provider is paid/auth-gated and uniquely valuable: ask human
→ never silently claim motion research was completed without evidence
```

## 10.5 Example: Figma

If Figma is not connected:

- determine whether Figma write capability is actually required
- if Stitch can satisfy exploration, use Stitch
- if Figma is required for editable delivery and authentication/seat is missing, surface the exact blocker
- never pretend a PNG is equivalent to an editable Figma file

---

# 11. Provider Selection Policy

Provider selection is based on:

```text
exact capability + task fit
× availability
× quality potential
× context/setup cost
× latency
× permission/risk
× quota/cost
```

Do not use a mathematical score in user-facing output by default; it is an internal decision heuristic.

## 11.1 Visual Workbench / Artifact Generation

```text
visual_workbench = editable/spatial visual workspace capability
visual_artifact_generation = full visual artifact generation capability
visual_inspection = artifact evidence capture/retrieval/comparison
```

`visual_workbench` is not a provider alias and does not imply implementation. `visual_artifact_generation` may use a workbench, image generator, structured design provider, or explicit render degradation when the task permits. `visual_inspection` supplies artifact evidence; judgment remains with the evaluation layer.

A provider is preferred because of the exact operation and task fit, not because it is configured or fashionable.

---

# 12. Tool Loading / Progressive Disclosure

Use one primary level of progressive disclosure:

```text
SKILL metadata
  ↓
relevant capability pack
  ↓
provider/tool details
```

Do not construct deep nested discovery chains.

If the host/runtime supports native Tool Search or deferred loading, use it.

If not, the skill uses compact capability manifests and loads only the relevant module.

## 12.1 Tool-load rules

Never preload all MCP definitions.

Never preload all reference files.

Never preload all design domains.

Never preload all source metadata.

Only load what the active task requires.

---

# 13. Context Economy

Raw history is not the source of truth.

The director works primarily from a compact state.

## 13.1 Canonical working state

```yaml
state:
  goal:
  constraints: []
  knowns: []
  openQuestions: []
  evidence: []
  decisions: []
  approvedDecisions: []
  rejectedDirections: []
  selectedDirection:
  activeCapabilities: []
  activeProviders: []
  gates: []
  currentPhase:
  budget:
  blockers: []
  nextAction:
  designPackageId:
  designPackageStatus:
  handoffStatus:
  transitionHistory: []
  evaluationStatus:
  evaluationReviewId:
  evaluationJudgeResultIds: []
  evaluationCalibrationRefs: []
  evaluationRequiredJudgeLenses: []
  evaluationDecision:
```

Field identity is canonical in `schemas/design-state.schema.json` (camelCase serialization) and mirrored in `core/state.md` and `templates/state.json`.

## 13.2 What must survive compaction

Always preserve:

- user constraints
- factual product truth
- approved decisions
- selected direction
- rejected directions that constrain future work
- critical evidence references
- unresolved material questions
- technical constraints
- active blockers

## 13.3 What may be summarized/discarded

- duplicated search results
- repeated tool outputs
- raw HTML that has already been distilled
- unchanged screenshots
- intermediate reasoning that has been externalized into a decision/evidence artifact
- obsolete failed attempts

## 13.4 Context compaction rule

After a significant phase boundary:

```text
raw interactions
→ distilled evidence/decisions/state
→ future work uses state
```

Do not repeatedly feed the same raw evidence into later phases.

---

# 14. Research Intelligence

Research exists to reduce material design uncertainty.

## 14.1 Research decision

Before searching, answer:

```text
What design question is currently uncertain?
Can the uncertainty materially change the design?
Can the question be answered from existing project evidence/memory?
```

If the answer is no:

**Do not search.**

## 14.2 Research pipeline

```text
question
→ source selection
→ retrieval
→ dedupe
→ relevance filter
→ visual inspection when needed
→ evidence extraction
→ design implication
→ decision
```

Research without a downstream decision is suspect.

## 14.3 Source strategy

Use:

```text
curated sources first
→ open web if insufficient
```

Never use a hard whitelist that prevents discovery of genuinely useful new sources.

## 14.4 Source registry roles

Initial registry should be role-based and small.

### Product UX

- Mobbin
- Refero
- Page Flows
- SaaSUI

### High-end web / art direction

- Godly
- SiteInspire
- Land-book
- Recent.design
- Awwwards

### Section/layout

- Jiro

### Conversion

- CTA.gallery

### Navigation

- Navbar.gallery

### Motion

- 60fps.design
- Motionographer

### Typography

- Typewolf
- Fonts In Use

### Mobile / experimental

- Loadmo.re

### SaaS / product marketing

- SaaSFrame

### Creative coding / experimental interaction

- Codrops

### Social/brand visual language

- Posts.design

The registry is advisory routing metadata, not a mandatory visit list.

---

# 15. Research Budget

Use adaptive modes, not mandatory research depth.

## 15.1 FAST

Typical upper bounds:

```text
search ceiling: 2
candidate evidence: up to 6
inspection ceiling: 3
visual generations: up to 1
refinement rounds: up to 1
```

## 15.2 STANDARD

```text
search ceiling: 4
candidate evidence: up to 10
inspection ceiling: 6
visual directions: up to 3
refinement rounds: up to 2
```

## 15.3 DEEP

```text
search ceiling: 8
candidate evidence: up to 16
inspection ceiling: 12
visual directions: up to 4
refinement rounds: up to 3
```

These are **default ceilings**, not targets or minimum quotas. A task may use fewer searches, inspections, candidates, generations, directions, or refinement rounds — including zero searches — when evidence already resolves the decision. This section is the canonical source for budget numbers; `policies/budgets.md` and `research/budget.md` mirror it and the reconciliation audit fails on any drift.

The system should stop earlier when evidence is sufficient.

## 15.4 Marginal-value stop rule

Stop research when one or more is true:

- the research question is answered
- new sources largely repeat existing evidence
- the next source is unlikely to change the direction
- remaining uncertainty is low-impact
- the budget ceiling is reached without evidence of increasing value

If new evidence materially conflicts with the current direction, reopen the relevant decision instead of blindly adding more research.

---

# 16. Research and Visual Knowledge

Research is a bounded decision-support pipeline.

```text
question
→ source-role routing
→ focused inspection
→ visual evidence
→ decomposition
→ visual genome
→ reference synthesis
→ reference board
→ decision impact
```

The canonical durable outputs are:

```text
Evidence
Visual Evidence
Visual Genome
Reference Board
Decision Impact
```

## 16.1 Research is not a browsing quota

Research depth is selected by uncertainty and decision value. The system stops early when evidence is sufficient and does not chase a fixed candidate count.

## 16.2 Visual evidence contract

Material visual claims preserve:

```text
source
inspection mode
artifact locator
exact or approximate region
observation
context
confidence
```

## 16.3 Visual Genome

Visual Genome extracts portable characteristics:

```text
composition
focal structure
hierarchy
scale relationships
typography
color relationships
shape language
surface/material
imagery
navigation
interaction
motion
depth/3D
density/rhythm
responsive behavior
accessibility behavior
production constraints
signature
```

The genome must identify transferable principles separately from non-transferable identity.

## 16.4.1 Reference Intelligence

Material visual references use an explicit reference mode:

```text
PRESERVE | EVOLVE | REINVENT
```

`schemas/reference-analysis.schema.json` is the canonical identity-analysis contract. It records identity anchors and their explicit treatment:

```text
KEEP | DEVELOP | REJECT | INVENT
```

`schemas/reference-fidelity.schema.json` evaluates the actual downstream subject against those anchors. Fidelity is not inferred from the reference description. `PRESERVE` protects core anchors; `EVOLVE` permits controlled development; `REINVENT` permits departure only when the departure is explicit and evidenced. Material rejection/invention of identity-defining anchors requires a gate reference under CP13.

Identity is not territory. The identity anchors constrain what must stay recognizably related to the reference; the `creativeTerritory` object in the same analysis (`permittedExplorationSpace`, `novelMetaphors`, `alternateSpatialGrammars`, `imageryMaterialDirections`, `signatureOpportunities`) records the permitted visual exploration space: novel metaphors, alternate spatial grammars, imagery/material directions, and signature opportunities. `PRESERVE`, `EVOLVE`, and `REINVENT` all require a recorded territory — identity constraints must never collapse the reference into the full design solution, and `EVOLVE` must be able to preserve identity while changing non-identity territory. The reference-fidelity contract may record `territoryConformance` for the downstream subject (required for an `EVOLVE` PASS with evidence); territory ownership stays with the analysis. Enforcement: `scripts/validate-cp15-reference-intelligence.mjs`.

## 16.4 Reference synthesis

References are combined by role. One reference may inform typography while another informs composition or motion. The result must be a project-specific synthesis, not a replica of one source.

## 16.5 Reference board

A reference board is a compact comparison set tied to active questions. It should contain only decision-relevant evidence and may contain fewer references when the questions are fully answered.

## 16.6 Independence and conflict

Multiple captures from one source family do not count as independent confirmation. Material conflicts are retained and resolved through role, context, evidence quality, and freshness comparison.

## 16.7 User-provided references

Relevant user-provided references are inspected before seeking redundant external examples. External research extends the evidence base only where uncertainty remains. When no usable reference is available and a non-trivial visual direction remains materially unresolved, the Director asks one concise reference-intake question offering user references, agent-led research, or an original direction. It does not ask when the user has already supplied references, explicitly requested research, or sufficiently specified a direct task.

## 16.8 Canonical evidence example

The generic Evidence contract remains canonical in `schemas/evidence.schema.json`. Visual Evidence extends the same research discipline with inspectable visual provenance.

```yaml
evidence:
  question:
  source:
  sourceRole: []
  pattern:
  strengths: []
  risks: []
  whyItWorks:
  portablePrinciples: []
  contextLimits: []
  visualEvidence:
  confidence:
  freshness:
  decisionImpact:
```

# 17. Design Intent Schema

```yaml
design_intent:
  product:
  audience:
  primaryJob:
  secondaryJobs: []
  surface:
  platform:
  context:
  interactionDensity:
  informationDensity:
  emotionalGoal:
  brandTraits: []
  constraints: []
  successCriteria: []
  unknowns: []
```

Intent is the bridge between user language and design decisions.

---

# 18. Art Direction / Creative Synthesis

Art Direction is the canonical creative reasoning layer between Visual Knowledge / Reference Intelligence and visual execution. `core/lifecycle.md` owns the sole authoritative phase order; this architecture chapter owns the contracts and quality constraints for the art-direction artifacts.

## 18.1 Workflow ownership

`core/lifecycle.md` is the single source of truth for the canonical creative sequence, phase order, and conditional entry criteria. This chapter defines the artifacts, responsibilities, and quality constraints for art direction; its subsections are contract guidance, not an alternate workflow.

For phase order, optional-phase conditions, and the TRIVIAL/direct-edit branch, consult `core/lifecycle.md`. Do not copy its sequence into this document or into other always-loaded entry guidance.

## 18.2 Visual Thesis

The Visual Thesis is the concise organizing idea that explains why the design should look and behave as it does.

A valid thesis must be:

- project-specific
- visually expressible
- strong enough to reject plausible alternatives
- traceable to product truth and/or explicit creative inference

## 18.3 Creative Brief

Canonical artifact:

```text
schemas/creative-brief.schema.json
```

It captures:

```text
core message
emotional target
product character
visual metaphor
hero idea
composition strategy
hierarchy strategy
density strategy
typography voice
color strategy
surface language
imagery language
signature moment
anti-patterns
evidence references
inference basis
constraints
```

The Creative Brief is not a provider prompt and does not contain implementation code.

## 18.4 Visual Concepts

Canonical artifact:

```text
schemas/visual-concept.schema.json
```

A Visual Concept is a concrete creative hypothesis derived from the Creative Brief.

When multiple concepts are justified, they must differ materially in:

- composition
- visual metaphor
- hierarchy
- density
- typography voice
- imagery behavior
- interaction character
- motion character
- spatial strategy
- signature
- medium direction

Changing only color, font, radius, shadow, or minor spacing does not count.

## 18.5 Anti-generic gate

Before a concept enters generation, record:

1. likely generic AI/default solution
2. deliberate creative move that rejects the default
3. signature moment

A concept that cannot answer those three questions is not ready.

## 18.6 Evidence / inference / hypothesis boundary

Creative synthesis must distinguish:

```text
OBSERVED
INFERRED
HYPOTHESIZED
```

Hypotheses are expected in art direction. They are not evidence until an artifact or further research supports them.

## 18.7 Legacy direction compatibility

The former `direction` schema/templates remain compatibility surfaces during migration only.

They are not the v2 source of truth.

The v2 canonical creative hierarchy is:

```text
Creative Brief
→ Visual Concept
→ CDIR
```

Implementation implications belong to handoff, not to art-direction authority.

## 18.8 Visual World

Canonical artifact:

```text
schemas/visual-world.schema.json
```

Guidance: `creative/visual-world.md`. Enforcement: `scripts/validate-visual-world.mjs` (suite row `visual-world-contract`).

The Visual World is the subject-grounded creative-world layer between the Design Program and the Creative Brief. It records:

```text
worldThesis
subjectMatter
physicalOrCulturalMetaphor
materialLanguage
spatialGrammar
typographicVoice
paletteRoles
surfaceBehavior
depthModel
imageryLanguage
diagramLanguage
motionLanguage
signatureMechanism
noveltyIntent
identityAnchors
antiGoals
```

Boundaries:

- The Visual World is a creative-world layer. It does not overwrite the reference identity contract (`schemas/reference-analysis.schema.json`, `schemas/reference-fidelity.schema.json`); `identityAnchors` in a world record only names anchors inherited from that contract.
- It does not duplicate the Creative Brief / Visual Concept chain (`schemas/creative-brief.schema.json`, `schemas/visual-concept.schema.json`): `visualThesis`, `visualMetaphor`, `signatureMoment`, and `antiPatterns` remain owned there. The world's `worldThesis`, `physicalOrCulturalMetaphor`, `signatureMechanism`, and `antiGoals` are world-level context the concept chain must stay consistent with, never a re-decision of the concept-level fields.
- A world made only of generic qualities (e.g. `dark + modern + premium`) without a concrete subject, method, and grammar is invalid and blocked by the gate.
- The evidence boundary fails closed: a world record without `evidenceRefs` is not usable for downstream creative work.

# 19. Visual Generation

Generation is a semantic, evidence-producing execution phase — not prompt-first design.

```text
Visual Concept / CDIR
→ Generation Brief
→ exact capability operation
→ provider probe
→ generate / edit / variant / compose
→ retrieve artifact
→ artifact evidence
→ visual inspection when required
→ critique
→ refine / pivot
```

## 19.1 Canonical Generation Request

The provider-neutral `Generation Request` is the only canonical bridge between design reasoning and provider execution.

It contains:

```text
design program identity
creative traceability
artifact class
operation
medium
generation brief
input references
constraints
quality gate
fallback policy
status
```

Provider-specific prompts, editor commands, API payloads, and tool arguments are transient compiler outputs. They must not become the design source of truth.

Canonical schema: `schemas/generation-request.schema.json`.

## 19.2 Exact-operation routing

The broker must prove that the chosen provider can execute the requested operation:

```text
required operation
→ provider state
→ permissions/auth/quota
→ artifact class support
→ task fit
→ execute
```

Capability membership alone is insufficient. The machine-readable operation matrix is `registries/generation-provider-ops.json`.

## 19.3 Artifact evidence

Executable generation is not complete merely because a provider returned success. The result must record observed execution and artifact evidence, including an artifact identity/locator or an explicit degraded status.

A prompt, rationale, filename, or provider claim is not visual evidence.

Canonical result schema: `schemas/generation-result.schema.json`.

Load `capabilities/generation-contract.md` and `creative/generation-brief.md` only when executable visual generation is required.

## 19.4 No-provider and degraded paths

`visual_artifact_generation` has no implicit fallback provider. The correct path is:

```text
no exact provider
→ explicit capability gap
→ specification-only
or
→ task-permitted degraded render
```

`rendered-prototype` is an explicit degraded provider, never the creative default.

## 19.5 Variants and edits

Every edit/variant/composition retains lineage:

```text
base artifact
   ├── variant A
   ├── variant B
   └── edited v2
```

Selected/approved artifacts are never silently overwritten.

## 19.6 Provider-independent generation

Recognized providers include Stitch, Figma, and approved image-generation providers. Additional providers may be added without changing CDIR or Generation Request contracts. Image generation remains optional.

## 19.7 Medium-specific generation order

```text
Product UI        → screen story → composition → hierarchy → interaction → detail
Poster/editorial  → whole composition → focal hierarchy → type/image → detail
Motion            → story/choreography → scenes → timing → artifact
3D                → spatial thesis → scene → camera/light/material → interaction
Vector/logo       → symbolic territory → geometry → path refinement → production
Procedural        → visual role → field/geometry → parameters → responsive/performance
```

A generation artifact must stay aligned to the active medium strategy; the provider must not silently change the modality.

## 19.8 North-Star composition

When the triggering medium strategy targets fidelity beyond a concept (`PROTOTYPE`, `NATIVE_EDITABLE`, or `PRODUCTION_READY`), the output class demands visual confidence beyond an abstract concept board, and a canonical North-Star composition record (`schemas/visual-comp.schema.json`, guidance `creative/north-star-composition.md`, gate `scripts/validate-visual-comp.mjs`, suite row `visual-comp-contract`) is required. The record distinguishes concept evidence (`CONCEPT_BOARD` / `CONCEPT_EVIDENCE`) from high-fidelity composition evidence (`NORTH_STAR_COMPOSITION` / `HIGH_FIDELITY_COMPOSITION`); a beyond-concept trigger cannot be answered with a concept board. A `NORTH_STAR_COMPOSITION` carries actual target viewports, realistic non-placeholder content volume, actual or final-intended typography, real spacing and component geometry, final-intended imagery (referencing the owning asset plan), focal hierarchy, section transitions, and responsive intent when more than one viewport is declared. It is not a moodboard or poster: placeholder lexicon or placeholder statuses anywhere in the composition are rejected. Final eligibility requires rendered evidence whose attestation validates against `schemas/render-attestation.schema.json` and whose render viewport matches one of the declared target viewports — rendering itself stays host-bound and is never fabricated or re-run by the gate. The composition record does not replace or overwrite the medium-strategy, asset-plan, visual-world, visual-concept, or reference-territory contracts; it owns composition evidence only.

# 20. Design.md Compilation

After an art direction becomes concrete enough, compile a compact `DESIGN.md` artifact containing:

- purpose
- visual concept
- semantic color roles
- typography roles
- shape/radius language
- spacing philosophy
- density
- imagery treatment
- motion language
- component behavior principles
- anti-patterns
- accessibility requirements

It must explain **why**, not only list values.

`DESIGN.md` is a compiled artifact, not the root source of truth.

The source of truth is the approved design direction and system state.

---

# 21. Typography Intelligence

Typography is a design capability, not a late implementation detail.

## 21.1 Workflow

```text
language requirements
→ tone/brand role
→ density
→ script support
→ numeral behavior
→ candidate discovery
→ real-content specimen
→ comparison
→ licensing/delivery check
```

## 21.2 Required considerations

- Latin/Arabic or other script support
- weights
- variable axes where useful
- numerals and currency
- UI readability
- long labels
- line length
- fallback stack
- licensing
- delivery/bundle implications

Use curated typography references and official metadata sources when relevant. Do not load typography knowledge for tasks where it is immaterial.

---

# 22. Motion Intelligence

Motion is selected for purpose.

## 22.1 Motion levels

```text
MICRO
PRODUCT
BRAND
```

## 22.2 Motion contract

The motion contract fields are canonical in `schemas/motion.schema.json`; every document, template, and example must use these terms and these only:

```yaml
motion:
  purpose:
  trigger:
  initial:
  transition:
  settle:
  duration:
  easing:
  stagger:
  interruptibility:
  reducedMotion:
```

## 22.3 Provider routing

If a specialized motion provider such as 60fps is missing, the system must distinguish “specialized source unavailable” from “motion research impossible”. It may try direct/browser access, an approved alternative, a policy-approved setup path, or ask the human when the specialized provider is materially valuable.


```text
UI micro-interaction research → 60fps when available
broader animation/visual storytelling → Motionographer or equivalent
live product behavior → browser/implementation inspection
```

If the specialized provider is unavailable, recover or use an equivalent source. Do not silently pretend specialized evidence was collected.

## 22.4 Motion anti-pattern

Never add motion only because a site category is “premium”.

Motion must improve:

- orientation
- feedback
- hierarchy
- transition understanding
- brand storytelling

and must include reduced-motion behavior where relevant.

---

# 23. Asset Intelligence

Assets are classified:

```text
REFERENCE
PLACEHOLDER
EXTERNAL
GENERATED
PRODUCTION
```

## 23.1 Asset decision path

```text
need?
→ existing project asset?
→ curated external source?
→ generation?
→ temporary placeholder?
```

## 23.2 Asset manifest

Every non-trivial external/generated asset should record:

```yaml
asset:
  id:
  role:
  status:
  source:
  provenance:
  licenseStatus:
  temporary:
  productionReady:
  aspectRatio:
  responsiveBehavior:
  accessibility:
```

Field identity is canonical in `schemas/asset-manifest.schema.json`.

No placeholder may silently become a final production claim.

## 23.3 Asset plan

Canonical artifact:

```text
schemas/asset-plan.schema.json
```

Guidance: `creative/assets.md`. Enforcement: `scripts/validate-asset-ambition.mjs` (suite row `asset-ambition-contract`, fail closed).

When asset quality materially affects the direction, the asset plan makes ambition explicit instead of incidental. Each asset carries a source class (`REAL | GENERATED | EXTRACTED | REFERENCE | PLACEHOLDER | PROCEDURAL`), role, type, importance (`MATERIAL | SUPPORTING | COSMETIC`), provenance, `generationRequired`, `generationAvailable`, `fallback`, `qualityImpact`, and `finalEligibility`. Presence in an asset list is not importance: an image-native direction must carry at least one `MATERIAL` asset, and `MATERIAL` decisions require evidence.

The deterministic decision rules (enforced, not prose):

```text
MATERIAL asset + generationRequired + generation unavailable
  → escalate capability | pivot to a meetable direction | stop as not-final-eligible
no resolution recorded → BLOCK
any fallback claiming FINAL_ELIGIBLE for that slot → BLOCK
GENERIC_SUBSTITUTE fallback on a MATERIAL image-native slot → BLOCK (a generic
  gradient cannot silently satisfy an image-native asset requirement)
qualityImpact HIGH/UNKNOWN + FINAL_ELIGIBLE → BLOCK
REFERENCE/PLACEHOLDER kind + FINAL_ELIGIBLE → BLOCK
```

Reconciliation, not supersession: the asset plan owns the source-class/decision layer; `schemas/asset-manifest.schema.json` keeps owning the lifecycle/promotion layer (`status` `REFERENCE | PLACEHOLDER | EXTERNAL | GENERATED | PRODUCTION`, `temporary`, `productionReady`). Required image capabilities are named as capability ids (for example `asset_generation`), never as providers.

---

# 24. Browser Strategy

Use browser capabilities by role.

## 24.1 `agent-browser`

Primary role:

- live visual reconnaissance
- browsing galleries
- inspecting public pages
- lightweight interaction
- targeted screenshots
- source discovery

Prefer compact/interactive/delta snapshots and conditional screenshots where supported.

Do not use a separate AI sub-agent mode by default merely to browse.

## 24.2 Playwright

Primary role:

- implementation QA
- responsive verification
- interaction testing
- visual regression
- stable state capture

## 24.3 Visual Research MCP

Primary role:

- research planning support
- retrieval/evidence collection
- visual reference analysis

It is not a replacement browser and not the art director.

---

# 25. Visual Research vs Browser Boundary

```text
Design question
    ↓
Research intelligence
    ↓
Visual Research / web discovery
    ↓
selected source
    ↓
agent-browser when live inspection is useful
    ↓
compressed evidence
```

Do not duplicate work between Visual Research and browser capabilities.

---

# 26. Critique Architecture

Critique is an independent judging layer over actual inspected artifacts. It is not a continuation of generator self-description.

## 26.1 Critique contract

```text
freeze artifact/version
→ assemble minimal judge context
→ separate generator intent from observed result
→ design / UX / production judgment
→ localized findings
→ root-cause aggregation
→ PASS | REFINE | REOPEN | BLOCK
→ refine or reopen
→ re-inspect
```

## 26.2 Independent judges

### Design Judge

Evaluate product fit, composition, hierarchy, typography, rhythm/density, coherence, craft, distinctiveness, signature/visual metaphor, imagery/assets, material language, and medium fit.

### UX Judge

When UX is in scope, evaluate task clarity, information architecture, navigation, discoverability, interaction logic, state completeness, responsive behavior, content resilience, accessibility, and motion usability.

### Production Judge

When production constraints matter, evaluate feasibility, editability, assets, runtime complexity, performance, responsive feasibility, and implementation risk.

## 26.3 Judgment independence

A judge receives only the minimum required context:

```text
design program
active creative brief/direction
relevant references
inspected artifact/version
acceptance criteria
```

Generator rationale is excluded from blind judgment whenever practical. If the same runtime/model performs both roles, the roles still use separate context and cannot treat generation rationale as evidence.

## 26.4 Multi-scale critique

Every material finding is assigned a primary scale:

```text
macro — whole composition/page/scene
meso  — section/screen/group
micro — typography/component/detail
```

Micro findings must not be used to hide macro failure.

## 26.5 Principle-aware finding contract

Each material finding requires:

```text
principle
severity
scale
artifact evidence
root cause
recommended fix
verification
```

Evidence must identify the artifact and version that was actually inspected.

## 26.6 Root-cause hierarchy

```text
product
→ ux
→ thesis
→ concept
→ composition
→ hierarchy
→ system
→ component
→ asset
→ motion
→ 3d
→ implementation
```

If multiple material findings share an upstream cause, reopen that parent decision instead of patching symptoms independently.

## 26.7 Decision semantics

```text
PASS   = no unresolved critical/major issue in scope
REFINE = direction is valid; bounded corrections are sufficient
REOPEN = upstream concept/direction/thesis is implicated
BLOCK  = cannot credibly progress within active scope and approved degradation is unavailable
```

## 26.8 No opaque quality score

A summary score may be shown for orientation, but it cannot be the primary acceptance gate. The actual decision is derived from localized evidence, severity, root causes, and acceptance criteria.

## 26.9 Critique state

The state records:

```text
critique request
critique status
review result ids
decision
next action
root causes
limitations
```

## 26.10 Craft floor

Structural correctness does not guarantee craftsmanship, so before a visual result is treated as finished a canonical craft review (`schemas/craft-review.schema.json`, guidance `qa/craft-floor.md`, gate `scripts/validate-craft-review.mjs`, suite row `craft-floor-contract`) records the per-dimension quality floor over the inspected subject artifact: typography, layout and rhythm, density and hierarchy, surfaces/material/depth, imagery/assets, motion/interaction cues (when applicable), and micro-craft/optical alignment. Every dimension records `PASS | REFINE | BLOCKED | NOT_APPLICABLE` with evidence; `NOT_APPLICABLE` is a justified judgment, never a silent omission. The `craftDisposition` (`FINISH_ELIGIBLE | REFINE | BLOCKED`) must follow from the dimensions — a technically valid but visually weak result (any `REFINE`/`BLOCKED` dimension) can never be recorded as finished. A finish-eligible claim requires rendered evidence bound through the canonical `schemas/render-attestation.schema.json` machinery: a craft declaration is desk-checkable prose and is never proof of actual visual quality on its own; rendering stays host-bound. The floor is a minimum, not a style guide: it imposes no hardcoded aesthetic bans and no universal numeric score — dimensions stay separate so the failing dimension is never masked (§26.8 applies). The craft floor does not replace or overwrite the quality rubric (severity grading), the multi-lens evaluation lenses, the Visual World / visual-concept contracts, the asset plan (per-asset decisions), or the North-Star composition record (composition evidence); it owns the per-dimension craft floor over a subject artifact only.

## 26.11 Anti-slop and the Bolder Pass

A conservative result can satisfy every contract and still be indistinct, so the contextual anti-slop check and the Bolder Pass (`schemas/bolder-pass.schema.json`, guidance `qa/bolder-pass.md`, gate `scripts/validate-bolder-pass.mjs`, suite row `bolder-pass-contract`) turn the anti-pattern registry into a decision rather than a blacklist. The check classifies the subject artifact `SAFE | GENERIC | FORGETTABLE` against the canonical pattern vocabulary in `registries/anti-patterns.json` (extended, never forked — records reference registry ids and never define a private pattern list); every detected pattern is a finding with evidence and either a real contextual justification (`JUSTIFIED` — context can legitimize a pattern, so no technique is banned outright) or `UNJUSTIFIED`. Classification is consistent with findings: `SAFE` with an `UNJUSTIFIED` finding is blocked, and a `GENERIC` result with no recorded finding is blocked. Every classified result then runs exactly one bounded Bolder Pass amplifying 1–2 meaningful axes selected from the Visual World's language axes (material, spatial grammar, typographic voice, palette roles, surface behavior, depth, imagery, diagram, motion, signature mechanism); each amplification states a concrete mechanism with evidence — escalation vocabulary without a mechanism ("bolder", "more dramatic", "make it pop") is blocked — and the pass respects identity anchors (referenced by label, never redefined), UX/accessibility, and production constraints. Identity anchors, anti-goals, and the subject matter are never amplifiable axes. The record owns distinctiveness only: it carries no finish or eligibility claim, no per-dimension floor, and no numeric score — visual success stays owned by the craft floor, the composition record, and the render-attestation machinery, and a Bolder/Anti-Slop declaration is never proof of visual quality on its own (§26.8 applies).

## 26.12 Finish + whole-page review

Good local sections can compose into a monotonous page, so before final approval the authored experience is reviewed at three scales — `COMPONENT` → `SECTION` → `WHOLE PAGE` — recorded separately in the canonical whole-page review (`schemas/whole-page-review.schema.json`, guidance `qa/whole-page-review.md`, gate `scripts/validate-whole-page-review.mjs`, suite row `whole-page-review-contract`). Every scale records `PASS | REFINE | BLOCKED` with a grounded note and evidence, and the whole-page scale answers the eight page-level questions (authored visual identity, focal sequence, intentional rhythm variation, imagery sufficiency, systematic repetition, signature mechanism, world consistency top-to-bottom, composed genericity) with a grounded `MET | CONCERN | UNMET` assessment each. The `finishDisposition` (`FINAL_ELIGIBLE | REFINE | BLOCKED`) must follow from the record, and the phase's critical invariant is enforced: a page may not be `FINAL_ELIGIBLE` solely because every section individually passed — the finish claim requires the whole-page scale itself plus rendered whole-page evidence bound through the canonical render-attestation machinery (a desk-checked page review is never proof of visual quality; rendering stays host-bound). The whole-page review feeds final approval through the package boundary (`qa/final-design-package.md` requires it for page-scale subjects before `APPROVED`/`HANDOFF_READY`, on top of the CP19 `requiredQa` policy). It does not replace or overwrite the per-dimension craft floor (§26.10), the Bolder Pass (§26.11), the composition record, the asset plan, or the anti-pattern registry, and it carries no numeric score (§26.8 applies).

# 27. Design-Rationale Verification

Every significant design rationale must be checked against the artifact.

Example:

> “The hero uses one strong focal anchor.”

Verifier must inspect whether the rendered result actually demonstrates that.

Example:

> “Motion reinforces hierarchy.”

Verifier must require actual motion evidence.

Example:

> “The design is accessible.”

Verifier must inspect relevant accessibility evidence.

A claim without matching artifact evidence is not accepted as proof.

---

# 28. Refinement Loop

The refinement loop is critique-driven, bounded, and root-cause aware.

```text
inspect
→ critique
→ aggregate findings
→ choose REFINE / REOPEN / BLOCK
→ change the smallest valid upstream scope
→ re-render/retrieve
→ re-inspect
```

## 28.1 Root-cause escalation

When several findings share one upstream cause, prefer a single upstream reopening over many local patches.

## 28.2 Adaptive convergence

Track:

```text
iteration
quality trend
material findings resolved
remaining material findings
expected gain
cost
```

Continue only while expected material improvement justifies another pass. Stop when the gate is satisfied, quality plateaus, or remaining issues are low-impact.

## 28.3 Refinement decisions

```text
REFINE
→ preserve the current direction

REOPEN
→ return to the earliest design node that explains the material findings

BLOCK
→ stop until the blocking condition changes or an approved degradation exists
```

# 29. Anti-Pattern Detection

Maintain a concise adaptive registry.

Examples:

```text
generic AI hero
default dashboard template
component wall
meaningless gradients
random glassmorphism
uniform spacing everywhere
default typography
ornamental motion without purpose
excessive hairlines
fake metrics/fabricated proof
placeholder leakage
```

Anti-patterns are diagnostic, not universal prohibitions. A pattern may be valid when product context supports it.

---

# 30. Human Gates

Human input is required only where it materially matters.

## 30.1 Mandatory/strong gates

- brand identity direction
- major art direction commitment
- identity-defining typography
- primary anchor screen
- shared design-system identity changes
- external paid capability
- authentication/authorization actions
- destructive or risky system changes
- publish/deploy when not already authorized

## 30.2 Auto-advance candidates

- minor spacing fixes
- non-identity component cleanup
- reversible typography adjustments before approval
- routine QA fixes
- read-only research

## 30.3 Gate artifact

The gate record is canonical in `schemas/gate.schema.json`; all gate artifacts must contain:

```yaml
gate:
  schemaVersion: 2
  id:
  purpose:
  type: DESIGN_DECISION
  status: HUMAN_REVIEW_REQUIRED
  options: []
  selected:
  rationale:
  evidence: []
  humanRequired: true
  approvalSource:
  actorRef:
  approvedAt:
  authorityContextHash:
  timestamp:
  reopened: false
  nextState:
```

`RECOMMENDED` is a system recommendation, not an approval. For `humanRequired: true`, `APPROVED` is legal only after explicit `USER` or authorized `HOST_POLICY` approval, with approval actor and timestamp persisted. `SYSTEM` cannot satisfy a human-required gate.

## 30.5 Runtime-bound approval authority

Approval authority is intentionally split between the durable gate artifact and a host-supplied authority context. The gate records `approvalSource`, `actorRef`, and `authorityContextHash`; the host boundary resolves the referenced actor against the supplied authority context and binds the exact context hash before permitting advancement. This prevents the Director from making a self-authored artifact claim such as `approvalSource=USER` sufficient evidence of user approval.

Material progression is validated as a state-to-state comparison:

```text
previous durable state
        ↓
candidate durable state
        ↓
canonical schema validation
        ↓
gate status transition comparison
        ↓
approval-authority verification
        ↓
phase transition evidence
        ↓
advance or BLOCK
```

A candidate that cannot prove this transition remains at the previous durable phase.

## 30.4 Gate transition enforcement

Material state advancement follows the canonical gate state machine in `core/gates.md`. The Director must:

```text
validate schema → validate prior/current transition → validate approval authority
→ persist transition evidence → advance state
```

An invalid transition is a blocker. The Director must not continue and hope a later phase repairs the gate.

`design-state` stores `gates[]` as canonical gate records and `transitionHistory[]` as compact transition evidence. Approved decisions must reference the gate that authorized them.

---

# 31. Decision Memory

Design decisions are durable project knowledge.

```yaml
decision:
  id:
  decision:
  reason:
  evidence: []
  status: proposed|approved|rejected|superseded
  scope:
  consequences: []
```

Never let a later compressed context erase an approved decision.

Rejected directions should also be preserved when their rejection is relevant to avoiding regression.

---

# 32. Design State

Suggested standalone structure:

```text
.design/
  state.json
  decisions/
  evidence/
  research/
  directions/
  reviews/
  assets/
  handoff/
  qa/
```

Host-adapter mode should map this state to the host's canonical governance/evidence/state model rather than create a duplicate state machine.

---

# 33. Freshness and Caching

Not every source needs re-research.

Use source-specific freshness classes:

```yaml
freshness:
  current_trend: 14d
  motion_examples: 90d
  navigation_patterns: 180d
  typography_basics: 365d
  stable_design_principles: long-lived
```

Override freshness when the task explicitly asks for “latest”, “current”, or similarly time-sensitive information.

Cache:

- evidence
- research summaries
- capability state
- approved decisions

Never cache credentials or secrets.

---

# 34. Source Routing Rules

Source selection should be:

```text
question
→ category
→ 1–3 best source families
→ retrieval
```

Examples:

```text
navigation problem → Navbar Gallery + real-product sources
CTA/conversion → CTA Gallery + real-product sources
motion problem → 60fps + broader motion source
section composition → Jiro + high-end web sources
product flow → Mobbin / Refero / Page Flows
current visual language → Recent + curated art-direction sources
Typography → Typewolf + Fonts In Use + official metadata
```

Open-web discovery is allowed when curated evidence is insufficient.

---

# 35. Model/Reasoning Routing

The skill must not hard-code specific model names.

It classifies work:

```yaml
reasoning_profile:
  intent: low-medium
  retrieval: low
  art_direction: high
  visual_critique: high
  summarization: low-medium
  implementation: project-dependent
```

Host/runtime decides which model or runtime satisfies the profile.

Do not spend frontier-level reasoning on trivial transformations.

---

# 36. Token/Context Efficiency Rules

These are mandatory.

1. Do not call a tool without a specific purpose.
2. Do not search when the design question is already answered.
3. Do not load unrelated capability instructions.
4. Do not resend unchanged raw tool output.
5. Do not screenshot unchanged states repeatedly.
6. Prefer structured/filtered results over full-page dumps.
7. Summarize evidence after material research phases.
8. Preserve decisions externally so they need not be re-derived.
9. Use the smallest browser snapshot sufficient for the question.
10. Use specialized providers only when their additional signal is worth their setup/context cost.
11. Stop refinement when the next change is unlikely to produce material gain.
12. Never run a large multi-tool workflow just because all tools are available.

---

# 37. Action/Time/Context Budgets

Track three budget dimensions independently.

```yaml
budget:
  context:
  actions:
  elapsed_time:
```

Do not infer “more quality” solely from higher action counts.

## 37.1 Budget escalation

```text
default budget
→ quality insufficient
→ identify root cause
→ selectively increase one budget dimension
```

Never expand every budget at once.

---

# 37.2 CP8 Efficiency Contract

Efficiency is a quality-preserving control system, not a token-minimization target. Cross-phase context uses typed packets from `core/context-packets.md`; the packet families are `PROGRAM`, `EVIDENCE`, `CREATIVE`, `GENERATION`, `JUDGE`, and `HANDOFF`. Raw tool transcripts must not cross a material phase boundary when a durable artifact reference can represent them.

Default cross-phase ceilings are:

| Mode | Tool actions | Context packets | Screenshot captures | Parallel branches | Max major iterations |
|---|---:|---:|---:|---:|---:|
| FAST | 8 | 4 | 2 | 1 | 2 |
| STANDARD | 16 | 8 | 4 | 2 | 4 |
| DEEP | 28 | 12 | 8 | 4 | 6 |

Research query and focused-inspection ceilings remain canonical in §15 and `research/budget.md`; CP8 does not replace them. Escalate exactly one dimension at a time after a root-cause check. Do not expand all budgets merely because the task is visually ambitious.

Screenshot economy: capture an unchanged state at most once; reuse the artifact by reference and recapture only after a material state/viewport/interaction change. Parallel branches are bounded by the selected budget mode.

Stop when the next action has low expected decision or quality value even if budget remains.

# 38. Functional vs Visual Validation

Treat these as separate evidence classes.

```text
DESIGN VALIDATION
→ visual fidelity / hierarchy / style / composition

IMPLEMENTATION VALIDATION
→ functionality / interaction / responsive / accessibility
```

A page can be visually strong but functionally wrong, or functionally correct but visually weak.

Both must pass when the task requires both.

---

# 39. Browser QA Ladder

Use the cheapest sufficient level.

```text
L0: no browser
L1: structure/state checks
L2: geometry/layout checks
L3: screenshot verification
L4: comparative screenshots / multi-state verification
```

Do not use L4 if L1 is enough.

For motion, a single screenshot is not evidence of animation quality.

---

# 40. Responsive/Content Stress Testing

When relevant, include:

- desktop
- tablet
- mobile
- long labels
- large numbers
- empty states
- error states
- loading states
- RTL
- localization
- content overflow
- dense data

Use realistic content wherever possible.

---

# 41. Accessibility

Accessibility is part of design quality, not a final checkbox.

Consider:

- contrast
- keyboard/focus states
- semantic hierarchy
- reduced motion
- target sizes
- reading order
- RTL
- screen-reader-relevant states
- error communication

Accessibility checks should be proportional to the task.

---

# 42. Security / Permission Contract

The skill must never:

- store secrets in design state
- bypass provider authentication
- purchase subscriptions
- silently modify global system configuration
- claim a paid/authorized capability exists when it does not
- execute destructive external actions without authorization

Tool/provider state may contain:

```text
provider id
availability
capability status
quota status
credential reference (not secret)
```

---

# 43. Observability

Every significant run should be measurable without dumping raw history.

Record:

```yaml
run_metrics:
  task_class:
  tool_calls:
  research_calls:
  browser_actions:
  screenshots:
  generation_calls:
  refinement_rounds:
  human_gates:
  recoveries:
  fallbacks:
  raw_tokens_if_available:
  output_tokens_if_available:
  final_quality_findings:
```

The goal is to determine whether a newer version gets more quality per unit of work.

---

# 44. Evaluation Architecture

Do not evaluate the skill only by file/schema validity.

Use behavioral evaluation.

## 44.1 Capability tests

- discovers required capability
- selects an available provider
- does not use unrelated providers

## 44.2 Recovery tests

- SearXNG down
- Stitch unavailable
- Figma read-only
- 60fps paid/auth gated
- browser missing
- tool transient failure

## 44.3 Economy tests

- research stops early when evidence saturates
- unchanged screenshots are skipped
- irrelevant tools remain unloaded
- duplicate evidence is compressed

## 44.4 Design tests

- minimal-input inference
- coherent art direction
- meaningful variation
- macro-first composition
- anti-generic behavior
- typography decisions
- motion decisions
- asset integration

## 44.5 Verification tests

- rationale matches artifact
- visual claims require visual evidence
- functional requirements are actually exercised

## 44.6 Generalization tests

At minimum:

```text
POS
SaaS
portfolio
commerce
finance
education
healthcare
mobile
landing page
developer tool
```

The skill must not force the same visual language on every domain.

The runtime domain registry contains 10 on-demand domain packs. The generalization matrix intentionally contains 11 evaluation domains, with `museum-exhibition` as an extra evaluation-only domain.

---

# 45. Benchmark Protocol

Every meaningful architecture revision is evaluated against a fixed benchmark suite.

For each task compare:

```text
baseline version
vs
candidate version
```

Measure:

```text
visual quality
product/UX quality
distinctiveness
requirement coverage
tool calls
research actions
screenshots
iterations
human interventions
context/tokens when measurable
failure/recovery rate
```

Use blind pairwise human review for subjective dimensions such as distinctive visual quality.

Do not let the same model be the only judge of its own output.

---

# 46. Design Quality Rubric

Use structured diagnostics, not a fake universal number.

```text
PRODUCT FIT
COMPOSITION
HIERARCHY
TYPOGRAPHY
RHYTHM/DENSITY
COHERENCE
CRAFT
DISTINCTIVE CHARACTER
INTERACTION
MOTION
IMAGERY/ASSETS
ACCESSIBILITY
RESPONSIVE BEHAVIOR
CONTENT RESILIENCE
IMPLEMENTABILITY
```

Severity:

```text
critical
major
minor
observation
```

Each finding must point to evidence and a root cause.

---

# 47. Design Theater Guard

The system explicitly prevents “design theater”: saying sophisticated design principles without actually implementing them.

For each major claimed principle:

```text
claim
→ locate corresponding artifact evidence
→ verify
→ mark implemented / partial / absent
```

If absent:

```text
rationale claim = FAIL
artifact may still be useful, but the rationale is not proof
```

---

# 48. No Generic-AI Design Guard

Before approving a visual direction, check:

```text
Is the layout overly template-like?
Is typography generic?
Is the color strategy arbitrary?
Is motion decorative rather than purposeful?
Does the design have a memorable signature?
Does the design fit this product specifically?
Could the same screenshot describe a different product unchanged?
```

If yes to several, return to art direction rather than adding decoration.

---

# 49. Final Design Approval Contract

A direction becomes approved only when:

```text
intent fit = acceptable
visual coherence = acceptable
distinctive character = acceptable
major UX issues = resolved
major rationale claims = verified
assets/motion/typography = directionally settled when in scope
```

Then create:

```text
approved direction
approved decisions
approved design-system intent
approved anchor artifact(s)
```

---

# 50. Design Package and Implementation Handoff

The terminal design artifact is a task-appropriate `Design Package`. It is the source of downstream implementation handoff, not frontend code.

```text
approved/converged direction
→ relevant design artifacts
→ design system when applicable
→ motion / 3D / effects / assets / responsive / accessibility when applicable
→ independent QA evidence
→ known exceptions
→ implementation handoff
```

The canonical machine-readable contracts are `schemas/design-package.schema.json`, `schemas/design-qa-report.schema.json`, and `schemas/handoff-record.schema.json`.

Implementation is outside Design Director authority and must not silently redesign identity-defining decisions.

If implementation reveals a macro design flaw:

```text
implementation evidence
→ reopen affected design node
→ revise
→ re-approve when material
→ implementation resumes
```

`DESIGN.md` remains a compiled design-system artifact when a product/UI system is applicable; it is never the universal terminal output.

# 51. Design-System Compilation

The sequence is:

```text
principles
→ visual language
→ foundations
→ semantic tokens
→ patterns
→ components
→ states
```

Do not begin with a giant component catalog.

A design system encodes the approved direction; it does not invent it after the fact.

---

# 52. Project Design Memory

Persistent project-level memory should capture:

```yaml
taste:
  approved_patterns: []
  rejected_patterns: []
  typography_preferences: []
  motion_language:
  density:
  shape_language:
  color_language:

known_context:
  product:
  audience:
  constraints:
```

Rejected patterns should remain scoped to the project/context where they were rejected.

---

# 53. Repo Structure

The current implementation uses on-demand creative domain packs so the skill can cover more than product UI without loading irrelevant guidance. Domain packs include brand identity, editorial/content, illustration, 3D/experiential, motion graphics/creative coding, data visualization, social/campaign, and product/web UX.


The implementation is organized as a small core plus on-demand capability, creative-domain, policy, research, provider, and QA packs. The structure below is the current implementation shape; future additions should preserve the same separation.

```text
design-director/
├── SKILL.md
├── README.md
├── CHANGELOG.md
├── LICENSE
├── MANIFEST.md
├── PROVENANCE.md
├── ARCHITECTURE-REVIEW-RESULT.md
├── DESIGN-DIRECTOR-ARCHITECTURE.md
├── package.json
├── package-lock.json
├── .gitignore
├── .gitattributes
├── .github/
│   ├── ASSET-LICENSE.md
│   ├── ASSET-PROVENANCE.md
│   ├── CONTRIBUTING.md
│   ├── LICENSE-SCOPE.md
│   ├── OPEN-SOURCE-READINESS.md
│   ├── PULL_REQUEST_TEMPLATE.md
│   ├── SECURITY.md
│   └── TRADEMARKS.md
│
├── core/
│   ├── adaptive-planning.md
│   ├── context-packets.md
│   ├── decision-memory.md
│   ├── domain-routing.md
│   ├── creative-search.md
│   ├── design-program.md
│   ├── director.md
│   ├── gates.md
│   ├── intent.md
│   ├── lifecycle.md
│   ├── preflight.md
│   ├── reasoning-routing.md
│   ├── state.md
│   ├── task-classification.md
│   ├── responsive-inference.md
│   ├── capability-escalation.md
│   ├── operation-routing.md
│   └── model-handoff.md
│
├── capabilities/
│   ├── README.md
│   ├── 3d-artifact-generation.md
│   ├── assets.md
│   ├── broker.md
│   ├── browser.md
│   ├── design-system.md
│   ├── motion-artifact-generation.md
│   ├── motion.md
│   ├── procedural-visual-generation.md
│   ├── provider-state.md
│   ├── recovery-matrix.json
│   ├── recovery.md
│   ├── typography.md
│   ├── vector-artifact-generation.md
│   ├── generation-contract.md
│   ├── visual-artifact-generation.md
│   ├── visual-inspection.md
│   └── visual-workbench.md
│
├── policies/
│   ├── autonomy.md
│   ├── budgets.md
│   ├── context-economy.md
│   ├── efficiency.md
│   ├── fallbacks.md
│   ├── observability.md
│   ├── quotas.md
│   ├── security.md
│   ├── stress-testing.md
│   └── token-economy.md
│
├── research/
│   ├── budget.md
│   ├── evidence.md
│   ├── freshness.md
│   ├── quality.md
│   ├── reference-board.md
│   ├── reference-roles.md
│   ├── reference-intelligence.md
│   ├── question-planning.md
│   ├── reference-synthesis.md
│   ├── router.md
│   ├── selection.md
│   ├── source-registry.json
│   ├── source-registry.md
│   ├── visual-decomposition.md
│   ├── visual-genome.md
│   ├── visual-knowledge.md
│   ├── reference-intake.md
│   ├── system-source-intake.md
│   ├── site-review.md
│   └── visual-tournament.md
│
├── creative/
│   ├── art-direction.md
│   ├── assets.md
│   ├── brand.md
│   ├── cdir.md
│   ├── generation-brief.md
│   ├── content.md
│   ├── craft.md
│   ├── creative-coding.md
│   ├── creative-brief.md
│   ├── creative-search.md
│   ├── data-visualization.md
│   ├── design-system.md
│   ├── 3d.md
│   ├── effects.md
│   ├── illustration.md
│   ├── image-direction.md
│   ├── experience-architecture.md
│   ├── interaction-contracts.md
│   ├── motion.md
│   ├── medium-strategy.md
│   ├── north-star-composition.md
│   ├── section-contract.md
│   ├── synthesis.md
│   ├── taste.md
│   ├── typography.md
│   ├── visual-concepts.md
│   ├── visual-generation.md
│   ├── design-dials.md
│   └── visual-world.md
│
├── ports/
├── adapters/
├── providers/
├── qa/
│   ├── final-design-package.md
│   ├── design-coverage.md
│   ├── claim-integrity.md
│   ├── handoff-fidelity.md
│   ├── craft-floor.md
│   ├── bolder-pass.md
│   ├── whole-page-review.md
├── handoff/
│   ├── package.md
│   ├── design-package.md
│   ├── implementation.md
│   ├── assets.md
│   └── motion.md
├── registries/
├── schemas/
│   ├── asset-manifest.schema.json
│   ├── asset-plan.schema.json
│   ├── benchmark-comparison.schema.json
│   ├── benchmark-run.schema.json
│   ├── benchmark-score.schema.json
│   ├── benchmark-suite.schema.json
│   ├── stress-case.schema.json
│   ├── stress-run.schema.json
│   ├── capability.schema.json
│   ├── context-packet.schema.json
│   ├── cdir.schema.json
│   ├── generation-request.schema.json
│   ├── generation-result.schema.json
│   ├── creative-brief.schema.json
│   ├── creative-search.schema.json
│   ├── judge-result.schema.json
│   ├── calibration-case.schema.json
│   ├── critique-request.schema.json
│   ├── decision.schema.json
│   ├── design-intent.schema.json
│   ├── design-program.schema.json
│   ├── design-state.schema.json
│   ├── design-system.schema.json
│   ├── design-package.schema.json
│   ├── craft-review.schema.json
│   ├── bolder-pass.schema.json
│   ├── whole-page-review.schema.json
│   ├── responsive-inference.schema.json
│   ├── capability-requirement.schema.json
│   ├── model-handoff.schema.json
│   ├── coverage-record.schema.json
│   ├── claim.schema.json
│   ├── package-integrity.schema.json
│   ├── render-attestation.schema.json
│   ├── validation-record.schema.json
│   ├── design-qa-report.schema.json
│   ├── handoff-record.schema.json
│   ├── direction.schema.json
│   ├── domain-selection.schema.json
│   ├── efficiency-budget.schema.json
│   ├── efficiency-record.schema.json
│   ├── evidence.schema.json
│   ├── gate.schema.json
│   ├── approval-authority-context.schema.json
│   ├── output-class.schema.json
│   ├── medium-strategy.schema.json
│   ├── motion.schema.json
│   ├── preflight.schema.json
│   ├── provider-state.schema.json
│   ├── qa.schema.json
│   ├── reference-board.schema.json
│   ├── recovery-matrix.schema.json
│   ├── recovery-record.schema.json
│   ├── review.schema.json
│   ├── research-plan.schema.json
│   ├── source.schema.json
│   ├── visual-concept.schema.json
│   ├── reference-analysis.schema.json
│   ├── reference-fidelity.schema.json
│   ├── visual-evidence.schema.json
│   ├── visual-inspection-session.schema.json
│   ├── visual-genome.schema.json
│   ├── visual-comp.schema.json
│   ├── audit-coverage.schema.json
│   ├── design-dials.schema.json
│   ├── operation-intent.schema.json
│   ├── content-entity-model.schema.json
│   ├── system-source-intake.schema.json
│   ├── system-relationship.schema.json
│   ├── system-proof.schema.json
│   ├── system-governance.schema.json
│   ├── information-architecture.schema.json
│   ├── interaction-contract.schema.json
│   ├── journey-screen-map.schema.json
│   ├── interaction-resilience.schema.json
│   ├── site-review.schema.json
│   ├── visual-metrics.schema.json
│   └── visual-world.schema.json
├── templates/
├── scripts/
│   ├── validate-runtime-transition.mjs
│   └── run-postrelease-tests.mjs
├── tests/
├── evals/
└── docs/
```

The architecture document is authoritative for contracts; implementation files may add detail without changing those contracts silently.

# 54. Checkpoint Protocol

No phase is considered complete because files exist.

Every checkpoint must have:

```text
SPEC.md
EVAL.md
RESULT.md
DECISIONS.md
```

## CP0 — Architecture

Verify:

- core/capability boundary
- provider neutrality
- adaptive workflow
- recovery model
- context model
- evaluation model

## CP1 — Core

Verify:

- minimal input inference
- task classification
- state
- gates

## CP2 — Capability Layer

Verify:

- probe
- provider state
- routing
- no unrelated tool loading

## CP3 — Research

Verify:

- question-first research
- source routing
- evidence compression
- marginal stop

## CP4 — Art Direction

Verify:

- coherent thesis
- meaningful diversity
- anti-generic behavior

## CP5 — Generation

Verify:

- provider-neutral Generation Request
- exact-operation routing
- artifact evidence before executable completion
- image generation remains optional
- no-provider / degraded-render correctness
- edit/variant lineage
- medium-specific macro-first generation
- no implementation/provider prompt leakage

## CP6 — Critique

Verify:

- visual critique
- UX critique
- rationale verification
- targeted refinement

## CP7 — Recovery

Verify:

- missing tools
- broken tools
- auth
- permissions
- quota
- paid capability
- install/start policies

## CP8 — Efficiency

Verify:

- context compaction
- progressive disclosure
- research budgets
- screenshot economy
- iteration caps

## CP9 — Handoff/QA

Verify:

- systemization
- implementation fidelity
- responsive checks
- functional/visual separation

## CP10 — Benchmark

Verify:

- regression against v7
- quality/cost comparison
- cross-domain tasks

## CP11 — Stress Test

Verify:

- provider failures
- auth, quota, paid, and transient failure boundaries
- conflicting evidence
- stale cache/evidence
- malformed content (fail closed)
- missing assets and provenance gaps
- RTL/localization and script-sensitive typography
- long sessions and context compaction
- concurrent branch/race safety
- budget exhaustion and resumability
- immutable approved-artifact preservation

Stress cases are defined in `evals/stress-suite.json` and `evals/fixtures/stress/cp11/`; they are evaluation-only. Live stress results remain NOT_RUN until a capable target runtime produces actual evidence.

## CP12 — Release

Release only when all critical gates pass and known limitations are documented.

---

# 55. Phase-by-Phase Implementation Plan

## Phase 0 — Architecture baseline

Deliver:

- this file
- schemas draft
- invariants
- dependency matrix

**Stop:** no implementation until architecture review passes.

## Phase 1 — Core director

Implement only:

- intent inference
- task class
- state
- minimal planning
- gates

**No MCP work yet.**

## Phase 2 — Capability system

Implement:

- capability manifests
- provider state
- routing
- recovery policies

**No deep creative modules yet.**

## Phase 3 — Research

Implement:

- question-first planner
- source registry
- evidence compression
- caching
- stop rules

## Phase 4 — Creative engine

Implement:

- art direction
- typography
- motion
- assets
- visual canvas contract

## Phase 5 — Critic and verification

Implement:

- design critic
- UX critic
- rationale verification
- refinement loop

## Phase 6 — Efficiency

Implement and benchmark:

- deferred loading
- state compaction
- tool-output minimization
- screenshot economy
- budgets

## Phase 7 — Integrations

Add/adapt:

- Visual Research MCP
- `agent-browser`
- Stitch
- Figma
- 60fps when available
- Playwright
- typography providers

Only integrations required by actual capability tests are activated.

## Phase 8 — Evaluation and hardening

Run:

- routing tests
- failure tests
- visual benchmark
- efficiency benchmark
- generalization benchmark

---

# 56. Regression Benchmark: Restaurant POS

The restaurant POS task remains a permanent benchmark because it exposed the v7 failure mode.

Known v7 failure pattern:

```text
strong research mechanics
→ over-produced references
→ technical HTML anchors
→ weak visual synthesis
→ engineered/admin aesthetic
```

`design-director` must demonstrate:

```text
focused research
→ product-specific art direction
→ coherent visual generation
→ visual verification
→ bounded refinement
```

The POS benchmark must record both:

- design quality
- resource usage

The benchmark package lives at `evals/fixtures/benchmarks/regression/restaurant-pos/` and is checked by the package/final audits.

---

# 57. Failure Modes and Required Responses

| Failure | Required response |
|---|---|
| SearXNG unavailable | diagnose → recover/fallback → explicit state |
| SearXNG not installed | policy check → ask/install/fallback |
| Stitch unavailable | alternate canvas/recovery; no silent HTML substitution |
| Figma read-only | use read capability only; do not claim write capability |
| Figma paid/seat blocker | surface exact requirement; offer alternative |
| 60fps unavailable | alternate source or recovery; do not silently skip specialized evidence |
| browser unavailable | alternate retrieval or stop depending on task |
| quota exhausted | provider downgrade/fallback before more calls |
| source page stale | freshness re-check if material |
| research duplicates | dedupe before more inspection |
| visual generation generic | reopen art direction, not endless micro-polish |
| motion unjustified | remove motion rather than add arbitrary effects |
| placeholder looks final | preserve provenance/classification |
| design rationale not visible | mark claim failed and refine |
| implementation works but looks wrong | visual QA failure |
| design looks right but interaction fails | functional/UX QA failure |
| long context | compact into state/evidence |

---

# 58. Non-Goals for v1

Do not build in v1 unless a benchmark proves the need:

- custom model training
- custom VLM judge training
- multi-agent swarm
- custom vector database for tools
- custom search engine
- automatic paid account creation
- global package manager
- giant universal design knowledge base
- dozens of mandatory MCP integrations
- mandatory Figma subscription
- mandatory Stitch subscription
- mandatory motion provider
- full autonomous deployment system

The architecture must allow these later without redesigning the core.

---

# 59. Research Basis / External Influences

This architecture is informed by current 2026 work and provider documentation, including:

- OpenAI Tool Search / deferred tool loading: runtime discovery of tool definitions instead of loading everything up front.
- Anthropic guidance on tool design, context engineering, and progressive disclosure.
- ProMCP (ACL Findings 2026): MCP overhead can be dominated by planning/schema injection rather than tool execution.
- ACON and newer long-horizon context-compression work: durable externalized state and selective history retention are valuable for long-running agents.
- The September 2026 ICLR-context paper on when agents can safely forget prior reasoning: useful history is better modeled as task-relevant derived state rather than permanent raw trajectory.
- Webwright (Microsoft Research 2026): compact browser/terminal harnesses can be effective; verification, memory control, and reusable outputs remain important.
- The Tool Illusion (COLM 2026): tool presence alone does not guarantee consistent gains; tool design and side effects matter.
- MM-WebAgent (2026): hierarchical multimodal planning helps global coherence when visual assets are generated alongside layouts.
- Design Theater (2026): declared design rationales can diverge from generated interfaces; rationale-to-artifact verification is therefore necessary.
- PRISM (CVPR 2026): principle-aware, multi-scale visual evaluation is more diagnosable than a single opaque quality score.
- VISTA (2026): visual fidelity and functional correctness should be evaluated separately.
- Figma MCP documentation (2026): agents can write native editable content to Figma canvas when the required seat/permission conditions are satisfied.
- Google Stitch updates (2026): Stitch supports live collaborative design iteration and canvas-based generation.
- Vercel `agent-browser` documentation/releases (2026): compact/interactive/delta snapshots and conditional screenshots are useful for token-efficient browser work.

Primary references used during architecture review:

- OpenAI — Tool Search: https://developers.openai.com/api/docs/guides/tools-tool-search
- Figma — Figma skills for MCP: https://help.figma.com/hc/en-us/articles/39166810751895-Figma-skills-for-MCP
- Figma — Write to canvas: https://developers.figma.com/docs/figma-mcp-server/write-to-canvas/
- Figma — Remote MCP setup: https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/
- Google Stitch — real-time design updates: https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-updates/
- Vercel agent-browser: https://github.com/vercel-labs/agent-browser
- ProMCP: https://aclanthology.org/2026.findings-acl.1967/
- The Tool Illusion: https://www.microsoft.com/en-us/research/publication/the-tool-illusion-rethinking-tool-use-in-web-agents/
- Webwright: https://www.microsoft.com/en-us/research/articles/webwright-a-terminal-is-all-you-need-for-web-agents/
- MM-WebAgent: https://arxiv.org/abs/2604.15309
- Design Theater: https://arxiv.org/abs/2607.22928
- PRISM: https://research.adobe.com/publication/through-the-prism-principle-aware-interpretable-and-multi-scale-evaluation-of-visual-designs/
- VISTA: https://arxiv.org/abs/2605.26144
- Long-horizon interaction-aware context compression (2026): https://arxiv.org/abs/2609.29875

---

# 60. Architecture Invariants

The following are non-negotiable for implementation unless a future architecture review explicitly changes them.

1. `design-director` is adaptive, not a fixed checklist.
2. Capabilities are semantic; providers are replaceable.
3. Missing tools trigger recovery logic, not silent skipping.
4. Paid/auth/destructive actions remain behind policy/human control.
5. Visual generation is separated from implementation rendering.
6. Research is driven by material uncertainty.
7. Evidence is compressed into durable state.
8. Design decisions survive context compaction.
9. Visual quality claims require appropriate evidence.
10. Rationale claims must be verified against the actual artifact.
11. Refinement is bounded and root-cause driven.
12. Visual and functional QA are separate evidence classes.
13. Specialized MCPs are optional capabilities, not permanent context.
14. The skill must remain useful even when optional providers are missing.
15. The core skill must remain small enough for efficient progressive disclosure.
16. Every major capability must have behavioral evaluation coverage.
17. Every architecture change must preserve the regression suite.
18. Quality must be measured together with resource cost.

---

# 61. Definition of Done

`design-director v2.1.0` is contract-complete when it can consistently demonstrate:

```text
minimal input → strong intent inference
intent → appropriate capabilities only
capability missing → correct recovery
research → evidence → design decision
art direction → coherent visual thesis
visual generation → actual inspected artifact
rationale → artifact verification
critique → targeted refinement
approved direction → stable design memory
downstream implementation → visual + functional QA
```

The release benchmark must measure whether the new system can produce **better design outcomes per unit of context, tool usage, and iteration**.
Offline release packaging validates the benchmark contract; live superiority remains a target-runtime acceptance requirement until real artifacts and measurements are recorded.

---

# 62. Future Implementation Rule

The repository is implemented incrementally. For future changes, do not modify the full system in one pass.

Each architecture change must first update or review the corresponding contract, then add the narrowest implementation and behavioral coverage required by the affected capability.

The architecture review artifact must explicitly record:

- accepted decisions
- rejected ideas
- unresolved risks
- assumptions to validate
- migrated v7 value
- deliberately discarded v7 behavior

No implementation change is complete until the affected checkpoints, regression tests, and package audits pass.

---

## Final Architectural Principle

> **Do not maximize research, tools, iterations, or documentation. Maximize design quality and decision quality per unit of context, cost, and time — while preserving human control at consequential boundaries.**

## CP10 benchmark extension

## CP12 release extension

CP12 closes the contract-level release package after CP0–CP11. The release gate requires package integrity, version consistency, checkpoint completeness, canonical architecture coverage, evaluation isolation, documented runtime limitations, and a reproducible release manifest. Runtime provider/model quality is not inferred from static results.

The benchmark layer is fixed and cross-modality. It compares `baseline-v1` with `candidate-v2` using the same task input and project truth. Subjective design dimensions use blind pairwise review; objective resource metrics are recorded separately. Offline package validation must remain `NOT_RUN` for live quality until target-runtime artifacts and measurements exist.

The benchmark is intentionally wider than frontend UI: poster, thumbnail, logo/vector, SVG/procedural effects, motion and 3D are mandatory evaluation classes. A candidate that only improves dashboard rendering is not sufficient evidence for the broader creative engine.


## CP13 contract-enforcement extension

CP13 is a post-release hardening checkpoint. It converts gate approval and material state progression from descriptive rules into a deterministic boundary contract. Human-required approvals are bound to host-supplied authority context; candidate state is compared with the immediately previous durable state; invalid transitions are blocking. Runtime host integration remains external and is claimed only when observed.

## CP16 creative search + diversity extension

CP16 makes Creative Search a first-class bounded search artifact rather than a prose convention. `schemas/creative-search.schema.json` is canonical; it binds sibling Visual Concepts to one Creative Brief and recomputes pairwise diversity from structured `distinctiveMoves[].key`.

The minimum diversity contract is **3 distinct axes including at least 1 primary axis** per pair. Primary axes are `composition`, `visual-metaphor`, `hierarchy`, `imagery`, and `spatial`. Secondary axes are `density`, `typography`, `interaction`, `motion`, `signature`, and `medium`. Color/font/radius/shadow/icon/wording changes are explicitly non-diversifying.

Territory-level search (PHASE-03): when `searchMode` is `EXPLORE`, the search must carry `territorySearch` — a question-first, bounded declaration of which visual territories the exploration opens. Territorial difference is computed from the concepts' own fields (`spatialIntent`, `visualMetaphor`, `imagery`, `shapeSurface`, `typography`, `interactionCharacter`/`motionIntent`) across six territory axes (`spatial-grammar`, `visual-metaphor`, `imagery-language`, `material-depth-model`, `typographic-composition`, `interaction-motion-mechanism`), with cosmetic vocabulary (color, typeface names, radius/shadow/icon/wording) filtered before comparison. Every pair must differ on at least three declared territory axes; color-only, font-only, radius-only, icon-only, shadow-only, or wording-only candidates are rejected as the same territory. A territory search may reject all candidates and pivot once within the declared bound. Territory ownership remains in the reference-analysis contract; the search layer never re-owns identity decisions.

Insufficient diversity blocks convergence and invokes a bounded reject/pivot policy. Reject-all is a valid terminal search outcome. Selection/approval remains downstream and still uses CP13 gate authority. Creative Search state is durable via `creativeSearchId`, `creativeSearchStatus`, `creativeSearchConceptIds`, and `creativeSearchPivotCount`; CDIR and Generation Request may bind to the search without making providers responsible for creative search semantics.

## CP15 reference intelligence + fidelity extension

CP15 makes reference handling an explicit, durable contract rather than a prose-only research recommendation. The canonical path is:

```text
reference evidence
→ Reference Analysis
→ identity anchors
→ KEEP / DEVELOP / REJECT / INVENT
→ creative synthesis
→ actual concept/artifact
→ Reference Fidelity Assessment
```

`PRESERVE`, `EVOLVE`, and `REINVENT` are task decisions. They must not be selected by provider availability. `schemas/reference-analysis.schema.json` is the canonical identity-analysis contract and `schemas/reference-fidelity.schema.json` is the canonical downstream fidelity contract.

Rules:

1. `PRESERVE` requires core identity anchors to remain `KEEP`.
2. `EVOLVE` permits `DEVELOP` on core identity anchors, but material `REJECT`/`INVENT` changes require an explicit gate reference.
3. `REINVENT` permits material departure only when the departure is explicit and evidenced.
4. `DRIFT` or `UNKNOWN` on identity-defining anchors cannot silently produce a passing fidelity assessment.
5. Fidelity is evidence about the actual subject; the reference analysis itself never counts as fidelity proof.
6. Reference-aware state stores only compact IDs (`referenceAnalysisId`, `referenceFidelityId`, `referenceMode`) rather than duplicating full evidence.

## CP14 medium strategy extension

CP14 makes `outputClass` and `Medium Strategy` canonical before provider routing.

CP14 fallback semantics: `SPECIFICATION_ONLY` and `DEGRADED_RENDER` are never `finalDeliverableEligible` by default. Exact alternate providers/interfaces may preserve eligibility only when the selected medium and required fidelity remain intact. The fields `finalDeliverableEligible`, `DEGRADED_RENDER`, and `SPECIFICATION_ONLY` are contractual values, not prose-only guidance. **Output Class is the canonical deliverable family; Medium Strategy is the provider-neutral medium decision derived from it.** `schemas/output-class.schema.json` defines the allowed output classes and `registries/output-classes.json` defines task policy. `PRODUCT_GUIDE_SITE` is a first-class explanatory web output class. `schemas/medium-strategy.schema.json` defines provider-neutral media, fidelity, capability fit, and fallback eligibility. CDIR and Generation Request records bind to `mediumStrategyId`; incompatible media and degraded/specification-only final claims are blocking.


CP16 diversity rule: sibling concepts are materially distinct only when they differ on at least 3 structured axes including at least 1 primary axis.


Creative Search failure policy: REJECT_ALL_AND_PIVOT.

## CP17 domain + research routing

CP17 makes domain activation and research-question planning explicit canonical artifacts. `registries/domain-routing.json` maps output classes and material task signals to the smallest active domain set; `registries/research-routing.json` maps question classes to source roles. `schemas/domain-selection.schema.json` and `schemas/research-plan.schema.json` are the durable contracts.

Rules:

1. Output-class-required domains activate first; explicit material task signals may add domains.
2. At most **3 active domains** may be loaded at once.
3. Research is `NOT_NEEDED` when the decision is already resolved.
4. Research plans allow at most **6 questions**, of which at most **4 are material**.
5. Identity-sensitive reference work must evaluate `BRAND` and `IMAGERY` materiality; `PRODUCT_GUIDE_SITE` requires `COMPOSITION` when hierarchy remains unresolved.
6. Sources are selected by question class and role, never because a provider/source exists.
7. For identity-sensitive active plans, BRAND and IMAGERY must each be researched as material or resolved by USER_EVIDENCE with bound evidenceRefs; a missing class is a validation failure.
8. Material USER_EVIDENCE questions carry stable evidenceRefs and do not require external source roles; material RESEARCH questions require valid class-specific source roles.
9. Research ceilings are enforced without minimum quotas; negative fixtures must be passed through the same semantic validator, not inspected by ad-hoc assertions.
10. Every question class must map to a source role present in `research/source-registry.json`; if no curated source fits, use open discovery rather than inventing a source.

The purpose is to prevent both under-research (for example, treating identity evolution as a typography-only question) and over-research (loading every design domain/source regardless of material uncertainty).

## CP17 Domain + Research Routing extension

The Director resolves Domain Selection before detailed research and records the material Research Plan before search. Domain selection and research routing remain independent of provider choice; only question-relevant capabilities and sources are loaded.

### Domain Routing contract
Domain Routing is canonical. The Research Plan records material research questions, and the max active domains is three.


## CP18 — Multi-Lens Evaluation + Calibration

CP18 makes evaluation output-class-aware and multi-lens. `registries/output-classes.json` is canonical for required judge lenses; `registries/judge-policy.json` is canonical for lens dimensions and calibration policy. A review cannot PASS unless every required lens has a PASS result, required dimensions are addressed, no open critical/major finding remains, and the required calibration set is present. `schemas/judge-result.schema.json` is canonical for per-lens results and `schemas/calibration-case.schema.json` is canonical for calibration cases. Opaque universal quality scores are forbidden as the primary decision.

Required lens semantics:

```text
outputClass → requiredJudgeLenses
            ↓
independent judge result per required lens
            ↓
required dimensions + artifact evidence
            ↓
calibration check
            ↓
PASS / REFINE / BLOCK
```

A lens may be `NOT_APPLICABLE` only when the output-class registry does not require it. Generator rationale is never visual/UX/production evidence.


## CP19 — Coverage + Truth + Package Integrity

CP19 closes the final-package semantic boundary left after multi-lens evaluation. `registries/package-integrity.json` maps every output class to required QA records and a required surface profile. `schemas/coverage-record.schema.json` requires durable artifact/evidence representation for every required surface. `schemas/claim.schema.json` makes factual, illustrative, placeholder, and reference assertions explicit; factual-looking numbers/claims without provenance are blocked. `schemas/package-integrity.schema.json` binds QA, coverage, claims, artifact validity, approval gates, evaluation/calibration, and delivery eligibility into one final integrity record. `scripts/validate-cp19-package-integrity.mjs` recomputes these conditions and rejects `APPROVED`/`HANDOFF_READY` when any required condition is missing.

Output-class systemization is also enforced against `registries/output-classes.json` at the final-package boundary:
- `REQUIRED` demands an `APPROVED` system record, a document reference, decision references, and evidence references.
- `TASK_APPROPRIATE` accepts a compiled/approved system, or an explicit `NOT_APPLICABLE` decision with a reason and evidence references.
- `NOT_REQUIRED` never forces a design system.
- Draft and review packages remain able to carry incomplete systemization work; the final-state policy is applied only to `APPROVED` and `HANDOFF_READY`.

The package schema constrains the shape of this record. The CP19 validator applies the registry-driven policy so policy is not duplicated as a hard-coded class list in the schema. Positive and negative systemization fixtures are run through the same policy function used for real package validation.


## Optional Design Dials and Objective Visual Metrics

Design Dials are optional concept-level controls for material variance, motion, and density trade-offs. They are loaded only when a user preference or unresolved creative decision makes an axis consequential. Dials express intent and rationale; they do not replace the Visual World, Creative Brief, concept diversity calculation, accessibility constraints, or human approval boundaries.

Objective Visual Metrics are optional raw measurements bound to an exact artifact reference, SHA-256, scope, tool/version, procedure, environment, timestamp, and evidence refs. They may support AUDIT, REDESIGN, and before/after comparisons when measurable questions exist. They never produce a universal aggregate score, impose global aesthetic thresholds, or substitute for rendered inspection, Design/UX/Production judgment, Craft Floor, Whole-Page Review, or Audit Coverage. Unmeasurable values must state their limitation; unavailable tools do not block unrelated creative work.


The initial source-metrics collector is deliberately narrow and dependency-free: it inventories common CSS/Tailwind color, type-size, radius, shadow, arbitrary-value, inline-style, and !important signals. Its output is raw evidence, not a pass/fail aesthetic detector. Browser, responsive, contrast, and image measurements remain capability-dependent and are recorded only when actually observed.


## Reference Intake + Site Review (CP20)

Reference Intake follows a strict precedence: accessible user/project references first; idea-only briefs are inferred and researched only when material uncertainty could change a decision; explicit research requests search directly; and users who decline research receive an original direction. The optional one-question prompt is used only for non-trivial work with materially unresolved direction. External research is never a prerequisite.

Site Review is an optional, provider-neutral inspection workflow for existing websites and rendered previews. It composes existing `browser_recon`, `visual_inspection`, and `ux_qa` capabilities, and records page/viewport coverage, safe user journeys, evidence-backed findings, limitations, and disposition in `schemas/site-review.schema.json`. It distinguishes live browser inspection from supplied screenshots and static-source review. Responsive claims require observed desktop and mobile states for every declared page. It complements Whole-Page Review; it does not replace it, and it does not turn the skill into a crawler or runtime.

## Interaction Contracts (CP21)

Interaction Contracts are an optional, provider-neutral behavioral model for a component or flow. `schemas/interaction-contract.schema.json` records states with lifecycle, ownership, and invariants; typed events; guards that read declared payload fields; effects with observable feedback; and transitions with evaluation priority, reversibility, and interruption policy. Guidance is `creative/interaction-contracts.md`; the deterministic gate is `scripts/validate-cp21-interaction-contracts.mjs`.

The contract is separate from the visual Motion Contract in `schemas/motion.schema.json`. Motion stays a presentation layer: a transition may reference a motion record, and a motion record never defines states, events, guards, or transitions. Activation is complexity-driven and requires at least one declared signal, so static artwork and simple graphics do not carry a contract, and it is not a mandatory lifecycle stage. The validator rejects duplicate or unreachable states, undefined events, invalid transition endpoints, contradictory transitions, dead ends, transient states without observable feedback, cancellable states without a cancel path, and reversible transitions without a matching undo. It checks declared records only and does not prove built behavior. UX Judge and Site Review keep ownership of post-hoc inspection.

## Interaction Resilience (CP22)

Interaction Resilience is the optional recovery and accessibility subcontract of an Interaction Contract. `schemas/interaction-resilience.schema.json` refers to one contract by id and to its states and transitions by stable id. It records state coverage and per-operation failure, retry, cancel, exit, and idempotency expectations, plus accessible name and role per state, keyboard, focus, and announcement behavior per transition, and reduced-motion links to the Motion Contract. Guidance is in `creative/interaction-contracts.md`; the deterministic gate is `scripts/validate-cp22-interaction-resilience.mjs`.

Applicability is explicit and derived from the contract, so static artwork and simple components carry no runtime states. The record never redefines behavior and never carries motion values. Rendered keyboard, focus, and screen-reader inspection stays with UX Judge, accessibility review, and Site Review.

## Information Architecture and Navigation (CP23)

Information Architecture and Navigation is the first record of the optional Experience Architecture capability. `schemas/information-architecture.schema.json` models a node hierarchy with stable ids, optional roles and audiences, navigation models, and cross links. Guidance is `creative/experience-architecture.md`; the deterministic gate is `scripts/validate-cp23-information-architecture.mjs`.

Activation is complexity-driven and checked against the declared structure, so single-screen and simple creative work carry no record, and it is not a mandatory lifecycle stage. The gate rejects duplicate ids, orphans, cycles, invalid nesting, navigation inconsistencies, role leaks, and destinations a role cannot reach. Pages carry a route id that the later Screen Map traces to. The record is authored pre-design intent. Observed findings stay with Site Review and UX Judge. Frontend implementation stays downstream.

## Journeys, Task Flows, and Screen Map (CP24)

Journeys, Task Flows, and Screen Map is the second record of the optional Experience Architecture capability. `schemas/journey-screen-map.schema.json` consolidates roles and jobs, journeys with branches, failure, and recovery paths, and a Screen Map, so the chain job, journey, step, and screen resolves inside one record. Guidance is `creative/experience-architecture.md`; the deterministic gate is `scripts/validate-cp24-journey-screen-map.mjs`.

Activation is complexity-driven and checked against the declared model, so single-screen and simple creative work carry no record. The optional link to the Information Architecture record keeps route ids and role visibility consistent. The record is authored intent; post-hoc evidence stays with Site Review and UX Judge.

## Content and Entity Model (CP25)

The Content and Entity Model is the third and last record of the optional Experience Architecture capability. `schemas/content-entity-model.schema.json` models entities, attributes of semantic types, relationships with cardinality, collection and detail views, and references from screens, journeys, and patterns. Guidance is `creative/experience-architecture.md`; the deterministic gate is `scripts/validate-cp25-content-entity-model.mjs`.

Activation is complexity-driven and checked against the declared model, so a single-entity product carries no record. Lifecycle and localization appear only when relevant. The model is semantic: it does not duplicate a database schema or CMS configuration and carries no visual presentation. The gate also rejects such vocabulary in the schema.

## System Source Intake (CP26)

System Source Intake is the first record of the optional System Intelligence capability. `schemas/system-source-intake.schema.json` records which semantic sources of an existing system were inspected, with stance, freshness, per-category authority, facts with observations, conflicts, and unresolved questions. Guidance is `research/system-source-intake.md`; the deterministic gate is `scripts/validate-cp26-system-source-intake.mjs`.

Activation is signal-driven, so new products carry no record. Source types are semantic and providers stay optional. The record neither duplicates Reference Intelligence nor compiles or redesigns a system, and the Design Program binds it only through the optional `systemSourceIntakeId`.

## System Relationship (CP27)

System Relationship is the second record of the optional System Intelligence capability. `schemas/system-relationship.schema.json` records the relationship mode (`ADOPT`, `EXTEND`, `EVOLVE`, `NEW_DIRECTION`, `REPLACE`, `PARALLEL`), retained and uninherited anchors, decision evidence, changes, consumer impact, migration approval, and isolation. `MIGRATE` is a plan, not a mode. Guidance is `creative/design-system.md`; the deterministic gate is `scripts/validate-cp27-system-relationship.mjs`.

No new compiler is added. `schemas/design-system.schema.json` gains optional token layers with alias lineage and variants, component contracts, pattern contracts, and version and compatibility metadata. The Design Program binds the record through the optional `systemRelationshipId` and `systemRelationshipMode`.

## System Proof and Governance (CP28)

System Proof and Governance is the third and last record set of the optional System Intelligence capability. `schemas/system-proof.schema.json` links requirements to rendered evidence bound through `render-attestation` and to existing Whole-Page Review, Craft Floor, Site Review, and package-integrity results. `schemas/system-governance.schema.json` records version lifecycle, provenance, compatibility, deprecation, migration, consumer usage, and drift classification. Guidance is `qa/design-system.md` and `qa/drift.md`; the deterministic gate is `scripts/validate-cp28-system-proof-governance.mjs`.

Schema validation alone is never system proof. Drift extends the four classes of `qa/drift.md` and adds no second drift engine. The Design Program binds the records through the optional `systemProofId` and `systemGovernanceId`.

## Package System Binding (CP29)

Package System Binding connects System Intelligence to the Design Package. `schemas/design-package.schema.json` gains optional `systemVersion`, `systemProofRef`, and `systemGovernanceRef` in its `designSystem` record, and `scripts/validate-cp29-package-system-binding.mjs` checks them against the proof and governance records. Guidance is `qa/final-design-package.md` and `handoff/implementation.md`.

The binding does not replace the CP19 systemization policy or package-integrity gate. Packages without a bound system are unchanged.
