# Visual Artifact Generation Capability

Generate the actual visual artifact required by the task. This is broader than asset generation and is not limited to product UI.

## Canonical operations

- `generate-artifact`
- `retrieve-artifact`
- `edit-artifact` (optional)
- `generate-variant` (optional)
- `compose-artifact` (optional)

## Artifact classes

- structured product/UI design
- poster
- thumbnail/social graphic
- editorial composition
- image-led visual
- brand/creative visual

Specialized vector, motion, 3D, and procedural artifact capabilities are separate semantic capabilities; do not collapse them into generic image generation.

## Canonical execution boundary

The canonical bridge from design reasoning to provider execution is the `Generation Request` (`schemas/generation-request.schema.json`). It is compiled from the active Design Program, Creative Brief/Visual Concept, CDIR, and the canonical Medium Strategy, plus references and constraints. `mediumStrategyId` is required so provider execution cannot silently change the selected medium. Provider-specific prompts, editor commands, API payloads, and tool arguments are transient and are never the design source of truth.

## Provider policy

Provider choice belongs to the broker. Image generation is optional and must never be a required dependency of the Design Director. The broker must match the exact required operation and task-fit artifact class against current provider state.

### Provider classes currently recognized

- `stitch` — structured visual artifact generation when its exact operation is available
- `figma` — structured/editable visual artifact generation when write capability is available
- `approved-image-generator` — raster/graphic artifact generation when configured and authorized
- `rendered-prototype` — explicit degraded render generation when the task permits it; never a creative default

The machine-checkable provider operation matrix is `registries/generation-provider-ops.json`.

## Required inputs

- active `Design Program`
- active creative brief / Visual Concept / CDIR when required by task class
- relevant references/evidence
- real content when available
- output dimensions/format when material
- task-specific acceptance criteria

## Completion rule

A generation call is not completion. Executable generation requires:

```text
request accepted
+ exact operation executed
+ artifact observed/retrieved
+ required visual inspection evidence captured
+ state updated
```

Never claim a specific provider was used without provider evidence.
Never claim an artifact matches the design rationale without inspecting the artifact.
A prompt, rationale, filename, or provider success message is not artifact evidence.

## North-Star composition evidence

Concept evidence and high-fidelity composition evidence are different evidence classes. When the triggering medium strategy targets fidelity beyond a concept, the canonical North-Star composition record (`schemas/visual-comp.schema.json`, guidance `creative/north-star-composition.md`) carries the composition requirements (viewports, real content, final-intended typography, real geometry, final-intended imagery, focal hierarchy, transitions, responsive intent), and final eligibility requires rendered evidence whose attestation follows `schemas/render-attestation.schema.json`. Rendering stays host-bound; generation evidence for the composition is produced and attested through the normal artifact-evidence chain above.

## No-provider / degraded path

If no exact executable provider exists:

```text
required capability
→ exact operation probe
→ no viable provider
→ specification-only
```

A degraded render may be used only when the task explicitly permits the loss of native/editable artifact quality; the resulting fallback remains ineligible as a final deliverable by default and must carry explicit loss/quality metadata. It must be labeled as degraded and must not be presented as equivalent to a native visual artifact.

## Lineage

Edits, variants, and compositions create new artifact lineage nodes. Selected or approved artifacts are never silently overwritten.

## Capability completion is operation-specific

A registered provider that lacks the exact requested operation or required artifact class is not a viable route. The broker must evaluate both before execution.
