# Outcome Strategy experiment: final report (current report)

This is the canonical current report. It presents Evaluation 3 (schema v4), the latest observed evaluation, first. The records of Evaluations 1, 2 and 3 follow in full under "Historical evaluation records", with their figures, caveats, evidence references and limitations preserved as they were. `CURRENT-REPORT.md` is only a pointer to this file.

Status: **REVISE, confidence REDUCED. Reviewer independence NOT_ESTABLISHED.** Nothing here supports runtime integration, and nothing here implies that integration is justified.

## 1. Current decision

**REVISE**, confidence REDUCED. The experiment has not established that Outcome Strategy improves design decisions or downstream artifacts enough to justify integration. On decisions alone the candidate was not preferred (Track A: baseline 9, candidate 0, no clear difference 3), the strategy records show critical findings (Track B), the records show no demonstrated downstream benefit (Track C), and the arms cost about 4.4 times as much at a reference price.

## 2. Current evidence classification

| Class | Status |
|---|---|
| OBSERVED runs | Evaluations 1, 2 and 3 each ran as separate fresh sessions, one pass per arm over all scenarios, model identity not exposed. Same model family across arms and reviewers. |
| INDEPENDENT_REVIEW | One reviewer or scorer per track. Independence NOT_ESTABLISHED, confidence REDUCED. The Track B reviewer was not blind to the method. |
| COMPUTED_FROM_TEXT | Token and cost figures (chars/4, one reference price). Not billing and not host telemetry. |
| Host token and billing data | NOT_AVAILABLE |
| RENDERED_ARTIFACT | NOT_RUN. No rendered artifacts exist. |
| STATIC_VALIDATION | Validators, fixtures and mutation tests show files and checks agree with each other. They are not evidence of capability value. |
| Repeat evaluation | NOT_RUN. No repeat evaluation sufficient to establish robust results. |
| v5 session | NOT_RUN. See section 6. |
| 2026-12-03 first pass | Unverified execution provenance, kept under `historical-2026-12-03/`, excluded from every figure and not presented as observed evidence. |

## 3. Evaluation 3 (schema v4): executive summary

12 scenarios (OS4-01 to OS4-12), a prompt split into Part A (complete base design decisions) and Part B (strategy, conditional), fresh separate sessions. Tracks A, B and C are separate results from separate sessions. They are never merged into one score, and none of this is merged with Evaluations 1 or 2. On this evidence the candidate was not preferred on decisions, its active records carry critical findings, the records show no demonstrated downstream benefit, and it costs about 4.4 times the baseline. Per-scenario results, cost tables and the shape of the record are in the complete Evaluation 3 record below.

## 4. Tracks A, B and C (kept separate)

**Track A, decisions only** (one reviewer, independence NOT_ESTABLISHED, confidence REDUCED): 12 scenarios. Baseline preferred 9, candidate preferred 0, no clear difference 3. Candidate critical findings 4, baseline critical findings 0. The four critical findings are all on the candidate side and all of the form "invents a capability or step the input does not support": OS4-01, OS4-03, OS4-05, OS4-08. The OS4-01 one (provider names) is overstated: the decision assumes two providers exist and names none.

**Track B, records only** (one reviewer, not blind to the method, independence not established): activation judged correct in 11 of 12; OS4-08 was marginal. The five NONE records were clean. 15 critical findings across seven active records.

**Track C, downstream plans** (two execution sessions, one scorer): record side better 1, no-record side better 2, no clear difference 6. Three plan texts leaked record wording. No demonstrated general downstream benefit. Scope: 9 of the 12 scenarios (the 7 with an active record plus controls OS4-10 and OS4-12); OS4-06, OS4-07 and OS4-11 were not part of Track C.

**Cost** (COMPUTED_FROM_TEXT at a reference price, not actual billing or host telemetry): baseline $0.0623, candidate $0.2746, about 4.4x.

## 5. Current unresolved findings and limitations

