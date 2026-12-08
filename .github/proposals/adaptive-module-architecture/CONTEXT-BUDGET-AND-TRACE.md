# Context Budget and Load Trace

## 1. Principles

- Measure what is available; label estimates honestly.
- Optimize for task quality per context/tool cost, not minimum tokens at any cost.
- Do not remove hard constraints to satisfy an arbitrary line/token budget.
- Attribute content to the phase and reason that required it.
- Separate model context from tool-side execution and returned output.
- Trace metadata only; never persist prompt bodies, file contents, credentials or private project data.

## 2. Event model

| Event | Meaning | Does it prove context read? |
|---|---|---|
| DISCOVERED | Path/module metadata was listed or found | No |
| PLANNED | Resolver selected it for the phase | No |
| READ | File content was read into agent/model context, supported by host evidence | Only when host evidence confirms it |
| EXECUTED | Script/provider operation ran outside model context | No; source code need not be read |
| OUTPUT_RETURNED | Tool/script returned data to the agent | Only if the host confirms the payload entered context |
| OUTPUT_INJECTED | Host confirms returned content was injected into model context | Yes, for the recorded payload |
| REUSED | A previously read/cached payload was reused | Provenance must point to the original event |

A module-index entry is not evidence that a file was read. A script execution is not a source read. Tool output size is separate from source-file size.

## 3. Trace record

The canonical experimental record is defined by [adaptive-load-trace-event.schema.json](../../experimental/adaptive-module-architecture/schemas/adaptive-load-trace-event.schema.json).

Fields include run/host/model/version, phase, event, module/path, trigger/reason, bytes, token count and measurement kind, source hash, host evidence reference, reuse provenance and recorded timestamp.

A READ event requires an evidence reference. This is a guard against accidental inference from a plan; the reference itself must still be inspected during host evaluation. Do not fabricate host evidence or treat a manually supplied label as telemetry validation.

## 4. Measurement quality

- ACTUAL_HOST_TOKENS: host/model reports actual tokens for the loaded content.
- TOKENIZER_ESTIMATE: a model-compatible tokenizer estimate with its tokenizer/version documented by the caller.
- CHAR_ESTIMATE: approximate fallback based on bytes/characters; never token usage and only comparable to a BYTES budget.
- UNMEASURED: no reliable estimate is available.

Per-file token attribution may not be exposed by all hosts. In that case, record file-read traces separately from total run token usage and leave per-file token count null. Total run tokens must not be allocated to individual files without evidence.

## 5. Budget model

Budgets are supplied per task and phase; no universal token ceiling is invented by the tool. The input record contains the phase, unit, soft/hard limits and an observed value with its measurement kind.

- Soft threshold: prefer a smaller module, targeted retrieval or compact summary.
- Hard threshold: do not drop a required policy/contract; compact previous phase state, retrieve a precise excerpt, or pause/escalate.
- A character estimate cannot be compared to a token-unit budget.
- Avoid reading a large schema if a canonical validator can report the exact failing path; read the schema when authoring/changing the contract.
- Avoid reading full registries when a deterministic query can return matching entries.
- Avoid carrying raw tool output; preserve IDs and compact findings.
- Record repeated reads and reasons, distinguishing legitimate re-read after source changes from waste.

The evaluator reports WITHIN_BUDGET, SOFT_OVERFLOW or HARD_OVERFLOW. It returns explicit actions and always reports PRESERVED_NO_AUTOMATIC_DROPS for critical constraints. It does not automatically trim or rewrite the plan.

## 6. Deterministic tools and ownership

- Module/dependency/path/contract-reference checks run against the proposal Module Index and Contract Ownership Index.
- Registry lookup is restricted to paths listed in the Module Index registry resource catalogue and requires a stable ID or search term.
- Query results are bounded and return stable IDs with only the matching records.
- Existing canonical schema validators remain authoritative. AM-04 does not add a competing schema-validation engine.
- Scripts return compact findings, not entire source files or registries.

## 7. Evaluations

For each host/model, compare baseline vs candidate:
- total input/output tokens where measured;
- file reads and bytes;
- modules planned vs loaded;
- irrelevant modules read;
- tool calls and returned payload size;
- duplicate unchanged reads;
- latency and interruptions;
- critical-instruction retention;
- task completion and design quality;
- recovery/compaction success.

A reduction in token usage is not a success if critical adherence, evidence, accessibility, user outcome or handoff quality regresses. Host-specific behavior must be evaluated independently; hosts without per-file telemetry cannot be credited with measured per-file token savings.


## 8. Plan-to-host trace evaluation

Use \`evaluatePlanTrace\` (or the CLI \`evaluate\` command) only after supplying a resolver Load Plan and host trace events for the same run.

- Every planned module must be represented by a READ or REUSED event.
- A module marked REUSE_ALREADY_LOADED must not be newly READ in that run.
- Reads for modules absent from the plan are reported as unexpected.
- READ events must carry host evidence references; those references still require independent inspection.
- If the host cannot expose read telemetry, the result is UNVERIFIABLE_HOST_TELEMETRY_UNAVAILABLE, never PASS.

The simple fixture is a narrow TRIVIAL UI edit and should remain on the direct route without creative modules. The complex NOVA fixture should load the modules selected by its explicit marketing workflow and reasons. Unit tests use synthetic trace events to test the evaluator's logic only; they are not host observations and must not be cited as measured scenario results.
