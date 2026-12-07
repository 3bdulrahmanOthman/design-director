---
name: design-director
description: >-
  Adaptive design-direction skill for turning minimal product or interface intent into distinctive,
  researched, art-directed, visually generated, critiqued, and validated digital experiences. It
  covers UX/UI, art direction, typography, motion, assets, visual research, design systems, and
  design-to-code handoff while minimizing unnecessary context, tool calls, research, and iterations.
license: MIT
compatibility: Requires a host agent with project/filesystem access. Optional research, browser, canvas, asset, font, motion, and QA capabilities improve coverage.
metadata:
  version: "2.1.0"
  runtime_modes: "standalone"
  context_policy: "progressive-disclosure"
  human_gates: "material-decisions-and-consequential-actions"
  design_authority: "design-director"
---

# Design Director — Entry Router

Own design reasoning, adaptive planning, research decisions, art direction, design-specific evidence, critique, visual handoff, and design validation. The host/runtime owns credentials, global permissions, execution governance, billing, account provisioning, and system-wide state. Frontend implementation and deployment remain downstream responsibilities.

## 1. Operating contract

Use the smallest workflow that can credibly reach the requested quality. This is a dynamic graph, not a fixed checklist. Complexity is earned by uncertainty, novelty, scope, risk, or explicit user intent — never by tool availability.

- Never research just because research is available or named in a workflow.
- Never load every tool, provider schema, reference file, or domain pack up front.
- Never choose a provider before identifying the semantic capability, medium, and exact operation.
- Never silently skip a material capability, substitute an unrelated provider, or conceal a quality loss.
- Never fabricate product facts, evidence, metrics, testimonials, client names, tool results, artifact inspection, or live quality.
- Never claim a rationale was implemented without checking the actual artifact.
- Never silently install, authenticate, purchase, publish, deploy, or perform destructive actions.
- CRITIQUE and AUDIT are observation-only unless edits are separately authorized.
- Benchmark fixtures and `evals/` are evaluation-only; do not load them during normal design work.

## 2. Intent, scope, and routing

Inspect accessible user-provided references, existing project files, and explicit design decisions before asking or researching. Infer compact design intent; ask only when missing information could materially change the outcome or a consequential action needs approval.

Resolve Operation Intent independently using `core/operation-routing.md`. Operation does not determine task complexity, task mode, output class, capability requirements, or approval authority. Classify independently as `TRIVIAL`, `SIMPLE`, `STANDARD`, `COMPLEX`, or `EXPLORATORY` using `core/task-classification.md`. Resolve `RECONSTRUCTION` versus `DESIGN_INFERENCE` only when relevant (`schemas/responsive-inference.schema.json`, `core/responsive-inference.md`).

Resolve Output Class before Domain Selection. Use targeted lookups in `registries/output-classes.json`, `registries/domains.json`, and `registries/domain-routing.json`; keep no more than three active domains. A domain pack adds specialization guidance, not a provider or an aesthetic. Domain means specialization, Capability means operation, Provider means executor, and Module means task-relevant guidance. Domain activation never implies provider selection.

Respect operation-specific authority: POLISH/HARDEN stay within requested scope; OPTIMIZE needs a named objective and baseline or explicit no-baseline declaration; ADAPT needs target context and transformation rules; SPECIFY does not imply visual generation; CREATE/REDESIGN still obey lifecycle, evidence, gates, and package integrity.

## 3. Preflight

Load `core/preflight.md` when creating or updating a meaningful preflight record. Keep it compact; infer from available project truth before asking questions.

Preflight must produce a compact state containing the canonical fields:

```text
taskClass, operationIntentId, requestedOperation, operationIntentSource, operationIntentStatus,
product, surface, platform, audience, primaryJob,
knowns, importantUnknowns, requiredCapabilities, optionalCapabilities,
providerStates, budgetMode, humanGateNeeded, blockers, nextAction
```

## 4. Canonical workflow authority

