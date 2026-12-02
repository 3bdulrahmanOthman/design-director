# Visual Workbench Capability

Use a provider-neutral visual workspace when the task benefits from an editable or spatially organized design artifact.

## Canonical operations

- `create-or-open-workspace`
- `create-or-edit-artifact`
- `branch-or-variant`
- `retrieve-artifact`
- `apply-design-context`

## Provider contract

The broker must select a provider by exact operation and task fit, not by provider name alone.

### Stitch

Preferred for rapid visual exploration, materially different variants, early page/screen direction, and fast visual convergence when the required operation is available.

### Figma

Preferred when the task requires an editable structured design artifact, components, variables, layout systems, or design-system work and write permission exists.

### No native workbench available

Do not silently substitute project HTML. If the task requires a native/editable workbench artifact, surface the capability gap. A rendered prototype may be used only as an explicitly degraded artifact-generation path when the task permits it.

## Artifact evidence

Every material workbench operation must return durable artifact evidence when available:

- workspace/project reference
- artifact/screen reference
- version/branch identifier
- screenshot/preview
- provider status/metadata relevant to the decision

Never claim a native workbench artifact from a prompt, plan, or prose rationale alone.

## Scope

This capability owns the visual workspace interaction. It does not own frontend implementation, deployment, or production runtime changes.
