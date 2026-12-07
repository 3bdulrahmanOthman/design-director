# Evaluation Plan

## 1. Evaluation arms

- **Baseline:** current main and current host loading behavior.
- **Candidate:** current main plus the modular router/index/progressive loading changes.

Use equivalent fresh sessions, prompts, references, assets, permissions, model/version, host/version, provider availability and budget. Randomize output labels for reviewers. Repeat stochastic cases and report variance.

## 2. Scenario matrix

| Scenario | Expected route |
|---|---|
| Small button copy/style edit | Direct edit + targeted QA |
| SaaS marketing landing page | Web marketing + relevant creative modules; VEP only when material |
| Functional analytics dashboard | Product UI + data visualization + interaction/UX; no decorative effects by default |
| Brand identity exploration | Brand identity + Visual World/illustration/typography only as needed |
| Editorial/content page | Editorial + content + typography + imagery |
| Technical architecture diagram | Relevant product/technical illustration + data relationships; semantic text equivalent |
| Motion-led experience | Motion + interaction + performance + exact rendering capability |
| Multi-route product site | Experience Architecture + journeys/screen map + per-route QA as required |
| Explicit editable VEB request | VEP/VEB guidance + Workbench + Inspection after medium/exact operation |
| Audit-only request | Targeted audit/QA; no generation unless requested |
| Handoff-only request | Design Package/Handoff/fidelity modules; no unrelated research |
| Long-running exploration | Durable packets/state and recovery with selected refs |

## 3. Negative and boundary cases

- Direct task loads all domains.
- More than three active domains.
- Capability selection accidentally treated as provider invocation.
- Provider docs loaded before medium/fidelity/exact operation.
- Markdown reference causes transitive loading of all siblings.
- Circular dependency or unknown module path.
- Duplicate contract owner.
- Schema loaded despite no authoring/validation need.
- Full registry loaded when targeted query exists.
- A token estimate is reported as actual.
- Critical policy dropped on budget overflow.
- Context compaction loses accepted decision or artifact ref.
- Stale VEP/asset plan/concept silently reused.
- VEB is claimed without artifact retrieval.
- Same generator self-review is reported as independent.
- Release manifest changes during an experiment.
- Private/client fixture leaks into public repository.

## 4. Metrics

Report separately:
- task completion and correctness;
- instruction/authority adherence;
- selected vs planned vs actually read modules;
- irrelevant file reads and repeated reads;
- input/output tokens and measurement type;
- tool calls, output bytes, latency and cost;
- context compaction/resume success;
- rendered quality and execution fidelity;
- design/UX/production QA results;
- accessibility/responsive/RTL outcomes;
- handoff/package integrity;
- human interventions and reviewer independence.

Do not combine everything into one score. Critical failures in truth, safety, accessibility, evidence, task success or handoff cannot be hidden by average improvements.

## 5. Evidence levels

Use explicit statuses:
- STATIC_VALIDATION
- DETERMINISTIC_BEHAVIOR
- HOST_LOAD_TRACE
- TOOL_EXECUTION
- LIVE_PROVIDER_OPERATION
- ARTIFACT_RETRIEVED
- RENDERED_EVIDENCE
- INDEPENDENT_MODEL_REVIEW
- HUMAN_REVIEW
- REAL_USER_OR_A_B_EVIDENCE

A schema pass does not prove runtime behavior. A Screenshot does not prove interaction. A Design Judge does not prove conversion. A provider response does not prove artifact retrieval. Unrun checks remain `NOT_RUN`.

## 6. Acceptance

- Simple tasks do not load unnecessary modules.
- Complex tasks load all necessary, but only necessary, modules.
- No circular dependencies or ownership conflicts.
- Critical instruction retention does not regress.
- Context cost and repeated reads are measurably improved or justified.
- Existing QA/Handoff/Package integrity remains intact.
- Host-specific limitations are recorded.
- Runtime integration remains gated by the parent issue's acceptance criteria.
