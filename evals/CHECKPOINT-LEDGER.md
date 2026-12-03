# Checkpoint Ledger — design-director 2.1.0

v2.1.0 release checkpoint lineage. The previous public v1.0.0 tree remains the historical baseline; CP0–CP12 document the staged v2 rewrite and release line; CP13–CP29 document the post-release contract/design-engine hardening line.

Canonical checkpoint identity: `evals/checkpoints/canonical-map.json` (validated by `scripts/run-checkpoints.mjs`).

| Checkpoint | Baseline status | Evidence | Review |
|---|---|---|---|
| CP0 | PASS | architecture review + pack | reconciled against implementation |
| CP1 | PASS | core + schemas + pack | state contract aligned |
| CP2 | PASS | capability registry + provider state + pack | exact operation enforced |
| CP3 | PASS | research registry/evidence + pack | adaptive research enforced |
| CP4 | PASS | thesis/brief/concepts + pack | synthesis, meaningful diversity, anti-generic gate |
| CP5 | PASS | generation/canvas contracts + pack | provider claims require artifact evidence |
| CP6 | PASS | critique/verification + pack | root-cause refinement |
| CP7 | PASS | recovery matrix/policies + pack | side-effect boundaries explicit |
| CP8 | PASS | context/token/QA economy + pack | budgets and compression enforced |
| CP9 | PASS | handoff/QA/accessibility + pack | visual and functional separated |
| CP10 | PASS (contract-level) | fixed benchmark suite + pack | live model/provider quality and pairwise review remain host-specific |
| CP11 | PASS (contract-level) | stress scenarios + pack | offline stress contracts validated; live stress NOT_RUN |
| CP12 | PASS (release candidate) | package validation + pack | remaining limitations documented |
| CP13 | PASS (contract + deterministic boundary harness) | gate/state schema + host-authority context + state-to-state transition harness + negative fixtures | material state transitions and approval authority enforced before advancement |
| CP14 | PASS (contract + deterministic medium/output harness) | output-class + medium-strategy schemas + compatibility registry + fallback eligibility fixtures | canonical medium selection and output-class compatibility enforced before generation |
| CP15 | PASS (contract + deterministic reference/fidelity harness) | reference analysis/fidelity schemas + identity treatment rules + negative fixtures | reference identity and fidelity are enforced against the actual design subject |
| CP16 | PASS (contract + deterministic creative-search harness) | Creative Search schema + computed diversity + negative fixtures | materially distinct directions are required before convergence |
| CP17 | PASS (contract + deterministic routing harness) | domain selection + research-plan schemas + bounded routing rules | domains/research are need-driven, bounded, and question-first |
| CP18 | PASS (contract + deterministic evaluation harness) | judge-result + calibration schemas + output-class lens policy | required evaluation lenses, calibration, and independence are enforced |
| CP19 | PASS (contract + deterministic package-integrity harness) | coverage + claim + package-integrity schemas + negative fixtures | final status is fail-closed on coverage, truth, QA, artifacts, gates, evaluation, and delivery |
| CP20 | PASS (contract + deterministic semantic validator + local live fixture review) | Site Review schema + page/viewport/journey evidence contract + semantic validator | local live fixture review, screenshot-only review, static-source review, and negative invariants executed; production live review external |
| CP21 | PASS (contract + deterministic semantic validator + fixtures) | Interaction Contract schema + state/event/guard/transition semantics + motion separation | three positive and nineteen negative fixtures executed; no built-interface behavior is claimed |
| CP22 | PASS | Recovery, keyboard, focus, and accessibility subcontract referencing Interaction Contract ids | three positive and sixteen negative bundles executed; no built-interface behavior is claimed |
| CP23 | PASS | Information Architecture and Navigation: stable-id hierarchy, roles, navigation, per-role reachability | three positive and twenty-one negative fixtures executed; no built-interface behavior is claimed |
| CP24 | PASS | User Journey, Task Flow, and Screen Map: job to journey to step to screen traceability, failure and recovery coverage | two positive and twenty negative bundles executed; no built-interface behavior is claimed |
| CP25 | PASS | Content and Entity Model: entities, relationships, views, references, semantic only | two positive, one omitted-activation, and twenty-one negative fixtures executed; no built-interface behavior is claimed |
| CP26 | PASS | System Source Intake: semantic sources, inspection status, per-category authority, conflicts, freshness | four positive and twenty-one negative fixtures executed; no inspection of a real system is claimed |
| CP27 | PASS | System Relationship modes with strengthened token, component, pattern, and compatibility contracts | seven positive and thirty-four negative bundles executed; no real system is evaluated |
| CP28 | PASS | System Proof and Governance: rendered-evidence-linked proof coverage, version lifecycle, deprecation, migration, drift classification | four positive and thirty-five negative bundles executed; no real render or system is evaluated |
| CP29 | PASS | Package System Binding: system version, proof, and governance identified by the Design Package | three positive and fifteen negative bundles executed; the CP19 gate is unchanged |

Current candidate status at the inspected main-head baseline: CP3 = PASS (contract-level, maintainer-recorded); CP12 = NOT_RUN (current release acceptance not completed); CP17 = PASS (contract + deterministic routing harness, maintainer-recorded); CP20 = PASS (contract + deterministic semantic validator + local fixture review, maintainer-recorded). The prior CP12 `PASS` is historical baseline evidence, not current release approval.

The inspected `main` commit `85f0bbac151b266543fdc6b4d51a1346670d6af0` completed push-triggered CI run #2 (run ID `46958939385`) successfully on 2026-12-02. The earlier candidate record for PR #1 described a failed `renderer-security` attempt as run #14; preserve it as a historical failed attempt, not as the result for that main-head commit. CI success is scoped to its exact commit and configured workflow. CP12 release acceptance remains `NOT_RUN`, and live provider/runtime evidence remains `NOT_RUN`; neither is inferred from static or local-fixture validation.

SKILL body-line ceiling re-baselined 460 → 480 for CP20 (2026-11-29), covering reference-intake and Site Review routing plus their disclosure-map entries. `context-audit` and `validate-skill` enforce the same ceiling.

## Review rule

Green syntax/tests do not equal live integration proof. Provider use, real model quality, quota state, and token measurements must be recorded only when observed in the target runtime.
