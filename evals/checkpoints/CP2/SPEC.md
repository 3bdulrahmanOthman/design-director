# CP2 — Capability Specification

Goal: canonicalize capability semantics for the v2 creative design engine without introducing mandatory providers.

Requirements:

1. Remove active v1 capability authority for `visual_canvas`, `visual_generation`, `implementation`, and `motion_implementation`.
2. Introduce canonical visual capability IDs for workbench, artifact generation, inspection, procedural, vector, motion, and 3D.
3. Keep provider choice behind the semantic capability broker.
4. Permit recognized-but-unbacked capabilities with explicit specification-only degradation.
5. Prevent rendered project HTML from becoming the creative exploration default.
6. Keep frontend implementation outside Design Director authority.
7. Require artifact evidence for material visual completion.
