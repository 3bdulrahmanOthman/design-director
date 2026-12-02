# Font Metadata Provider Card

Role: structured font metadata and candidate discovery.

Capability: `typography_research`.

Operations: script coverage lookup, weight/axis/variant listing, delivery/format check, candidate discovery.

Requirements: network or local font metadata access; no account for open metadata sources.

Auth: none for open metadata; provider-dependent otherwise.

Permissions: read-only.

Quota/cost: negligible; prefer metadata queries over opening many font pages.

Failure modes: endpoint unavailable, stale metadata, incomplete script coverage data.

Fallback: `web-retrieval` or `agent-browser` against official foundry/metadata pages; specimen inspection through the browser.

Recovery: one transient retry, then alternate metadata route; document the source actually used.

Side effects: read-only.

Prefer metadata before opening many font pages. Never claim license/delivery safety from metadata alone — verify at the foundry/licensing source before production commitment.
