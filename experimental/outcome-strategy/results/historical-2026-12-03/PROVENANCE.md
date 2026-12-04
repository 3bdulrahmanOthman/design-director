# Historical results — 2026-12-03 (UNVERIFIED execution provenance)

**Classification: HISTORICAL_REPORTED / UNVERIFIED_EXECUTION_PROVENANCE. These are not observed agent-execution evidence and must never be counted as such.**

## What these files are

This directory preserves the first evaluation pass of the Outcome Strategy experiment exactly as it was produced on 2026-12-03. It is kept for history, not deleted and not rewritten, because deleting or editing it would hide how the first conclusion was reached.

## How they were produced

`gen_results.py` (kept here, unmodified) is a generator. It contained the baseline outputs, the candidate outputs, the per-dimension scores, and the findings as embedded data, and it wrote the JSON records from that data. The files in `baseline/`, `candidate/`, `scorecards/`, and `SUMMARY.json` are therefore **generated artifacts**, not transcripts of executions.

Two things follow, and both are why this pass cannot be used as evidence:

1. **Provenance is unverified.** Nothing in this directory records a raw output, a transcript, a tool call, an artifact hash, or a timestamp that can be checked against an execution. A record that exists is not a record that something ran.
2. **Independence was not established.** The same session produced both arms and the scores, in a fixed order, with no blind review.

## What was wrong with the classification

The first `FINAL-REPORT.md` (preserved here) presented these numbers as observed execution, with a per-dimension table and a `SAME_MODEL_REVIEW` label. The label was honest about the reviewer, but the records themselves were generated from embedded data, which the report did not disclose. That is the defect this remediation corrects: the report and the summary now separate generated historical material from genuine observed runs, and the validator refuses to count anything in this directory as a run.

## How to read it now

- Treat every file here as a **claim about what the author believed the comparison would show**, not as a measurement.
- Do not aggregate these scores with genuine runs.
- Do not cite the 40-of-46 decision-change figure or the dimension means from this pass as evidence. The rewritten report in `../FINAL-REPORT.md` restates what, if anything, this pass supports: a hypothesis worth testing, nothing more.

## Provenance of the move

The files were moved here from `results/baseline/`, `results/candidate/`, `results/scorecards/`, `results/SUMMARY.json`, `results/FINAL-REPORT.md`, and `evals/gen_results.py` on 2026-12-04 with `git mv`, so the file contents are byte-identical to the originals and the history is preserved.
