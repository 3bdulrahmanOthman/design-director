# Internal Design-System Provider Card

Role: design-director-owned compilation of an approved direction into semantic design-system intent.

Capability: `design_system` (primary provider).

Operations: compile principles, define semantic tokens, map patterns/components/states, produce design-system documentation, validate drift against the approved direction.

Requirements: an approved direction; no external account or MCP.

Auth: none.

Permissions: write-scoped to project design-system artifacts.

Quota/cost: no external cost; pure reasoning/compilation work.

Failure modes: direction not yet approved, ambiguous identity decisions, drift between system output and approved thesis.

Fallback: primary by design; if an external design-system tool (e.g. Figma variables) is available and preferred for a specific operation, route that operation through the broker rather than duplicating it here.

Recovery: reopen the approved direction when identity-level ambiguity appears; never invent identity during systemization.

Side effects: write-scoped; identity-defining system changes remain subject to the design gate.
