# Stitch Provider Card

Role: editable/rapid visual workbench and structured visual artifact generation.

Capability: `visual_workbench`, `visual_artifact_generation`, `visual_inspection`.

Supported semantic operations include:

- create-or-open-workspace
- create-or-edit-artifact
- branch-or-variant
- apply-design-context
- generate-artifact
- edit-artifact
- generate-variant
- retrieve-artifact
- capture
- retrieve
- inspect

Use when:

- rapid visual exploration is useful
- materially different variants are useful
- a structured screen/page artifact is appropriate

Probe the live Stitch tool namespace at runtime. Tool names and surface details can evolve.

Never claim Stitch was used without provider evidence. Preserve project/screen identifiers and artifact previews in durable state when available.

If missing/blocked:

- AUTH_REQUIRED → human auth path
- QUOTA_LIMITED → allowed alternate provider or human
- UNSUPPORTED → another provider or explicit degraded path
- UNAVAILABLE → alternate provider

Failure modes: not connected, authentication required, permission/seat restriction, quota limited, unsupported operation.

Recovery: probe connection and exact operation; one safe transient retry; then alternate provider or human action.


Fallback: Figma when the exact task permits it; otherwise an explicitly degraded render/specification path.

## Generation evidence contract
For generation operations, consume a Generation Request/CDIR and return provider-observed artifact identity/preview metadata. A successful tool call without a retrievable artifact is not generation completion.
