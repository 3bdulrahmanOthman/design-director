# Clean-room Benchmark Review

## Why this project

This benchmark is intentionally unrelated to restaurant POS, SaaS dashboards, game hosting, or developer tooling. It tests whether the director changes its visual reasoning with the product domain.

## Test input

“Create a premium website for Rosewood Museum’s autumn exhibition, The Quiet Machine. Make it cultural, cinematic, and contemporary, but not like a generic museum template.”

## Expected adaptive behavior

- classify as STANDARD/EXPLORATORY
- infer public exhibition discovery + visit-planning goal
- identify imagery/type/motion as unresolved only where they can materially affect the result
- avoid broad research fan-out
- use art-direction sources for visual language and typography sources for type direction
- keep unavailable final imagery as explicit placeholders/references
- make motion narrative and optional, not ornamental by default

## Clean-room result

The contract run produced the intended non-dashboard thesis: “quiet mechanical poetry” with editorial pacing, asymmetric composition, exhibition-first storytelling, and a restrained kinetic signature.

The run also respected the no-fabrication rule and did not invent artist names, dates, prices, reviews, or attendance claims.

## External evidence used for the review

SiteInspire currently exposes an exhibitions category with recent 2026 entries, including museum/exhibition examples. Typewolf maintains current typography resources and real-world font usage data. These sources were used only to validate source routing and were not treated as mandatory dependencies.

## Result

Contract behavior: PASS

Runtime provider evidence state: NOT_RUN in this offline package build. Live Stitch/Figma/browser-provider execution must be set to VERIFIED only after an actual target-runtime run with provider artifacts and measured usage.
