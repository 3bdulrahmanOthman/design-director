# Creative Search

Creative Search is the canonical search-space artifact for materially different visual concepts. It is not a list of pretty variants and it does not choose a winner by itself.

## Canonical artifacts

- `schemas/creative-search.schema.json`
- `schemas/visual-concept.schema.json`
- `templates/creative-search.json`

## Contract

A Creative Search binds a bounded set of sibling Visual Concepts to one Creative Brief and records a deterministic pairwise diversity assessment. The assessment is recomputed from each concept's structured `distinctiveMoves[].key`, not trusted from prose.

## Primary diversity axes

```text
composition
visual-metaphor
hierarchy
imagery
spatial
```

## Secondary diversity axes

```text
density
typography
interaction
motion
signature
medium
```

A pair is materially distinct only when it differs on at least **3 axes**, including at least **1 primary axis**. Color, font swaps, radius, shadows, icon swaps, and wording changes do not count as diversity axes.

## Territory-level search

For exploratory tasks (`searchMode: EXPLORE`), the search additionally records a `territorySearch` object: the material question the exploration answers, a novelty justification, the declared territory axes, and the minimum number of territory axes any pair must differ on (at least 3). Territory-level search is additive to concept diversity — a search whose candidates differ on every concept axis can still be one world.

Territory axes:

```text
spatial-grammar
visual-metaphor
imagery-language
material-depth-model
typographic-composition
interaction-motion-mechanism
```

Territory differences are recomputed by the validator from the concepts' own fields (`spatialIntent`, `visualMetaphor`, `imagery`, `shapeSurface`, `typography`, `interactionCharacter` + `motionIntent`) after cosmetic vocabulary (palette, typeface names, radius/shadow/icon/wording) is filtered out. Each pairwise comparison records the recomputed `territoryDifferingAxes` and a `territoryStatus`; a pair whose territory token sets coincide is `TOO_SIMILAR` no matter how different its concept-axis keys claim to be. A territory search may reject all candidates and pivot once within the declared bound.

## Search behavior

```text
Brief
  ↓
Candidate Concepts
  ↓
Pairwise Diversity
  ↓
Diversity Gate
  ├─ DISTINCT → continue
  └─ TOO_SIMILAR → reject/pivot
```

When diversity is insufficient, do not generate endless variants. Use the bounded pivot policy, preserve the strongest candidates, and re-open the search at the violated axis.

## Reject-all

Reject-all is a valid search outcome when none of the candidates satisfies the brief or the diversity contract. Reject-all must preserve the search record and a resumable pivot reason; it must never be rewritten as convergence.

## Convergence

Creative Search records the search space and diversity evidence. Selection/approval remains downstream and is subject to the canonical gate and evaluation contracts.
