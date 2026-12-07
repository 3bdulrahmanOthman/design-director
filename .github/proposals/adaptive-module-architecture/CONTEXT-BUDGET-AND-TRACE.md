# Context Budget and Load Trace

## 1. Principles

- Measure what is available; label estimates honestly.
- Optimize for task quality per context/tool cost, not minimum tokens at any cost.
- Do not remove hard constraints to satisfy an arbitrary line/token budget.
- Attribute content to the phase and reason that required it.
- Separate model context from tool-side execution and returned output.

## 2. Event model

| Event | Meaning | Does it prove context read? |
|---|---|---|
| DISCOVERED | Path/module metadata was listed or found | No |
| PLANNED | Resolver selected it for the phase | No |
| READ | File content was read into the agent/model context, as evidenced by host logs | Yes, if host telemetry confirms it |
| EXECUTED | Script/provider operation ran outside model context | No; source code need not be read |
| OUTPUT_RETURNED | Tool/script returned data to the agent | The returned payload enters context if host confirms |
| REUSED | A previously measured/cached module result was reused | Only the reused payload is relevant; log provenance |

A module index entry is not evidence that a file was read. A shell command that reads file content is a read. A script execution is an execution; only its output is returned to context.

## 3. Trace record

Proposed fields:

```json
{
  "runId": "RUN-...",
  "host": "qoder",
  "hostVersion": null,
  "model": "model-id",
  "modelVersion": null,
  "phase": "VISUAL_EXPRESSION",
  "event": "READ",
  "moduleId": "visual-expression",
  "path": "creative/visual-expression.md",
  "trigger": "non-trivial-marketing-page-with-material-section-uncertainty",
  "reason": "Defines section-level expression required by the active task.",
  "bytes": 4200,
  "tokenCount": null,
  "measurementKind": "CHAR_ESTIMATE",
  "sourceHash": "sha256:...",
  "timestamp": "..."
}
```

This is an example, not a final schema. Do not commit user secrets, private project data or prompt contents to telemetry.

## 4. Measurement quality

Use the following explicit categories:

- `ACTUAL_HOST_TOKENS`: host/model reports actual tokens for the loaded content.
- `TOKENIZER_ESTIMATE`: measured by the tokenizer corresponding to the model or a documented compatible tokenizer.
- `CHAR_ESTIMATE`: approximate fallback based on byte/character count.
- `UNMEASURED`: no reliable estimate is available.

Never label estimates as actual usage. Per-file token attribution may not be exposed by all hosts; in that case record file-read traces separately from total run token usage.

## 5. Budget model

Budgets are per task and phase, not one global hardcoded number. Proposed fields:

- baseline context cost;
- required module cost;
- optional module cost;
- tool-output cost;
- current available budget;
- soft and hard thresholds;
- overflow action;
- measured/estimated quality.

Rules:
- Soft threshold: prefer a smaller module, targeted retrieval or compact summary.
- Hard threshold: do not drop a required policy/contract; compact previous phase state, retrieve a precise excerpt, or pause/escalate.
- Avoid reading a large schema if a validator can report the exact failing path; read the schema when authoring/changing the contract.
- Avoid reading full registries when a deterministic query can return matching entries.
- Avoid carrying raw tool output; preserve IDs and compact findings.
- Record repeated reads and reasons, distinguishing legitimate re-read after source changes from waste.

## 6. Evaluations

For each host/model, compare baseline vs candidate:
- total input tokens and output tokens where measured;
- file reads and bytes;
- modules planned vs loaded;
- irrelevant modules read;
- tool calls and returned payload size;
- latency and interruptions;
- critical-instruction retention;
- task completion and design quality;
- recovery/compaction success.

A reduction in token usage is not a success if critical adherence, evidence, accessibility, user outcome or handoff quality regresses.
