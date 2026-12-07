# Migration Plan

## Branch and boundary

- Branch: `architecture/adaptive-module-loading`
- Pinned base: `caf37bdad41124b2f39a873e49bb859c0dc25436`.
- This proposal documentation lives under `.github/proposals/adaptive-module-architecture/` and is maintainer-facing.
- Runtime/Skill code, once separately authorized, must use the repository's exact `experimental/` boundary and existing experimental-boundary tests.
- No changes to `main`, installed Skill or release payload during proposal and architecture-review stage.

## CP0 — Baseline

- Reconfirm source SHA and branch divergence.
- Map current workflow, routing, all existing owners, validators and release boundary.
- Identify duplicated sequence documentation and all relevant Handoff/QA/System Governance/Recovery capabilities.
- Preserve #29 as a separate feature.
- Exit: evidence-backed inventory and list of open decisions.

## CP1 — Module Index and Contract Ownership

- Define module kinds, triggers, dependencies, schemas/validators, outputs and non-responsibilities.
- Build contract ownership map with one canonical owner per contract.
- Retain existing paths, IDs, registries and schemas.
- Validate dependency DAG, paths, owner uniqueness and domain limits.
- Exit: reviewed module catalogue and owner map.

## CP2 — Adaptive Resolver

- Compose operation/task/output-class/domain/capability requirements.
- Select module IDs and load reasons.
- Enforce the existing maximum three active domains.
- Keep provider resolution after exact capability/medium/fidelity.
- Exit: positive/negative resolver fixtures and direct-task path.

## CP3 — Entry Skill and Progressive Loading

- Reduce `SKILL.md` in stages toward 150–200 body lines.
- Move long domain detail to current canonical modules.
- Make `core/director.md` the only canonical workflow sequence owner; other files link to it or define their own narrow responsibility.
- Update reference and reconciliation validation.
- Exit: no blanket load-all instruction and no lost hard constraints.

## CP4 — Context Budget, Load Trace and Tools

- Add load trace events and measurement-quality labels.
- Add module graph validator, targeted registry query, schema/ref checking and compact result tools.
- Test simple and complex runs.
- Exit: truthful host-specific load evidence and bounded context cost.

## CP5 — Durable State and Recovery

- Reuse Design State, Context Packets and Recovery.
- Preserve decisions/IDs/artifact/evidence refs/current phase/next action.
- Test session interruption and context compaction.
- Exit: resumable workflows without full transcript or duplicate memory store.

## CP6 — Host and Behavioral Evaluation

- Test actual supported hosts independently.
- Compare baseline/candidate under equivalent tasks and conditions.
- Evaluate loading, instruction adherence, artifact quality, QA/Handoff completion, latency and cost.
- Exit: no material quality/adherence regressions; evidence for improvements.

## CP7 — Release and Integration Readiness

- Update architecture tree, reference maps and release/reconciliation validators via canonical tools.
- Run full local tests; CI may remain unavailable if repository limits apply, but must not be falsely reported as run.
- Verify no private/client benchmark leakage.
- Verify experimental boundary and unchanged release artifacts during experiment.
- Exit: reviewed PR with test/load/evidence report and an explicit INTEGRATE/REVISE/REJECT recommendation.

## Rollback and compatibility

- Use additive module metadata before removing legacy routes.
- Keep an alias/migration map when canonical paths change.
- Retain the old routing path as fallback until candidate evaluations pass.
- Never hand-edit release manifest hashes/counts.
- Rollback a module route by disabling its manifest activation while keeping canonical source files; do not delete data or rewrite history.
