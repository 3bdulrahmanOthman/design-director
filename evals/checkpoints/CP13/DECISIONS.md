# CP13 — Contract Enforcement Foundation — Decisions

Accepted:

- keep the provider-neutral architecture unchanged
- make gate approval authority explicit and externally bound
- treat `RECOMMENDED` as distinct from `APPROVED`
- require explicit user or authorized host-policy approval for human-required gates
- bind approved gates to a host-supplied authority context hash
- compare candidate state against the immediately previous durable state before material advancement
- require matching transition evidence for gate and phase changes
- preserve compact transition evidence in durable state
- keep unsupported output classes rejected until their canonical checkpoint

Rejected:

- self-approval by the Director
- accepting an artifact's self-declared actor identity as proof of authority
- implicit approval inferred from selected options or user constraints
- allowing a candidate state to invent a transition history disconnected from the previous durable state
- broad creative-system changes in the contract-enforcement checkpoint
