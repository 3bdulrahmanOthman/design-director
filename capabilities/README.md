# Capability Packs

Capabilities are semantic needs and are loaded on demand. Providers are selected only after the exact required operation and task fit are known.

## Active visual capability surface

- `visual_workbench` — editable/spatial visual workspace
- `visual_artifact_generation` — full visual artifact generation
- `visual_inspection` — artifact evidence capture/retrieval/comparison
- `procedural_visual_generation` — parameterized effects/backgrounds
- `vector_artifact_generation` — SVG/vector artifacts
- `motion_artifact_generation` — motion artifacts
- `3d_artifact_generation` — 3D scene artifacts

The last four may currently be recognized without an enabled execution provider. In that case the correct result is explicit degraded/specification-only output.

## Design boundary

Implementation is not an active Design Director capability. Frontend implementation is downstream and is represented through `handoff/implementation.md`.

Recommended load order:

```text
capability pack → provider card → exact operation guidance
```

## Generation execution boundary

`Generation Request` is the canonical bridge from CDIR to an execution provider. Provider-specific prompts/payloads are transient. A provider result must be observed/retrieved before executable completion is claimed.
