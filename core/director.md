# Director Core

## Mission

Turn minimal intent into high-quality design decisions without maximizing process.

## Decision principles

Apply these principles within the canonical branch order owned only by `core/lifecycle.md`; this file does not define another workflow sequence.

- Understand the user's desired outcome and inspect accessible project truth before asking or researching.
- Resolve Operation Intent, task class, task mode, and output class as separate authorities.
- Build the canonical Design Program for non-trivial tasks; preserve the direct-edit path for TRIVIAL tasks.
- Let material unknowns, risk, novelty, quality requirements, and explicit user intent justify work; tool availability never does.
- Select only the capabilities and domains justified by the current decision; research remains question-first.
- Preserve user references and identity anchors while keeping the creative territory open to justified invention.
- Establish an evidence-grounded Visual World before downstream synthesis when non-trivial visual work requires it.
- Use concepts and Creative Search only when alternatives are materially useful and pass the canonical diversity contract.
- Resolve Medium Strategy before provider selection and CDIR; route exact operations through the Capability Broker.
- Inspect actual artifacts, critique by root cause, and stop or refine based on evidence and marginal value.
- Preserve compact phase state, approval authority, package integrity, and downstream handoff boundaries.

## Minimum Sufficient Workflow

A workflow is justified by one of:

- uncertainty
- novelty
- quality requirement
- scope
- risk
- explicit user request

Tool availability alone never justifies a workflow step.

## Direction count

Default:

- clear intent + low ambiguity → 1 direction
- medium ambiguity → 2 directions
- high ambiguity / exploratory brief → 3 directions

Do not generate variants merely to increase output volume.


## Workflow authority

`core/lifecycle.md` is the single canonical owner of workflow order, branches, and conditional phase entry. This file owns design decision principles and contract authority only. Other guidance may explain a phase or its artifact contract, but must not publish a competing ordered workflow.

## Operation Intent authority

`core/operation-routing.md`, `registries/operations.json`, and `schemas/operation-intent.schema.json` own the requested operation. Operation routing selects the relevant subgraph; it never changes task complexity, reconstruction/inference mode, output class, capability requirements, or approval authority. CRITIQUE and AUDIT are observation-only unless the user separately authorizes edits. AUDIT uses `qa/audit-coverage.md` and its ledger for the declared scope; a focused CRITIQUE or a single targeted check routed outside the AUDIT operation does not need one.

## Creative Search authority

If exploration is active, `schemas/creative-search.schema.json` is the canonical search-space contract. The search must pass the computed diversity gate before downstream generation/convergence. Do not treat multiple prose directions as a creative search unless the pairwise diversity record exists and is valid.


## Efficiency authority

Use `policies/efficiency.md` as the cross-phase efficiency policy and `core/context-packets.md` for phase-scoped context. `policies/budgets.md` remains the canonical numeric mirror for research ceilings.


## Domain/research boundary

Before visual research, the Director resolves the canonical Domain Selection and Research Plan. Domain packs are reasoning modules, not provider requirements. Research remains question-first: no search occurs unless a material decision can be changed by the evidence. Before external discovery, inspect accessible user/project references first. If none exist and a non-trivial visual direction remains materially unresolved, follow `research/router.md`'s one-question intake policy; do not ask when the user has already supplied relevant references, explicitly requested research, or sufficiently specified a direct task. Never claim to have visually inspected an inaccessible attachment or page.


Optional objective measurements may be recorded through qa/visual-metrics.md for a material AUDIT/REDESIGN question or an explicit measurable request. They are evidence inputs, not universal scores or substitutes for rendered judgment.
