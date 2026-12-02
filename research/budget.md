# Research Budget and Stop Rules

Budgets are adaptive ceilings, not quotas.

## Start with the smallest useful probe

Budget ceilings are canonical in `DESIGN-DIRECTOR-ARCHITECTURE.md` §15 and mirrored operationally in `policies/budgets.md`. The numbers below must stay identical to both; the reconciliation audit (`npm run reconcile:audit`) fails if they drift.

- FAST: up to 2 searches and 3 focused inspections
- STANDARD: up to 4 searches and 6 focused inspections
- DEEP: up to 8 searches and 12 focused inspections

These are ceilings only. There is no minimum search or inspection quota; stop below the ceiling as soon as the decision is answered or further evidence has low marginal value.

## Continue only when

- a material question remains unanswered
- evidence conflicts materially
- a new source is likely to change the direction
- the user explicitly requests broader exploration

## Stop when

- the question is answered
- evidence converges across independent sources
- new sources repeat existing patterns
- remaining uncertainty is low-impact
- the action budget is exhausted

## Cache

Reuse evidence whose freshness window is valid. Override only for explicit freshness-sensitive requests (for example “latest”, “current”, or “this week”).

Never chase a numeric candidate quota for its own sake.
