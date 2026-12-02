# CP5 — Generation

Status: PASS (contract-level)

## Review
CP5 replaces prompt-first generation with a provider-neutral Generation Request/Result protocol. Exact semantic operations are routed through current provider state and artifact-class fit. Generation must produce observed artifact evidence before executable completion; missing providers yield explicit degraded/specification-only output; edits and variants preserve lineage.

The capability remains provider-agnostic and does not require GPT Image, Figma, Stitch, or any specific tool.
