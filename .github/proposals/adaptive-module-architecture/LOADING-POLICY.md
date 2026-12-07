# Progressive Loading Policy

## 1. Objective

Load the minimum context required to perform the current phase correctly. Do not equate file discovery with content loading. Do not load all domains, capabilities, references, registries or schemas at activation.

## 2. Loading levels

| Level | Behavior | Typical content |
|---|---|---|
| L0 Discovery | Identify available Skill/module metadata only | Skill metadata, module IDs and descriptions |
| L1 Entry | Load on Skill activation | Compact `SKILL.md`: authority, invariants, routing and completion |
| L2 Core routing | Load for the current operation | Operation route, task class, selected domain and current lifecycle authority |
| L3 Domain/capability | Load on resolved trigger | Active domain knowledge and required capability guidance |
| L4 Contract/schema | Load or invoke only when creating/modifying/verifying a record | Exact schema/template/validator |
| L5 Execution | Execute rather than read source | Registry query, validator, compiler, provider operation, render/inspection |
| L6 Durable state | Retrieve compact current context and refs | Design State, phase packet, decision/evidence/artifact refs and recovery checkpoint |

These are conceptual levels, not a requirement that every host has a native loader API for each level.

## 3. Routing is multidimensional

The router resolves operation, task class, output class, domains, capabilities, material unknowns and current state separately.

Examples:
- A small UI edit loads core route + targeted interaction/accessibility check; it does not load the full creative pipeline.
- A marketing page may load web-marketing, visual-world/creative direction, content and visual expression modules; illustration/effects are conditional.
- A functional dashboard may load product-ui, data visualization and interaction/resilience; it should not load expressive effects or 3D without an explicit need.
- A user-requested editable VEB loads VEB lifecycle plus Workbench/Inspection modules only after Medium Strategy and exact operations are resolved.
- An audit loads relevant audit/QA modules without invoking Generation.
- An implementation handoff loads Handoff/package modules; it does not reopen unrelated research.

## 4. Dependency rules

- Required dependencies load only when the owner module is selected.
- Optional dependencies are evaluated by their own trigger, not auto-expanded.
- Schema/template/validator references do not mean the model must read their full contents.
- Scripts marked execute-only run through the runtime and return compact results.
- A reference hyperlink alone does not trigger loading.
- Modules declare maximum dependency depth/weight where applicable; resolver rejects cycles and unbounded expansion.
- Load only the active slice of a registry. If no deterministic query tool exists, use targeted search/exact-key retrieval rather than reading the full registry.
- Provider documentation loads only after exact operation, medium and fidelity are known.

## 5. Entry Skill policy

The Entry Skill must retain:
- role and authority;
- non-negotiable safety/truth/evidence constraints;
- canonical workflow pointer;
- router invocation and selection steps;
- module loading restrictions;
- human gates and completion/stop behavior.

Move domain-specific detail, long workflows, schema explanations and examples to task-triggered modules.

Target body length: 150–200 lines after migration, with evidence-based exception if critical constraints cannot fit safely. Anthropic's published guidance recommends keeping a Skill body under 500 lines; it does not establish a universal 200-line forgetting threshold. The project target is a local optimization goal, not a claim about model cognition.

## 6. Context budget policy

Budgets are measured per host/model and phase. They must distinguish actual token telemetry from estimates. Do not silently omit hard constraints to fit a budget. If a required module exceeds available budget, compact/retrieve or pause/escalate according to the phase policy.

## 7. Host compatibility

Each host must be tested separately. A Skill's directory structure does not prove a host loaded a particular file. Capture actual filesystem/file-read logs where available; otherwise report that only planned/observed tool actions are known. Do not describe an uninstrumented host trace as exact context telemetry.

## 8. Reuse and cache

A prior module result may be reused only when:
- source file hash/version has not changed;
- the same host/model/load policy permits reuse;
- its dependencies and upstream decisions remain valid;
- privacy and project scope match;
- its token/result freshness is recorded.

A stale Creative Concept, Asset Plan or provider artifact invalidates dependent VEP/generation decisions and requires re-evaluation.
