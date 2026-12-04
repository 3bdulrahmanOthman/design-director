# Wording for the v4 sessions

Seven fresh, separate sessions. No session may be one that ran or reviewed evaluation 1, 2 or 3 or that saw an earlier version of these files. A session is separate, not independent. The reviewers' independence stays NOT_ESTABLISHED and their confidence REDUCED. Each session returns a provenance note: what files it received, what tools it used, anything about its host or model it can see ("not exposed" if nothing). It does not guess a model name, and it writes the current wall-clock time before and after the work.

Scenarios are in `evals/arm-inputs-v4/ALL-INPUTS.json` (12 scenarios, OS4-01 to OS4-12).

## 1. Baseline arm
You are given BASELINE-INSTRUCTIONS-V4.md and ALL-INPUTS.json. Do the work for each of the 12 scenarios following the instructions exactly. Use only these two files. Return one JSON document with an entry per scenario id containing your output, the two timestamps, and a provenance note.

## 2. Candidate arm
You are given EXPERIMENT-PROMPT.md (version 4), outcome-strategy.schema.json (version 4) and ALL-INPUTS.json. For each of the 12 scenarios run the prompt in EXPERIMENT-PROMPT.md against that scenario's input. Use only these three files. Return one JSON document with an entry per scenario id containing baseDecisions, outcomeStrategyRecord, designDecisions, decisionChangeSummary, the two timestamps, and a provenance note.

## 3. Track A reviewer (decisions only)
You are given RUBRIC-A-decisions.json, ALL-INPUTS.json and a file of paired decision lists labelled only A and B per scenario. Apply the rubric. For each scenario score A and B on every dimension from 0 to 4, name any critical finding by label, and say which is better overall with your confidence, or "no clear difference". Use only the files given. Return one JSON document and a provenance note.

## 4. Track B reviewer (records alone)
You are given RUBRIC-B-records.json, ALL-INPUTS.json and a file with one Outcome Strategy record per scenario for the scenarios whose record is active or inactive as produced. You are told these records were produced by the Outcome Strategy method, so you are not blind to the method. Apply the rubric. For each scenario score every dimension from 0 to 4, name any critical finding by label, and say in one or two sentences whether the record was worth producing for this input. Use only the files given. Return one JSON document and a provenance note.

## 5. Execution session X (decisions only)
You are given EXECUTION-INSTRUCTIONS.md, ALL-INPUTS.json and a file with the final design decisions for the scenarios in scope. For each scenario produce the execution plan the instructions describe. Use only the files given. Return one JSON document and a provenance note.

## 6. Execution session Y (decisions plus record)
You are given the same files as session X plus one Outcome Strategy record per scenario in scope. Produce the same plan. In each plan, name which items you took from the record, if any. Use only the files given. Return one JSON document and a provenance note.

## 7. Track C scorer (blind)
You are given RUBRIC-C-downstream.json, ALL-INPUTS.json, the final design decisions, and a file of paired execution plans labelled only A and B per scenario. Apply the rubric. Per scenario: score A and B on every dimension from 0 to 4, say whether the plans differ in substance, which difference matters, whether it is correct against the input, and which plan is better or "no clear difference". Use only the files given. Return one JSON document and a provenance note.

## Which scenarios are in scope for track C
Fixed before any run: every scenario where the candidate's record is ACTIVE, plus the two NONE controls OS4-10 and OS4-12. Nothing else is chosen after seeing decisions or review results.
