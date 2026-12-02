# CP5 — Generation

Status: PASS (contract-level)

## Scope
Establish provider-neutral Generation Request/Result contracts, exact operation routing, artifact evidence, explicit no-provider/degraded paths, and lineage for edits/variants.

## Exit criteria
- Canonical Generation Request is schema-valid and derived from active design reasoning.
- Provider-specific prompt/API/editor syntax is transient.
- Required generation operations are covered by at least one executable provider for supported classes.
- An executable result cannot reach `COMPLETE` without observed artifact evidence.
- No exact provider yields explicit degradation rather than unrelated fallback.
