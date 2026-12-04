# Execution Evidence Contract

- Status: **ACTIVE** (governs every record in `results/`)
- Applies to: run records, scorecards, the summary, and the final report
- Enforcement: `validate.mjs` (schemas `schemas/run-record.schema.json`, `schemas/scorecard.schema.json`, `schemas/summary.schema.json`)

The experiment's conclusions are only as good as its evidence. This contract defines what counts as evidence, what must be recorded for each claim, and what must be marked unavailable instead of estimated.

## 1. Evidence states

Every field that describes an execution, a measurement, or a review carries one of these states. There is no sixth state and no implicit default.

| State | Meaning | May it support a conclusion? |
|---|---|---|
| `OBSERVED` | The value was read from the execution itself: a raw output the run produced, a tool call the run made, a timestamp the host emitted, a hash computed from the produced file. | Yes |
| `NOT_RUN` | The activity was never executed. | No. It is a gap, recorded as a gap. |
| `NOT_AVAILABLE` | The activity ran, but the host does not expose the measurement (token counts, latency, model version). | No. It may not be estimated, inferred, or filled from a similar run. |
| `BLOCKED` | The activity could not run for a stated external reason (no provider, no reviewer authority, no network). | No. The blocker is recorded with what would unblock it. |
| `UNVERIFIED` | A value exists but its provenance cannot be traced to an execution. Historical generated results are `UNVERIFIED`. | No. It may be reported as history, never as evidence. |

Rules:

- `OBSERVED` requires at least one traceable reference: a raw output path, a transcript reference, a tool-call record, or an artifact hash. A prose claim is never `OBSERVED`.
- A field may not be left out to avoid the question. If a required field is unknown, it is `NOT_AVAILABLE` with a reason, or `BLOCKED` with the blocker.
- Model identity and resource measurements are never guessed. "Same model family" is a recorded observation about the setup, not a claim about a model version.
- Generated, templated, or hand-authored results are never `OBSERVED`, whatever directory they sit in.

## 2. Required provenance per run

Every run record (`results/runs/<scenarioId>/<arm>.json`) records:

| Field | Requirement |
|---|---|
| `scenarioId`, `arm` | Required. `arm` is `BASELINE` or `CANDIDATE`. |
| `scenarioInputRevision` | Required. The exact input revision: the sha256 of the scenario input file, plus its path. A run whose input hash does not match the scenario on disk is invalid. |
| `repositoryCommit`, `branch` | Required. The commit the run was executed against. |
| `promptRevision` | Required for `CANDIDATE`: path and sha256 of the prompt used. `BASELINE` records `NOT_APPLICABLE` with the stable instruction source it followed. |
| `executedAt` | Required, ISO 8601 with offset. |
| `agentHost` | Required. The host/runtime that executed the run, as observed. |
| `model` | `OBSERVED` with identity and version when the host exposes them, otherwise `NOT_AVAILABLE` with a reason. Never guessed. |
| `modelSettings` | Context budget, temperature, tool permissions, as observed or `NOT_AVAILABLE`. |
| `isolation` | Required. How the arm was isolated from the other arm (see §3). |
| `toolCalls` | The calls the run actually made, as observed, or `NOT_RUN` when the run made none. |
| `researchActions` | Same rule. |
| `humanInterventions` | Same rule. |
| `rawOutput` | Required for `OBSERVED`: path to the unedited output the run produced, plus its sha256. |
| `transcriptRef` | Path or identifier of the execution log, or `NOT_AVAILABLE` with a reason. |
| `artifacts` | Every produced file with its sha256. |
| `measurement` | Usage and cost in three separate states, below. Host-reported usage is never replaced by a computed figure. |
| `limitations` | Required, non-empty. What this run cannot establish. |

## 3. Isolation levels

| Level | Meaning | Supports a clean A/B comparison? |
|---|---|---|
| `INDEPENDENT_SESSION` | A separate session that saw only its own inputs, with no history, artifacts, or hidden context from the other arm. | Yes |
| `SAME_SESSION_SEQUENTIAL` | Both arms executed in one session, sequentially. Context from the first arm can leak into the second. | **No.** The comparison is `LIMITED`. |
| `NOT_RUN` | No isolation was established. | No |

