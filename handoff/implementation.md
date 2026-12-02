# Implementation Handoff

Implementation is outside `design-director` authority.

The handoff promotes only approved design decisions:

```text
approved direction
→ design system / stable rules when applicable
→ screen/page blueprints
→ component/pattern behavior
→ motion / 3D / effects contracts when applicable
→ asset manifest
→ responsive/accessibility decisions
→ acceptance criteria
```

The downstream implementation agent/runtime owns code and integration.

It must not silently redesign identity-defining decisions.

If implementation reveals a macro design problem:

```text
implementation evidence
→ design-director
→ reopen affected design node
→ revise / re-approve
→ implementation resumes
```

Implementation may adapt code-level details required by the host stack without changing approved design intent.