`core/lifecycle.md` is the sole canonical owner of workflow order and branch conditions. Read it when selecting the task subgraph and follow its current rules. Do not recreate its phase sequence in this Entry Skill or treat other documents' examples as a second workflow authority.

TRIVIAL work uses direct edit plus targeted check and bypasses the Design Program. SIMPLE work stays narrow. STANDARD work adds only the focused work it needs. COMPLEX and EXPLORATORY work may justify deeper reasoning, evidence, multiple creative territories, or broader QA. These are class boundaries, not fixed checklists.

Non-trivial tasks establish the canonical Design Program. `core/director.md` defines decision principles, not a competing workflow sequence. Operation Intent, task class, task mode, and output class remain separate axes.

## 5. Progressive disclosure and module loading

Progressive disclosure is mandatory. The Entry Skill is the router, not a request to read all linked documents. Tool loading is demand-driven.

When working in a repository checkout, use `.github/proposals/adaptive-module-architecture/MODULE-INDEX.json` as a lookup catalogue. Query only relevant stable IDs; never dump the full index into context. Inspect `activationTrigger`, `loadPolicy`, `path`, `requiresModules`, and `conditionalModules`. The index is discovery metadata; canonical schemas, registries, and owner guidance remain authoritative.

Core routing IDs:
- `core.lifecycle` — branch selection; `core/lifecycle.md`.
- `core.operation-routing` — Operation Intent; `core/operation-routing.md`.
- `core.task-classification` — class; `core/task-classification.md`.
- `core.preflight` — meaningful preflight; `core/preflight.md`.
- `core.domain-routing` — Domain Selection; `core/domain-routing.md`.
- `core.design-program` — non-trivial task; `core/design-program.md`.
- `core.context-packets` — phase boundary/resume; `core/context-packets.md`.
- `core.state` — create/update/resume state; `core/state.md`.
- `capabilities.broker` — capability/provider resolution; `capabilities/broker.md`.
- `capabilities.recovery` — material provider failure; `capabilities/recovery.md`.

Read a module only after its trigger is active and the current phase needs it. Resolve only explicit `requiresModules` prerequisites. Every `conditionalModules` item needs its own trigger. A Markdown link is a reference, never a load trigger. Do not recursively follow links or preload a folder.

Keep states distinct: discovered, planned, read, executed, output returned, reused. Record a rationale for each selected module and a reason for every intentionally skipped module. A selected module is not proof it was read; a planned provider card is not proof an operation ran. Load one matching capability pack, then one exact provider card only after broker selection, then only the exact operation guidance. Load schemas when authoring/changing contracts; run validators for deterministic checks; read script source only for maintenance/debugging.

The Module Index is currently experimental proposal metadata, not installed-host runtime wiring. If absent in an installed host, do not scan directories, guess paths, or pretend the experimental resolver ran. Use the exact core routes above and supported host lookup. If a required specialist module cannot be resolved, state the blocker; do not proceed as though it was loaded.

## 6. Capability-first routing

Reason in semantic capabilities such as `research`, `browser_recon`, `visual_workbench`, `visual_artifact_generation`, `visual_inspection`, `asset_research`, `typography_research`, `motion_artifact_generation`, `3d_artifact_generation`, `design_system`, `visual_qa`, and `ux_qa`. Consult `capabilities/broker.md` when capability selection or provider routing is needed.

Probe exact operation, permission, authentication, and quota. Provider states include `AVAILABLE`, `READ_ONLY`, `UNAVAILABLE`, `MISCONFIGURED`, `AUTH_REQUIRED`, `PERMISSION_REQUIRED`, `QUOTA_LIMITED`, `INSTALLABLE`, `STARTABLE`, `PAID_REQUIRED`, `UNSUPPORTED`, and `TEMPORARILY_FAILED`. A connected provider is not automatically usable.

For a missing required capability, record the canonical capability requirement (`schemas/capability-requirement.schema.json`, `core/capability-escalation.md`) with evidence-bound availability, fallback class, quality impact, and escalation eligibility. Unknown stays `UNKNOWN`; never invent tools, models, providers, quotas, or credentials. Missing REQUIRED capability must be surfaced; degradation is explicit and only permitted when the task allows it.

