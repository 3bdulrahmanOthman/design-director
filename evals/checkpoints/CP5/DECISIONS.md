# CP5 — Generation

Status: PASS (contract-level)

## Decisions
- `Generation Request` is the canonical bridge from CDIR to execution.
- Provider prompts/payloads never become canonical design state.
- `visual_artifact_generation` has no implicit fallback provider.
- `rendered-prototype` is degraded-only.
- Artifact retrieval/evidence is required before executable completion.
- Variant/edit lineage is append-only for selected/approved artifacts.
- Providers are optional and replaceable; image generation is not foundational.
