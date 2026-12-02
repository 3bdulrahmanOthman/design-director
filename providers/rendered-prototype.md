# Rendered Prototype Provider Card

Role: explicit render-only degradation for visual artifact evidence when no suitable native visual provider exists or when a rendered artifact is all the task requires.

Capability: `visual_artifact_generation` (degraded render path).

Operations:

- generate-artifact (render)
- retrieve-artifact
- capture

Requirements: an existing project renderer or explicitly approved render path.

This provider is NOT a visual workbench and is NOT a creative-first default.
Do not use project HTML/Playwright rendering as the default substitute for a dedicated visual workbench when one is available.

Result must be labeled `render/prototype`, not editable Figma/Stitch/native-canvas artifact.

Failure modes: build broken, no render path, output drift, capture failure.

Recovery: diagnose project-local render path within policy; otherwise declare artifact unverifiable.


Fallback: specification-only when the project renderer cannot execute or when the task needs a native/editable artifact.

## Generation boundary
This provider implements only degraded render generation. It cannot satisfy a native/editable visual-workbench requirement and must not be selected as creative exploration when a dedicated artifact provider is viable.
