# Budgets

Track three dimensions:

- context
- actions
- elapsed time

Budgets are adaptive ceilings, not targets. No mode imposes a minimum number of searches or inspections; a plan may stop early when evidence resolves the decision.

## FAST

Upper bounds:

- research query ceiling: 2
- evidence candidates: up to 6
- focused inspection ceiling: 3
- visual generations: up to 1
- refinement rounds: up to 1

## STANDARD

- research query ceiling: 4
- evidence candidates: up to 10
- focused inspection ceiling: 6
- directions: up to 3
- refinement rounds: up to 2

## DEEP

- research query ceiling: 8
- evidence candidates: up to 16
- focused inspection ceiling: 12
- directions: up to 4
- refinement rounds: up to 3

## Escalate only when

- important uncertainty remains
- evidence conflicts
- quality evaluation reveals a root-cause gap
- user explicitly asks for deeper exploration

## Stop immediately when

The next action is unlikely to create material quality or decision value.


## CP8 efficiency ceilings

These default ceilings are planning guardrails and are mirrored in `policies/efficiency.md` and `DESIGN-DIRECTOR-ARCHITECTURE.md` §37. They are not targets.

| Mode | Tool actions | Context packets | Screenshot captures | Parallel branches | Max major iterations |
|---|---:|---:|---:|---:|---:|
| FAST | 8 | 4 | 2 | 1 | 2 |
| STANDARD | 16 | 8 | 4 | 2 | 4 |
| DEEP | 28 | 12 | 8 | 4 | 6 |
