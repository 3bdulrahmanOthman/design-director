# Image Search Provider Card

Role: locate externally sourced visual assets/references.

Capability: `asset_research`, `asset_generation` (fallback tier).

Operations: discover candidate imagery, retrieve with provenance metadata, classify reference/placeholder/production candidacy.

Requirements: an approved configured image-search provider or browser-based discovery.

Auth: provider-dependent; missing auth surfaces as `AUTH_REQUIRED`.

Permissions: read-only retrieval; no account creation.

Quota/cost: low–medium; prefer one targeted query over broad fan-out.

Failure modes: not configured, quota limited, results without usable provenance.

Fallback: `agent-browser` discovery against curated sources; then explicit placeholder with provenance.

Recovery: one transient retry, then alternate retrieval route; record what was actually used.

Side effects: read-only; downloads stay project-local.

Must return provenance/source information where possible. The director decides whether an item is a reference, placeholder, or production candidate. Externally sourced assets must not be marked production-ready without a usable license/usage determination; otherwise keep them as REFERENCE or PLACEHOLDER.
