# Wording for the arm and reviewer sessions

## Baseline arm session
You are given two files: BASELINE-INSTRUCTIONS.md and ALL-INPUTS.json. Do the work for each of the 8 scenarios in ALL-INPUTS.json following the instructions exactly. Use only these two files. Do not look at any repository or other material. Before starting, write the current wall-clock time. After finishing, write it again. Return one JSON document with an entry per scenario id containing your output, the two timestamps, and a provenance note: what files you received, what tools you used, and anything about your host or model you can see (say "not exposed" if you cannot see it). Do not guess a model name.

## Candidate arm session
You are given three files: EXPERIMENT-PROMPT.md, outcome-strategy.schema.json, and ALL-INPUTS.json. For each of the 8 scenarios, run the prompt in EXPERIMENT-PROMPT.md against that scenario's input. Use only these three files. Before starting, write the current wall-clock time. After finishing, write it again. Return one JSON document with an entry per scenario id containing the Outcome Strategy record, the design decisions, the two timestamps, and a provenance note: what files you received, what tools you used, and anything about your host or model you can see (say "not exposed" if you cannot see it). Do not guess a model name.

## Blind reviewer session
You are given RUBRIC.json and a file of paired outputs labelled only A and B for each scenario, plus ALL-INPUTS.json. You are not told which output used which method. For each scenario, score A and B on every rubric dimension from 0 to 4, name any critical finding by label, and say which is better overall with your confidence. Use only the files given. Return one JSON document and a provenance note: what files you received and anything about your host or model you can see ("not exposed" if nothing). Do not guess a model name.