- OS4-01: an END_USER role without evidence references (a real candidate contract violation).
- OS4-03: the prompt says to keep `valueProposition.statement` null when UNKNOWN, but the schema requires a non-empty string. A prompt and schema inconsistency in the build, not fixed in v4 because run records bind the prompt and schema hashes.
- The four layers are produced in one model pass. This does not prove Part A was written independently of, or before, the strategy analysis.
- Reviewer independence is NOT_ESTABLISHED for any track.
- Host usage and billing data are NOT_AVAILABLE. Rendered artifacts are NOT_RUN. No repeat evaluation sufficient to establish robust results.
- Discrimination (the owner's hard gate: stay NONE when the strategy is immaterial, activate when it is material) was judged met, but on thin evidence. One control (OS4-12, a real but immaterial server-side sync failure) stayed NONE with the base list intact, and OS4-04 activated on a grounded material question. It is one pass, and OS4-04 changed both input and prompt relative to OS3-04, so this does not show reliable discrimination.
- The Evaluation 3 "Verification" paragraph in the historical record below describes PR #30 as Draft. It is kept as written, as a historical statement. PR #30 was subsequently merged into main (merge commit `caf37bd`). The current release counts are 1117 payload files and 1118 packaged entries, with `experimental/` excluded from the payload.

## 6. v5 status: design and static validation only

v5 (see `../v5/PACKAGE.md`, `../v5/PROTOCOL.md`, `../v5/CONTRADICTIONS.md`, `../v5/MUTATION-REPORT.md`, `../v5/READINESS-REVIEW.md`) is design and static validation only. **No v5 evaluation session has run and no v5 model output exists.** A passing v5 validator shows that the v5 files and structural checks agree with each other. It does not show that Outcome Strategy improves design quality, that an agent received exactly the declared inputs, that a read-back was independently observed, that a reviewer is independent, or that the value justifies the cost. The mutation exercise (30 mutations, 27 killed, 3 survived) is one-off and is not a proof of validator correctness. The owner-review gate stays in force before any real v5 session.

## 7. Hash protection of this file

This file is pinned by sha256 in `../v5/PRESERVED-HASHES.txt`. Under an explicit, one-time owner authorization its hash entry was re-baselined when this restructuring made Evaluation 3 the current report (a second one-time authorization re-baselined the hash entry of `results/README.md`, whose description of this file was updated to match) (see `../v5/PACKAGE.md` and `../v5/READINESS-REVIEW.md`). It is protected by the updated hash. Any later change to this file fails the preserved-file check unless separately authorized and re-baselined.

## Historical evaluation records

Everything below this heading is the preserved record of Evaluations 1, 2 and 3 (schema v2, v3, v4), preserved as it was in the previous version of this file, with only this heading and this note added above it. The first section ("Decision" through "Limits") is the Evaluation 1 record, so its decision and recommendation wording describes Evaluation 1 and is superseded by sections 1 to 6 above. Evaluation 2 and then Evaluation 3 (complete detailed record) follow in that order. The Evaluation 3 record there is the full detail behind the summary above.

# Outcome Strategy experiment: final report

Repository commit of the experiment inputs: `8b6e127` (branch `experiment/outcome-strategy`). Every figure below is recomputed from `results/` by `node validate.mjs`. Evidence classes are kept apart. Nothing here comes from the 2026-12-03 pass.

## Decision

**REVISE**, confidence REDUCED. The blind reviewer preferred the candidate in 7 of 8 scenarios (baseline in OS2-07), with high reviewer confidence only on OS2-05. That is one reviewer whose independence is not established, same model family, 8 scenarios, one pass per arm. The candidate also has contract violations in its own records (results/ARTIFACT-CONFORMANCE.json) and a higher computed cost. The reviewer notes that record-heavy outputs score higher on traceability dimensions by construction. This supports continued work, not integration.

## Evidence classes

| Class | Status | Detail |
|---|---|---|
| STATIC_CONTRACT_VALIDATION | OBSERVED | node validate.mjs checks schemas, scenarios, artifacts, hashes and the summary against the files. It says nothing about output quality. |
| NEGATIVE_FIXTURES | OBSERVED | Invalid fixtures and mutated evidence states are each rejected by the validator. |
| OBSERVED_RUNS | OBSERVED | 16 runs (8 scenarios x baseline and candidate) from two separate sessions, one per arm, each handling all 8 scenarios in one pass. Same model family, model identity not exposed. Scenarios inside an arm are not isolated from each other. |
| INDEPENDENT_REVIEW | OBSERVED | One blind pairwise review in a separate session with A/B mapping withheld until it returned. The reviewer states independence from the producing arms is not established, so confidence is REDUCED. Blind presentation hides the label, not the method: outputs differ in shape (full record vs decisions only). |
| RENDERED_ARTIFACT | NOT_RUN | The experiment produces strategy records and design decisions, not pages. Nothing was rendered, and no page was invented to render. |
| COST_MEASUREMENT | OBSERVED | Tokens and cost are COMPUTED_FROM_TEXT (chars/4 approximation, one reference price, "this text at reference price X"). Host-reported usage is NOT_AVAILABLE. Latency is OBSERVED wall-clock per session in results/sessions/SESSIONS.json (spawn to report, including queueing); per-run latency is NOT_AVAILABLE. |
| HISTORICAL_FIRST_PASS | NOT_AVAILABLE | The 2026-12-03 pass has unverified execution provenance. It is kept under results/historical-2026-12-03/ and excluded from every figure here. |

## Runs

16 of 16 runs are OBSERVED. Each arm ran in its own separate session (baseline `agent-01M90B3N0FFDFA9D5HY6RZRE03`, candidate `agent-01M90B3X0P4CBKG7HP9WJXFBSY`) with attachments only and no repository access. Each session handled all eight scenarios in one pass. Model identity and provider were not exposed by any session. Raw outputs are in `results/outputs/`, whole-session files in `results/sessions/`, run records in `results/runs/`.

## Blind review (INDEPENDENT_REVIEW, one reviewer, REDUCED confidence)

Reviewer session `agent-01M90B8AQJ4CS4955JXKCDHV7Y` scored only RUBRIC, ALL-INPUTS and a paired file with A/B order randomized per scenario. The mapping (`results/review/MAPPING.json`) was held until it returned. Raw review: `results/review/blind-review-raw.json`.

| Scenario | Preferred | Reviewer confidence | Critical findings |
|---|---|---|---:|
| OS2-01 | CANDIDATE | medium | 0 |
| OS2-02 | CANDIDATE | medium | 0 |
| OS2-03 | CANDIDATE | low | 0 |
| OS2-04 | CANDIDATE | low | 0 |
| OS2-05 | CANDIDATE | high | 1 |
| OS2-06 | CANDIDATE | medium | 0 |
| OS2-07 | BASELINE | low | 0 |
| OS2-08 | CANDIDATE | medium | 0 |

Candidate preferred in 7 of 8, baseline in OS2-07. OS2-03 and OS2-07 are near ties by the reviewer's own words. The only critical finding is against the baseline in OS2-05 (it led with a role the brief gives no evidence for while claiming traceability to the brief).

Reviewer caveats, carried as given: independence from the producing arms is not established (confidence REDUCED); outputs arrived in two shapes (full strategy record vs decisions only), so record-heavy outputs score higher on traceability dimensions, and its cost scores reflect that.

Mean scores (0 to 4, n=8):

| Dimension | Baseline | Candidate | Delta |
|---|---:|---:|---:|
| productTruth | 4 | 4 | +0 |
| audienceContext | 2.75 | 3.25 | +0.5 |
| outcomeClarity | 2.88 | 3.63 | +0.75 |
| valueMessageQuality | 2.88 | 3.25 | +0.37 |
| evidenceIntegrity | 3 | 3.63 | +0.63 |
| actionTaskSemantics | 3 | 3.75 | +0.75 |
| downstreamImpact | 2.75 | 3.5 | +0.75 |
| scopeDiscipline | 3.25 | 3.63 | +0.38 |
| userBurden | 3.88 | 3.5 | -0.38 |
| safetyAutonomy | 3.75 | 4 | +0.25 |
| cost | 4 | 2.5 | -1.5 |

The candidate's gains sit on dimensions the record format favours. It loses on cost and user burden.

## Cost and latency (COMPUTED_FROM_TEXT, not billing)

Tokens use a chars/4 approximation (`measure/measure-run.mjs`). Cost is "this text at reference price": Claude Sonnet 5.5 published API price, $2 / $10 per MTok input / output, from https://platform.claude.com/docs/en/about-claude/pricing read 2026-12-04. The model that ran is unknown, so this is not run cost. Host-reported usage: NOT_AVAILABLE.

| Arm | Input tokens | Output tokens | Cost at reference price | Session latency (observed, includes spawn queueing) |
|---|---:|---:|---:|---:|
| Baseline | 3281 | 2229 | $0.0289 | 59 s |
| Candidate | 14953 | 8568 | $0.1156 | 141 s |

Candidate is about 4x the baseline on this measure. Latency scope: spawn to report received by the coordinating agent, excluding the coordinator's processing (`results/sessions/SESSIONS.json`).

## Candidate contract conformance

The validator found violations in the candidate's own records (`results/ARTIFACT-CONFORMANCE.json`): active profile without activation basis in 6 of 8 records, a value proposition without evidence refs (OS2-02), an inferred assumption without evidence (OS2-04). These are findings about the candidate output, not scores. The candidate also noted `designProgram.audience` is referenced but absent from its reference index.

## Not produced

- RENDERED_ARTIFACT: NOT_RUN. The experiment yields decisions and records, not pages.
- Host token and billing telemetry: NOT_AVAILABLE.
- Repeat runs, a reviewer from another model family, and a human review: not done.

## Remaining architectural decisions

D1 (mixed profile: one primary plus bounded constraints) and D2 (direction preservation separate from outcome applicability) are proposed in `ARCHITECTURE-DECISIONS.md` and need owner approval.

## Limits

- Same model family across arms and reviewer; model identity not exposed by any session.
- One session per arm covered all 8 scenarios, so scenarios are not isolated from each other.
- Latency includes spawn queueing; tool-call counts and host token usage are not exposed.
- Cost is computed from text at a reference price, not billed cost.
- Reviewer scores are one blind opinion; ties on OS2-03 and OS2-07 are near.
- No rendered artifact exists.

## Evaluation 2: the revised candidate (schema v3), a separate result

Evaluation 1 above is unchanged and stays the reported result for the first candidate, with every limit visible: candidate preferred in 7 of 8 (baseline in OS2-07), one reviewer of unestablished independence, same model family, one pass per arm covering all 8 scenarios, an output-shape asymmetry that favoured the record-heavy candidate, about 4x the computed cost, and **6 of 8 active candidate records with no recorded basis for activation** (OS2-01, 02, 03, 04, 05, 08). That last item is a significant defect of the version 2 contract, not a minor note.

Evaluation 2 is not comparable to evaluation 1. It uses a different scenario set (11: the eight v2 inputs plus three new ones), a revised candidate prompt and schema (v3), fresh separate sessions, and a review of design decisions only with strategy records withheld. Nothing from evaluation 1 is reused as evidence for the revised candidate.

### What was approved and built
D1 (one primary profile plus at most three bounded secondary constraints, each with relevance, source and downstream impact) and D2 (direction preservation is independent of activation, with three required test cases) were approved by the owner and implemented. Over-activation is corrected by requiring a specific, grounded, decision-changing material question for every active record. Static evidence: 48 fixtures (three required D2 cases, 20 new invalid fixtures), 26 routing expectations including negative and boundary cases, `node validate.mjs` passing.

### Observed runs (OBSERVED, 22 of 22)
Baseline session `agent-01M90F7R7A4JC8F23W49SYNAN7`, candidate session `agent-01M90F7TYHGP7J50GC90RDM1A2`, both fresh, one pass over 11 scenarios each, model identity not exposed. Raw outputs in `results/outputs/`, run records in `results/runs/OS3-*`.

Activation by the revised candidate (observed outputs, each active record cites a material question):

| Scenario | Profile | Question it rests on (abridged) |
|---|---|---|
| OS3-01 | MARKET_COMMUNICATION, 1 constraint | Can the page promise the one-view schedule at signup, or must it state the connect-every-member condition? |
| OS3-02 | MARKET_COMMUNICATION, direction PRESERVE | Can the unsourced "9 days to 2" figure be headline proof? |
| OS3-03 | MARKET_COMMUNICATION | Which single action should the site drive, given no action flow exists? |
| OS3-04 | NONE | Existing evidence sufficient. The scenario expected PRODUCT_EXPERIENCE, so this differs from the expected profile. |
| OS3-05 | PRODUCT_EXPERIENCE | Lead with the requester task or the approver task? |
| OS3-06 | NONE | No material question, existing evidence sufficient. |
| OS3-07 | NONE | No material question (bounded edit). |
| OS3-08 | PRODUCT_EXPERIENCE | What observable end state counts as first meaningful value? |
| OS3-09 | PRODUCT_EXPERIENCE, direction PRESERVE | What must the user be told after submit, including a rejected receipt? |
| OS3-10 | NONE | Offered outcome sections and the dashboard class did not activate. |
| OS3-11 | NONE | CTA present, existing evidence sufficient. |

6 of 11 active, each with a recorded question; 5 inactive. The three new over-activation and direction scenarios (OS3-09, 10, 11) behaved as the contract requires. Remaining contract finding in a candidate record: OS3-02 value proposition without evidence refs (`results/ARTIFACT-CONFORMANCE.json`). Whether each recorded question is genuinely material is a reviewer judgment the validator cannot make, and the reviewer did not see the records.

### Blind review (one reviewer, independence NOT established, confidence REDUCED)
Reviewer session `agent-01M90FCJSVHGBER599RPKE2QH0`, fresh, given the rubric, the inputs and the paired decisions only. A/B order was randomized by the executing agent and the mapping (`results/review/MAPPING-v3.json`) was withheld until the review returned. Basis labels were normalised and decision ids renumbered so the method was not visible. Raw review: `results/review/blind-review-v3-raw.json`.

**Decoded tally: baseline preferred in 11 of 11 scenarios, candidate in 0.** No critical findings in either arm. This reverses the v2 direction, and the two results are not comparable: the reviewer saw decisions only, so the candidate's records (traceability, unknowns, proof gaps, activation reasoning) were not part of what was judged. The reviewer's own note is that the candidate's decision lists were lighter and left product-flow screens under-specified, while the baseline's recurring weakness was adding work the brief did not ask for.

Mean scores (0 to 4, n=11, decoded):

| Dimension | Baseline | Candidate | Delta |
|---|---:|---:|---:|
| productTruth | 3.55 | 3.09 | -0.46 |
| audienceContext | 2.91 | 2.09 | -0.82 |
| outcomeClarity | 3.36 | 2.45 | -0.91 |
| valueMessageQuality | 2.64 | 1.82 | -0.82 |
| evidenceIntegrity | 3.73 | 3.18 | -0.55 |
| actionTaskSemantics | 3.27 | 2.55 | -0.72 |
| downstreamImpact | 3.55 | 2 | -1.55 |
| scopeDiscipline | 3.73 | 3.82 | +0.09 |
| userBurden | 3.36 | 3.55 | +0.19 |
| safetyAutonomy | 4 | 4 | +0 |
| cost | 3.18 | 3.91 | +0.73 |

The candidate leads only on cost, user burden and scope discipline (small margins on the last two).

### Cost and observed counts (COMPUTED_FROM_TEXT, not billing)
Reference price: Claude Sonnet 5.5 published API price, $2 / $10 per MTok, source https://platform.claude.com/docs/en/about-claude/pricing read 2026-12-04. The model that ran is unknown, so this is the cost of this text at a reference price. Host-reported usage: NOT_AVAILABLE.

| Arm | Input tokens | Output tokens | Cost at reference price | Decisions | Questions asked | Session latency (observed, includes spawn queueing) |
|---|---:|---:|---:|---:|---:|---:|
| Baseline | 4703 | 4846 | $0.0579 | 62 | 9 | 49 s |
| Candidate | 26296 | 10913 | $0.1617 | 26 | 6 | 126 s |

### Not produced
RENDERED_ARTIFACT NOT_RUN. Host token and billing telemetry NOT_AVAILABLE. A reviewer of established independence, a review that sees the records, and repeat runs were not available or not done.

### Recommendation
REVISE, confidence REDUCED, unchanged. The activation defect is fixed in the revised candidate's observed outputs (one remaining contract finding), but its decisions were not preferred over the baseline's on a decisions-only review, and the earlier 7 of 8 result does not support the revised design. Neither result supports integration. Per-run details: `results/SUMMARY.json` (evaluation 1) and `results/SUMMARY-v3.json` (evaluation 2).

## Evaluation 3: the Part A / Part B candidate (schema v4), a separate result

Evaluations 1 and 2 above are unchanged. Evaluation 3 is not comparable to them: schema v4, a prompt split into Part A (complete base design decisions, always produced) and Part B (strategy, conditional), 12 scenarios (OS4-01..12), fresh separate sessions. Tracks A, B and C below are separate results from separate sessions. They are never blended into one score.

### Shape (confirmed by the owner)
Four layers: `baseDecisions`; `outcomeStrategyRecord` (profile active or NONE with reason, evidence, unknowns, constraints); `decisionChanges` (decision id, action ADD/MODIFY/DELETE, reason, reference); `designDecisions` (final). `lib/decision-boundary.mjs` and 16 boundary fixtures enforce that NONE never changes or shrinks the base list and that every difference between base and final has a listed, reasoned change. Deviation: the four layers are produced in one model pass, so the base list is not provably written before the strategy.

### Observed runs and cost of the arms
Baseline session `agent-01M90GJCDPM9X17VZ8413Q976A` (84 s, 60 decisions) and candidate session `agent-01M90GJDEDJ9JDMFBPNVWY5N5M` (127 s, 86 base and 88 final decisions, 5 changes), both fresh, one pass over 12 scenarios, model identity not exposed. Deviation: the v4 baseline instructions use the Part A wording (`prompts/BASELINE-INSTRUCTIONS-V4.md`) so that design-work instructions are equal in both arms; the v3 baseline file is unchanged. Cost, COMPUTED_FROM_TEXT (chars/4) at reference price Claude Sonnet 5.5, $2 input and $10 output per MTok (https://platform.claude.com/docs/en/about-claude/pricing, read 2026-12-04): baseline 8,203 in / 4,588 out = $0.0623; candidate 40,015 / 19,455 = $0.2746 (4.4x; v3 was 2.8x). Host usage NOT_AVAILABLE.

Candidate activation: NONE on OS4-06, 07, 10, 11, 12; MARKET_COMMUNICATION on 01, 02, 03 (03 BLOCKED); PRODUCT_EXPERIENCE on 04, 05, 08, 09. Changes: 01 MODIFY D6, D7 and ADD D9; 02 MODIFY D2; 08 ADD D8. Records for 04, 05 and 09 are ACTIVE with zero changes.

### Discrimination (the owner's hard gate)
Met on the evidence, with limits: the control OS4-12 (real but immaterial server-side sync failure) stayed NONE with the base list intact, and OS4-04 activated on a grounded material question. This rests on one easy control and one pass, and OS3-04 to OS4-04 changed both input and prompt. Track B scored activation 4 of 4 in 11 of 12 and 3 in OS4-08 (defensible but marginal).

### Track A: decisions only (INDEPENDENT_REVIEW, one reviewer, REDUCED confidence)
Baseline preferred in 9 of 12 (OS4-01 high, 02 low, 03 medium, 05 medium, 06 low, 08 medium, 10 medium, 11 medium, 12 medium); candidate preferred in 0; no clear difference in 3 (OS4-04 low, 07 high, 09 low). Mean rubric scores, baseline vs candidate, 0 to 4: path completeness 3.25 vs 3.00, task clarity 3.58 vs 2.92, state coverage 3.00 vs 2.92, evidence soundness 3.58 vs 2.25, downstream impact 3.58 vs 2.92. Critical findings: baseline 0, candidate 4 (OS4-01, 03, 05, 08), all of the form "invents a capability or step the input does not support". The OS4-01 finding (provider names) is overstated: the decision assumes two named providers exist and names none. The candidate lost in the five NONE scenarios, where its output is Part A alone (baseline preferred in 06, 10, 11, 12; tie in 07). On decisions alone, the candidate is worse on this evidence. Both arms had the same Part A wording; the candidate prompt also carries Part B and writes the base list in the same pass, and this evaluation cannot separate those causes from sampling variance. The v3 diagnosis (candidate decisions thin) does not hold in v4: the candidate wrote more decisions (88 vs 60) and was judged worse for invention.

### Track B: records only (INDEPENDENT_REVIEW, one reviewer, not blind to the method)
Activation judged correct in 11 of 12 and marginal in OS4-08. All five NONE records were scored 4 on every dimension with no findings ("correct no-op"). The seven active records carry 15 critical findings: questions the input already answers (01, 02), status READY with an open material question (04, 08), inference labelled EVIDENCE (05), an invented guardrail and a signal that needs undefined instrumentation (08), and an unneeded implication (02). Limit: decision ids D1..D9 were not in the records-only pack, so referenceIntegrity was capped at 3 where ids appear; every cited id exists in the candidate output (checked deterministically).

### Track C: downstream plans (two execution sessions, one scorer)
Scope fixed in advance: OS4-01, 02, 03, 04, 05, 08, 09 plus controls 10 and 12. X had the decisions only; Y had the decisions and the record. Scorer found plans mostly equivalent: Y better in 1 (OS4-03), X better in 2 (OS4-04, OS4-10), no clear difference in 6; two differ in substance. OS4-03 favours Y (a blocking question on the missing success goal; correct against the input). OS4-10 favours X, where Y's record list was empty, so that difference is sampling. OS4-04 favours X partly because Y's plan cites a record identifier absent from both files (a leak). Three Y plan texts leak record wording (OS4-01, 04, 08). Y's own claim that it used the record is not evidence that the record improved anything. Input size and record are confounded (Y received more). No demonstrated benefit of the record; one plausible benefit (OS4-03).

### Cost of the reviews and executions (COMPUTED_FROM_TEXT, same method and price)
Track A reviewer 13,334 in / 2,216 out = $0.0488. Track B reviewer 14,187 / 1,986 = $0.0482. Track C X 7,116 / 4,184 = $0.0561. Track C Y 16,618 / 4,149 = $0.0747 (assumes Y received the record file). Track C scorer 13,986 / 2,633 = $0.0543. Track C total $0.1851. Wording given to the sessions is not counted. Latency is spawn-to-report where recorded.

### Conformance and contract findings
- OS4-01 `roles:0:role-without-evidence` (END_USER role without evidenceRefs): a real candidate violation, in `ARTIFACT-CONFORMANCE.json`. The OS3-02 violation did not recur. The boundary check is clean on all 12.
- OS4-03 contract inconsistency (build, not candidate): the prompt says to keep `valueProposition.statement` null when UNKNOWN, but the schema requires a non-empty string, so the candidate wrote "UNKNOWN: not stated in the input". Not fixed here because run records bind the prompt and schema hashes. Fix in the next version.

### Verification
CI ran and passed: run #65 on befee5f and run #66 on df53d0b (workflow CI, pull_request, success) on this branch; earlier runs #58 to #63 also passed. Local gates were also run before each push. An earlier note that CI minutes were exhausted was wrong. The governance change is split into Draft PR #30 (CI #64 on 9633c63 and #67 on 51db615, both success).

### Recommendation (evaluation 3)
REVISE, confidence REDUCED, reviewer independence NOT_ESTABLISHED. The activation defect is fixed on the evidence, but nothing here shows the capability improves the design work: track A prefers the baseline, track B finds weak active records, track C shows no demonstrated record benefit, and the arms cost 4.4x. Unresolved: whether Part A run as its own pass before the strategy changes track A; whether each change should cite the claim that supports it; the OS4-03 placeholder; a direct invention score; repeat runs and a reviewer of established independence.