A paired comparison is only `CLEAN` when both arms are `INDEPENDENT_SESSION` with equivalent inputs, model, host, settings, tool permissions, and material, and when the execution order is recorded. Any other combination is `LIMITED` with the deviation named. The summary carries that verdict; a `LIMITED` comparison can never produce an `INTEGRATE` recommendation on its own.

## 4. Review identity

- `reviewerIdentity` is one of `INDEPENDENT_REVIEWER`, `SAME_MODEL_REVIEW`, `HUMAN_REVIEW`, or `NOT_RUN`.
- `INDEPENDENT_REVIEWER` requires a distinct session authority, blind presentation (labels randomized, mapping withheld), and a recorded `independenceEvidence` reference.
- The same session that produced an arm never reviews that arm as `INDEPENDENT_REVIEWER`.
- When independence is unavailable, the review is `NOT_RUN` or `SAME_MODEL_REVIEW` with `confidence: REDUCED`. It is never relabelled.

## 5. Traceability chain

Every number in the summary and every sentence in the final report must be walkable:

```text
scenario input (path + sha256)
  -> run record (arm, commit, prompt revision, raw output hash)
  -> raw output (unedited)
  -> strategy artifact (schema-valid, hash recorded)
  -> downstream decisions (referencing the strategy artifact)
  -> scorecard (referencing both run ids, reviewer identity, confidence)
  -> summary (reproducible from the scorecards by script)
  -> report (agrees with the summary)
```

A record that cannot be walked is invalid, not merely weak. `validate.mjs` checks each link: input hashes match the scenario on disk, artifacts exist with matching hashes, scorecards reference real run ids, and the summary is recomputed from the scorecards rather than trusted.

## 6. What the validator enforces

- Every genuine run validates against the run-record schema, including the provenance states above.
- No record in `results/runs/` may carry `UNVERIFIED` provenance; anything `UNVERIFIED` belongs in a historical directory.
- No historical file may be referenced as a run or counted in the summary.
- Scorecards must reference existing runs and declare a valid reviewer identity and confidence.
- Summary figures are recomputed from the scorecards and compared; a mismatch fails.
- Negative fixtures exist for every one of these rules (see `evals/fixtures/invalid/`), and the validator fails on each.

## 7. Honest limits of this contract

The contract makes fabrication detectable and unprofitable; it does not make a weak experiment strong. It cannot prove that a run was honest, only that its claimed provenance is internally consistent and that unverifiable claims are marked as such. Independent execution and blind review remain the only cure for a single-agent evaluation, and they are recorded as separate sessions when they exist and as `NOT_RUN` when they do not.

## Measurement states

Usage, cost, and latency are recorded in `execution.measurement` under three labels that are never merged.

| Label | Meaning | May be reported as |
|---|---|---|
| `HOST_REPORTED` | Token or billing usage the host exposed for the run. | Usage. Currently `NOT_AVAILABLE`: the host does not expose it. It is never filled from a computed figure. |
| `COMPUTED_FROM_TEXT` | Token counts approximated from the actual input and output files by `measure/measure-run.mjs` (ceil of characters / 4, a stated rule of thumb with no dependencies), and cost computed as those counts times a reference price. The script writes the result straight into the run record. | A text-derived figure. It is not host billing telemetry. |
| `OBSERVED` (latency) | Wall-clock seconds between two timestamps taken around the run by the party that ran it. | Elapsed time for the stated scope only. |

Rules that hold for every computed figure:

- The count is an approximation, flagged `approximate: true` with its method and version recorded. The model identity is not known, so its own tokenizer is not known, and counts can differ from what a host would bill.
- Input text hashes and the output text hash are recorded. The output hash must equal the raw output hash, so the count is tied to the file the run produced.
- The price carries its label, source URL, retrieval date, and an applicability value. While the model identity is `NOT_AVAILABLE`, applicability must be `REFERENCE_PRICE_MODEL_IDENTITY_UNKNOWN`: the cost is what this text would cost at that published price, not what the run cost. `PUBLISHED_PRICE_OF_OBSERVED_MODEL` is refused unless the model identity is observed.
- Cost arithmetic is rechecked by the validator from the recorded tokens and price.
- Latency scope states what it covers. Wall-clock around a delegated session includes queueing and tool time and excludes anything outside the two timestamps. If no timestamps were captured, latency is `NOT_AVAILABLE`, never reconstructed.
- The summary `usage` block is recomputed from run records. It labels its basis as computed from text and does not claim billing accuracy.