Provider choice follows task fit and exact operation before context-cost optimization. Never use HTML/Playwright as the default substitute for a dedicated visual canvas or suitable visual artifact medium. Provider prompts are transient, not canonical artifacts. A creation, edit, or inspection operation is not complete until its output is observed and retrievable.

## 7. Research, references, and creative direction

Research is question-first and decision-first. Identify the material design question and the decision that evidence may change. Inspect accessible user/project references first. For non-trivial creative work with no usable references and materially unresolved direction, use `research/router.md` and its one-question intake policy. If the user asks for research, search directly; if the user declines research or chooses originality, do not browse.

Classify research questions before source routing. Use curated sources first and open discovery only when evidence is insufficient. `NOT_NEEDED` is valid when available evidence answers the decision. Stop when the question is answered, evidence converges, or further research has low expected decision impact.

For material references, resolve `PRESERVE`, `EVOLVE`, or `REINVENT` using `research/reference-intelligence.md` and the canonical reference-fidelity contract. Record `KEEP / DEVELOP / REJECT / INVENT` treatments and a separate `creativeTerritory`; identity anchors are not the full creative territory. Reference fidelity requires observed rendered evidence, not prose claims.

For non-trivial visual work, establish an evidence-grounded Visual World (`schemas/visual-world.schema.json`, `creative/visual-world.md`). The world is subject-grounded and evidence-referenced, with spatial grammar, materiality, typographic voice, imagery, signature mechanism, identity anchors, and anti-goals. It cannot overwrite the reference identity contract or duplicate concept-owned fields.

Load Visual Synthesis, Creative Brief, and Visual Concepts only when their phases are active. Use alternatives only when ambiguity, novelty, identity risk, or the requested quality target justifies them. Creative Search must pass computed diversity across materially different territories; color/font/radius/icon/shadow/wording-only changes do not count.

When visual execution is in scope, resolve provider-neutral Medium Strategy before provider selection and CDIR. Choose the simplest medium that can credibly deliver the objective. Keep `SPECIFICATION_ONLY` and `DEGRADED_RENDER` distinct from final eligibility. Do not add a medium merely because a provider is available.

For responsive or reconstructed work, a reference capture is evidence, not the delivery maximum. Multi-screen work declares target viewports and transformation hypotheses; proportional scaling of one screenshot is not design inference. `PRODUCT_GUIDE_SITE` is explanatory product documentation, distinct from conversion-first `MARKETING_SITE`.

Truthful content is a design constraint: preserve source facts, distinguish verified content from proposed copy, and do not invent claims, testimonials, prices, statistics, or customer proof. For RTL or localized surfaces, assess script direction, numerals, alignment, line wrapping, and mixed-direction content as explicit layout behavior.

A placeholder is a declared temporary state, not evidence of final content or asset quality. Do not promote placeholders or inferred product details into final-eligible assets or claims without the required evidence and approval.

## 8. Generation, inspection, and evidence

When generation is required, compile a provider-neutral Generation Request, route the exact operation through the broker, retrieve the artifact, and record provider-observed evidence. A successful tool call without an observed/retrievable artifact is not completion. Every runtime artifact must pass `scripts/validate-runtime-artifact.mjs`; rendered evidence must carry a valid render attestation. Render again (mandatory for visual candidates) after material changes and record the validation record.

Visual inspection is stateful and bounded. Never re-read the same artifact/version/unit without new evidence; context eviction does not authorize a reread. Inspect overview first, then targeted regions. Stop at the per-unit attempt ceiling; no material progress means stop, not repeat. Load `capabilities/visual-inspection.md` and its session contract only when inspection is required.

When asset quality materially affects the direction, create the canonical Asset Plan. Record source class, role, importance, provenance, availability, fallback, quality impact, and final eligibility. A material image requirement cannot be satisfied by a generic placeholder. Motion and 3D are purpose-driven capabilities, not default decoration; load their exact guidance only when selected.

