# Research Basis

Verified sources reviewed for the 1.2.8 architecture/review cycle on 2026-09-29:

- OpenAI Tool Search — deferred tool loading to avoid importing every tool definition up front.
- Anthropic — effective tool design and token-efficient tool responses; pagination/filtering/truncation guidance.
- Microsoft Research — 2026 work on long-horizon context compression and web-agent/tool design.
- Adobe Research — principle-aware visual design evaluation and localized feedback.
- Figma — current remote MCP, write-to-canvas, and Figma skills documentation.
- Google Stitch skills — current generation/edit/variant workflow, prompt boundary, project/screen persistence, artifact retrieval.
- Vercel `agent-browser` — compact/interactive/delta snapshots and change-aware screenshots.
- Anthropic Frontend Design — intentional, distinctive, non-templated visual direction.
- gstack design skills — consultation, design-shotgun comparison, and bounded visual review patterns.

## Design implications adopted

1. Keep the always-loaded skill core small.
2. Discover/load tools only when the task needs them.
3. Treat tool output size as part of the interface contract.
4. Preserve compact state and decisions instead of raw transcripts.
5. Validate generated artifacts, not the agent's design rationale alone.
6. Separate visual fidelity, UX/functionality, and implementation verification.
7. Use adaptive research and stop on marginal value.
8. Treat providers as replaceable implementations of semantic capabilities.
9. Make recovery explicit for missing, blocked, paid, auth, quota, and permission states.
10. Prefer bounded targeted refinement over repeated full regeneration.

## Current provider facts that must still be runtime-probed

Figma remote MCP connectivity and write-to-canvas eligibility; Stitch tool namespace and quotas; browser/provider availability; authentication; plan/seat limits. Runtime state supersedes this document when a provider changes.
