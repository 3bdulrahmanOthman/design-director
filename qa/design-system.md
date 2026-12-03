# Design-System QA

Verify the compiled system against the approved direction:
- semantic token purpose
- typography roles
- component states
- responsive rules
- accessibility semantics
- reuse/consistency
- drift from approved identity

A system can be internally consistent and still be wrong if it drifted from the approved visual thesis.

When a system relationship record exists, also verify:
- the relationship mode matches what the work actually did, and retained anchors were not changed
- compatibility metadata is honest: removals are breaking, breaking changes bump the major version, and affected consumers have an approved migration
- components consume semantic tokens, not primitives
- a parallel exploration did not touch the production system