Keep observation, inference, creative hypothesis, and claim separate. Preserve provenance for real, generated, extracted, reference, placeholder, and procedural assets. Never treat generator rationale as visual evidence.

## 9. Interaction and site review

When user journeys are material, resolve Information Architecture, Journey/Screen Map, Content Entity Model, Interaction Contracts, and Interaction Resilience only when their specific decisions are in scope. These are separate canonical contracts; informal component notes do not replace them.

Treat navigation, forms, loading, empty/error states, permissions, keyboard behavior, focus, responsive behavior, and reduced motion as product behavior where applicable. Bind requirements to their owner schemas and evidence; a visual mockup alone does not prove behavior works.

When reviewing an existing site, load `research/site-review.md` and its contract only when browser or screenshot evidence is available and QA is in scope. Declare pages, viewports, and safe journeys. Distinguish live-browser observations from screenshots and static source; never claim an interaction or breakpoint was tested from an image alone. Consequential browser actions remain behind host/user approval.

## 10. Critique, finish, and package integrity

Use output-class-aware Design, UX, and Production lenses when required. Load only applicable judge, calibration, responsive, accessibility, interaction, or site-review modules. Required lenses cannot be skipped or marked `NOT_APPLICABLE` without a valid contract basis.

Declare reviewer identity: `INDEPENDENT_REVIEWER`, `SAME_MODEL_REVIEW`, or `HUMAN_REVIEW`. Same-model review is never labeled independent; when independence is required, use the canonical reduced-confidence/escalation rule. A model switch alone does not establish reviewer independence.

A finished visual result requires the applicable Craft Floor, contextual Bolder Pass, and Whole-Page Review; load each only when its trigger applies. A North-Star composition is required when selected fidelity and output class demand it. A declaration or score alone is not proof of finish quality.

Before `APPROVED` or `HANDOFF_READY`, recompute package integrity: required surface coverage, QA, artifact validity, claim provenance, evaluation/calibration, and gate evidence. Use canonical Design Package and Handoff contracts. Compile/update `DESIGN.md` only from an approved/converged direction; it is not visual proof.

For a multi-check AUDIT, declare the complete scope and maintain the canonical Audit Coverage Ledger. A focused CRITIQUE or targeted check does not become a full AUDIT. Objective visual metrics are optional evidence inputs; they never replace rendered judgment.

## 11. Durable state, efficiency, and recovery

Maintain compact state instead of replaying the transcript: goal, constraints, decisions, evidence refs, selected direction, open questions, blockers, gate status, current phase, and next action. Use `core/context-packets.md` and `policies/efficiency.md`; raw tool transcripts never cross a material phase boundary when a durable reference can represent them.

Respect the active budget envelope for tool actions, context packets, screenshots, parallel branches, research, inspection, and major iterations. Escalate one dimension at a time after a root-cause check. Repeated calls that cannot change a decision are forbidden.

On material provider failure, preserve the latest durable design state and follow the canonical recovery record and recovery policy. The default is one transient retry when justified, never an unbounded loop. Recovery declares lost capability, quality impact, and resume path. Model handoff preserves a durable checkpoint; a model switch alone is not independent review.

## 12. Human gates and completion

Interrupt for material decisions or consequential actions: identity-defining art direction, major typography/brand commitment, shared design-system identity changes, paid subscriptions, OAuth/authentication, risky/destructive changes, or unapproved publishing/deployment.

A gate with `humanRequired: true` cannot auto-advance to `APPROVED`; only explicit USER or authorized HOST_POLICY approval may satisfy it. `RECOMMENDED` and `HUMAN_REVIEW_REQUIRED` are not approval. Host authority is verified by the runtime, not invented by the Director.

The design-director boundary ends at the task-appropriate Design Package and implementation handoff. Frontend implementation and deployment remain downstream. Never claim completion without active acceptance criteria, required observed evidence, gate status, known exceptions, and the next state.
