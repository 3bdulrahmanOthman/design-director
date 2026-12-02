# Figma Provider Card

Role: editable structured design workbench and design-system environment.

Capability: `visual_workbench`, `visual_artifact_generation`, `visual_inspection`, `design_system`.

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

Use for:

- editable frames/components/variables/layouts
- design-system work
- controlled visual refinement
- native Figma handoff

Probe at runtime:

- remote server connection
- target file/selection
- edit permission
- write capability
- quota/limits

Read-only is still a usable inspection/recon state when only reading is required.
Write-to-canvas must never be assumed from connection alone.
Never represent a screenshot as a native editable Figma artifact.

Failure modes: not connected, authentication required, read-only access, permission/seat gate, quota limited, unsupported operation.

Recovery: probe target file/selection and exact write/read operation; human auth/seat flow when required; then permitted alternate provider.


Fallback: Stitch for rapid/alternative visual workbench operations; explicit render/specification degradation only when permitted.

## Generation evidence contract
For generation operations, consume a Generation Request/CDIR and return native artifact identity/preview metadata. A screenshot alone is not proof of an editable native artifact.
