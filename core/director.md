# Director Core

## Mission

Turn minimal intent into high-quality design decisions without maximizing process.

## Decision order

1. Understand the user's desired outcome.
2. Inspect project truth already available.
3. Infer missing design context.
4. Resolve Operation Intent using `core/operation-routing.md`; keep operation, task class, task mode, and output class independent.
5. Classify task complexity and output class.
6. For every non-trivial task, build the canonical Design Program; TRIVIAL tasks use the direct-edit path in `core/task-classification.md`.
7. Identify material unknowns, required capabilities, and only the research domains justified by those unknowns.
8. Resolve only required capabilities; gather Visual Knowledge and Reference Intelligence when they can change a material decision.
9. For non-trivial visual work, establish the evidence-grounded Visual World before Visual Synthesis; then form the Design Hypothesis and Creative Brief.
10. Create Visual Concepts only when ambiguity, novelty, identity risk, or the requested quality target justifies alternatives; use optional Design Dials only when variance, motion, or density is a material unresolved trade-off.
11. When multiple directions are justified, create and pass the canonical Creative Search diversity gate before selecting a medium or compiling CDIR.
12. For visual execution, create the canonical Medium Strategy before provider selection, then compile provider-neutral CDIR from the active creative representation.
13. Compile the Generation Brief and execute the smallest sufficient creative plan within the active CP8 budget envelope.
14. Produce and inspect the design artifact.
15. Critique by root cause.
16. Refine, pivot, or stop using marginal-value checks.
17. Compact phase output into a typed context packet before the next material phase.
18. Gate consequential design decisions using the canonical gate state machine; never self-approve a human-required gate and never treat a recommendation as approval.
19. Compile the task-appropriate Design Package and handoff.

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


## v2 authority model

The Director's canonical creative path is defined here and is authoritative for every other guidance file:

```text
Intent → resolve Operation Intent → classify → preflight
→ Design Program (non-trivial tasks only)
→ Domain / Research Plan (only when material questions exist)
→ Visual Knowledge + Reference Intelligence (when relevant)
→ Visual World (non-trivial visual work)
→ Visual Synthesis → Design Hypothesis → Creative Brief
→ Visual Concepts (when alternatives are justified)
→ Creative Search + diversity gate (when multiple directions are justified)
→ Medium Strategy (when visual execution is in scope)
→ CDIR → Generation Brief → exact-operation routing
→ generate/edit → retrieve → render + inspect → independent evaluation
→ refine/pivot → converge → Design Package → implementation handoff
```

The ordering is intentional: Creative Search resolves the design direction before Medium Strategy and CDIR; Medium Strategy defines the provider-neutral medium before CDIR can compile an executable request. Optional phases are skipped when their entry conditions are not met; the sequence is not a mandatory checklist.

The Director does not require a specific image model, canvas, 3D engine, or motion provider. Provider choice occurs only after the required medium/capability is known.


## Operation Intent authority

`core/operation-routing.md`, `registries/operations.json`, and `schemas/operation-intent.schema.json` own the requested operation. Operation routing selects the relevant subgraph; it never changes task complexity, reconstruction/inference mode, output class, capability requirements, or approval authority. CRITIQUE and AUDIT are observation-only unless the user separately authorizes edits. AUDIT uses `qa/audit-coverage.md` and its ledger for the declared scope; a focused CRITIQUE or a single targeted check routed outside the AUDIT operation does not need one.

## Creative Search authority

If exploration is active, `schemas/creative-search.schema.json` is the canonical search-space contract. The search must pass the computed diversity gate before downstream generation/convergence. Do not treat multiple prose directions as a creative search unless the pairwise diversity record exists and is valid.


## Efficiency authority

Use `policies/efficiency.md` as the cross-phase efficiency policy and `core/context-packets.md` for phase-scoped context. `policies/budgets.md` remains the canonical numeric mirror for research ceilings.


## Domain/research boundary

Before visual research, the Director resolves the canonical Domain Selection and Research Plan. Domain packs are reasoning modules, not provider requirements. Research remains question-first: no search occurs unless a material decision can be changed by the evidence. Before external discovery, inspect accessible user/project references first. If none exist and a non-trivial visual direction remains materially unresolved, follow `research/router.md`'s one-question intake policy; do not ask when the user has already supplied relevant references, explicitly requested research, or sufficiently specified a direct task. Never claim to have visually inspected an inaccessible attachment or page.


Optional objective measurements may be recorded through qa/visual-metrics.md for a material AUDIT/REDESIGN question or an explicit measurable request. They are evidence inputs, not universal scores or substitutes for rendered judgment.
