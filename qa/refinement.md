# Refinement and Pivot

Critique must result in an explicit next action.

## Decisions

```text
PASS
REFINE
REOPEN
BLOCK
```

### PASS

Use only when there are no unresolved critical/major findings within scope and the artifact satisfies its active acceptance criteria.

### REFINE

Use when the direction/concept remains valid and findings can be addressed without changing the upstream design hypothesis.

### REOPEN

Use when evidence indicates that an upstream decision is wrong or when multiple material findings share the same upstream root cause.

### BLOCK

Use when progression is unsafe, impossible, or unsupported within the active scope and no approved degradation exists.

## Root-cause refinement

Example:

```text
three sections feel crowded
one hero has weak hierarchy
navigation competes with content
        ↓
shared root cause = composition strategy
        ↓
REOPEN
        ↓
revise concept/composition
```

Do not patch each symptom independently.

## Bounded convergence

Track:

```yaml
iteration:
qualityChange:
materialFindingsResolved:
remainingMaterialFindings:
expectedGain:
cost:
```

Continue while expected material improvement justifies another pass. Stop when quality plateaus, remaining issues are low-impact, or the acceptance gate is satisfied.
