# Efficiency Policy

Efficiency is a quality-preserving control system, not a token-minimization exercise.

## Canonical goals

Optimize for:

1. decision value per context unit
2. quality gained per action
3. minimum redundant tool work
4. bounded parallel exploration
5. resumable state rather than replayed history

## Context packet contract

Every phase should consume a compact packet containing only what that phase can act on.

Canonical packet families:

- `PROGRAM` — goal, constraints, knowns, open material questions
- `EVIDENCE` — decision-bearing evidence and relevant visual knowledge/reference roles
- `CREATIVE` — thesis, brief, selected/rejected concepts, relevant taste memory
- `GENERATION` — CDIR, exact operation, selected reference subset, provider constraints
- `JUDGE` — artifact/version, acceptance criteria, relevant references, prior findings
- `HANDOFF` — approved design, system, responsive/motion/3D/effect contracts, QA, exceptions

Raw tool transcripts never cross a material phase boundary when a durable artifact can represent them.

## Action economy

A tool call is justified only when it has a declared:

- purpose
- expected new information or artifact
- downstream decision
- stop condition

Repeated calls that cannot change a decision are forbidden.

## Phase ceilings

These are default ceilings for planning, not targets. Increase only the dimension that is blocking quality.

| Mode | Tool actions | Context packets | Screenshot captures | Parallel branches | Max major iterations |
|---|---:|---:|---:|---:|---:|
| FAST | 8 | 4 | 2 | 1 | 2 |
| STANDARD | 16 | 8 | 4 | 2 | 4 |
| DEEP | 28 | 12 | 8 | 4 | 6 |

Research query and inspection ceilings remain canonical in `policies/budgets.md` and `research/budget.md` and are not replaced by this table.

## Bounded parallelism

Parallel work is allowed only when candidates are independent and comparison is useful.

- FAST: at most 1 candidate branch
- STANDARD: at most 2
- DEEP: at most 4

Do not parallelize provider probes, evidence inspection, or edits that depend on another unresolved result.

## Screenshot economy

For the same unchanged state:

- capture at most once
- prefer delta/change-aware capture when supported
- reuse the captured artifact by reference
- recapture only when the state materially changed or a new viewport/interaction must be verified

## Visual inspection economy

Visual reads (image files, canvas previews, regions, slices) are counted tool actions, not free context. The efficiency budget carries explicit visual counters:

- `visualReads` — every read/inspection of a visual artifact or region, including `Read` of image files; a browser screenshot is not the only counted visual action
- `visualRetries` — re-reads of the same unit after an earlier read
- `visualExpansions` — crop/zoom/region expansions of one unit

The screenshot-economy rules extend to all visual reads: for the same unchanged artifact state, read once, reuse by reference, and never re-read identically. Every inspection action is gated by `scripts/validate-visual-inspection.mjs`: the duplicate guard blocks immediately (not after a retry count), retries are legitimate only after a recorded transient failure within existing recovery semantics, per-unit ceilings are `maxAttemptsPerUnit` (transient retries + expansions) and `maxExpansions`, and the session-level stall breaker stops inspection after `maxStalledActions` consecutive no-progress actions. The contract is canonical in `capabilities/visual-inspection.md` and `schemas/visual-inspection-session.schema.json`.

## Escalation

Escalate exactly one dimension at a time:

```text
quality insufficient
→ identify root cause
→ increase the smallest relevant budget
→ rerun only the affected phase
```

Never expand research + context + actions + iterations simultaneously by default.

## Context compaction

At phase boundaries:

```text
raw output
→ evidence / decision / artifact reference
→ compact state
→ raw output becomes discardable
```

Approved/rejected decisions, critical evidence, blockers, and resume points must survive compaction.

## Marginal-value stop

Stop when the next action is unlikely to create material decision or quality value.

Do not spend remaining budget merely because budget remains.
