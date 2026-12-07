# Migration Plan

## Branch and boundary

- Branch: `architecture/adaptive-module-loading`
- Pinned base: `caf37bdad41124b2f39a873e49bb859c0dc25436`.
- Proposal documents live under `.github/proposals/adaptive-module-architecture/` and are maintainer-facing.
- Runtime/Skill code, once separately authorized, must use the exact `experimental/` boundary and existing boundary tests.
- No changes to `main`, installed Skill or release payload during this documentation/architecture stage.

## AM-00 — Current-main baseline

- Reconfirm source SHA and branch divergence.
- Map workflow, routing, existing contract owners, validators and release boundary.
- Include Handoff, QA, Package, System Governance and Recovery.
- Preserve #29 as a separate feature.
- **Initial result:** [BASELINE-AUDIT.md](./BASELINE-AUDIT.md) and [WORKFLOW-AUTHORITY-MAP.md](./WORKFLOW-AUTHORITY-MAP.md).
- Exit: evidence-backed inventory and open decisions recorded.

## AM-01 — Module Index and Contract Ownership

- Define module kinds, triggers, conditional/required dependencies, resources and non-responsibilities.
- Build a machine-readable Module Index from existing canonical paths.
- Build a machine-readable Contract Ownership Index with role-specific owners.
- Retain existing paths, IDs, registries and schemas.
- Verify dependency semantics, path references, owner uniqueness and domain limits.
- **Initial result:** [MODULE-INDEX.json](./MODULE-INDEX.json), [CONTRACT-OWNERSHIP.json](./CONTRACT-OWNERSHIP.json), and [CP0-AM01-RESULT.md](./CP0-AM01-RESULT.md).
- Exit: reviewed module catalogue and owner map; activation triggers remain provisional until behavioral validation.

## AM-02 — Adaptive Resolver

- Consume operation/task/output-class/domain/capability records.
- Select module IDs and load reasons without reclassifying tasks or reselecting domains.
- Enforce the existing maximum of three active domains.
- Keep provider resolution after exact capability/medium/fidelity/operation.
- Exit: positive/negative resolver fixtures and direct-task path.

## AM-03 — Entry Skill and Progressive Loading

- Reduce `SKILL.md` in stages toward 150–200 body lines.
- Move long detail to canonical modules rather than duplicate copies.
- Keep `core/director.md` the sole canonical workflow sequence owner.
- Update reference and reconciliation validation.
- Exit: no blanket load-all instruction and no lost hard constraints.

## AM-04 — Context Budget, Load Trace and Tools

- Add load trace events and measurement-quality labels.
- Add module graph validator, targeted registry query, schema/reference checks and compact result tools.
- Test simple and complex runs.
- Exit: truthful host-specific load evidence and bounded context cost.

## AM-05 — Durable State and Recovery

- Reuse Design State, Context Packets and Recovery.
- Preserve decisions/IDs/artifact/evidence refs/current phase/next action.
- Test session interruption and context compaction.
- Exit: resumable workflows without full transcript or duplicate memory store.

## AM-06 — Host and Behavioral Evaluation

- Test actual supported hosts independently.
- Compare baseline/candidate under equivalent tasks and conditions.
- Evaluate loading, instruction adherence, artifact quality, QA/Handoff completion, latency and cost.
- Exit: no material quality/adherence regressions; evidence for improvements.

## AM-07 — Release and Integration Readiness

- Update architecture tree, reference maps and release/reconciliation validators through existing tooling.
- Run the full local suite; never claim CI ran if it did not.
- Verify no private/client benchmark leakage.
- Verify experimental boundary and unchanged release artifacts during experimentation.
- Exit: reviewed PR with test/load/evidence report and INTEGRATE/REVISE/REJECT recommendation.

## Rollback and compatibility

- Use additive module metadata before removing legacy routes.
- Keep an alias/migration map when canonical paths change.
- Retain old routing behavior as fallback until candidate evaluations pass.
- Never hand-edit release manifest hashes/counts.
- Roll back a module route by disabling its manifest activation while retaining canonical source files; do not delete data or rewrite history.
