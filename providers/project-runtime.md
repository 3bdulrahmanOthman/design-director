# Project Runtime Provider Card

Role: downstream implementation environment and project-local render substrate.

Capability: downstream implementation/render substrate only; not an active Design Director capability.

This provider is NOT an active design-director implementation capability. Frontend implementation remains outside the Design Director authority.

It may be referenced by an explicitly scoped downstream implementation agent or by the rendered-prototype fallback when an existing project render path is needed.

Responsibilities outside the Director:

- inspect project implementation
- edit project files within downstream approval
- run existing build/render commands
- return rendered evidence for visual/UX QA

Never treat this card as permission for the Design Director to implement the frontend.

Failure modes: runtime/tooling broken, missing dependencies, destructive-risk operation, out-of-scope scope.

Recovery: diagnose within downstream host policy; do not switch stacks or grant the Design Director implementation authority.


Fallback: none — surface the downstream runtime blocker when required.
