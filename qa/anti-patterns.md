# Anti-Pattern Review

Inspect for:

- generic AI hero structure
- component wall / card soup
- default dashboard composition
- typography selected by habit instead of fit
- decorative gradients without role
- meaningless motion
- excessive hairlines/rules
- placeholder leakage
- fabricated proof
- inconsistent density
- visual identity borrowed from one source
- repeated identical cards/tiles with no hierarchy or content-driven variation
- default glass/glow/nodes/brain imagery used without subject justification
- monotone section rhythm (every section repeating the same density/layout rhythm)
- generic eyebrow + oversized headline + two-button hero not earned by the brief
- charts/diagrams present only as decoration, encoding nothing

An anti-pattern is a diagnostic signal, not a universal ban. Context can justify a pattern.

The canonical pattern vocabulary is `registries/anti-patterns.json`. The contextual
anti-slop check and the Bolder Pass record (`schemas/bolder-pass.schema.json`,
guidance `qa/bolder-pass.md`) turn this list into a decision: each detected pattern
is either justified in context (a legitimate choice, preserved) or it drives the
`GENERIC`/`FORGETTABLE` classification and the bounded amplification pass. Nothing
here bans a technique outright.
