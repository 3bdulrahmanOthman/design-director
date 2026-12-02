# Creative Search Routing

Use Creative Search only when exploration is materially justified by ambiguity, identity uncertainty, novelty, or an explicit multi-direction request.

The canonical sequence is:

```text
Creative Brief
  ↓
Visual Concepts
  ↓
Creative Search artifact
  ↓
pairwise diversity gate
  ├─ distinct → continue downstream
  └─ too similar → reject/pivot
```

A search is a bounded search space, not a decorative list. Candidate concepts must be siblings of the same brief and output class.

The search validator recomputes diversity from `distinctiveMoves[].key`; self-reported prose is not enough. Each concept must expose at least three distinct axes including one primary axis. Each pair must differ on at least three axes including one primary axis.

Primary axes: composition, visual metaphor, hierarchy, imagery, spatial.
Secondary axes: density, typography, interaction, motion, signature, medium.

Do not count color swaps, font swaps, radius, shadow, icon, or wording changes as search diversity.

## Territory-level search (EXPLORE)

Different concepts can still share the same world. When `searchMode` is `EXPLORE`, the search must also carry a `territorySearch`: a question-first, bounded statement of which visual territories the exploration opens. It starts from a material design question (the `question` field must be an actual question) and a novelty/complexity justification, and it is bounded by the same direction count and pivot budget as the rest of the search.

Territory axes are not concept axes. They describe the visual world a candidate lives in:

```text
spatial-grammar
visual-metaphor
imagery-language
material-depth-model
typographic-composition
interaction-motion-mechanism
```

For exploratory tasks the candidates must differ across at least three territory axes. The validator recomputes territory differences from the concepts' own prose fields (spatial intent, visual metaphor, imagery, surface/material, typography, interaction/motion) after filtering stopword and cosmetic vocabulary; self-reported territory axes are not enough. Color-only, font-only, radius-only, icon-only, shadow-only, or wording-only changes never count as territory diversity — a palette or typeface swap leaves the territory token set unchanged, so such a candidate is rejected as the same territory.

When a pair fails territory diversity, reject the candidate and pivot once within the declared bound (`maxPivots` is capped at 1 for a territory search). Never loop by re-deriving the same territory with new adjectives.

When a pair fails diversity, keep the best evidence, record the failed axis, and pivot within a bounded budget. Never loop by endlessly producing near-identical variants.

Reject-all is valid. It preserves the search artifact and a resumable reason; it is not convergence. Selection and approval remain downstream.
