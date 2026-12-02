# Visual Research Provider Card

Role: structured visual-research/evidence retrieval.

Capability: `research`.

Use for:

- research question planning support
- source retrieval
- reference materialization
- structured evidence collection
- visual reference analysis where the provider supports it

Boundary:

- it is not the browser itself
- it is not the art director
- it is not a required provider for every design task

If unavailable, use approved web retrieval/browser capabilities when they can answer the same design question.


Fallback: approved web retrieval or browser research when equivalent evidence is sufficient.

Recovery: probe supported connection/setup path; otherwise route to the approved fallback and record the actual source.

## Missing connection

If the visual-research provider is configured but unavailable, probe its supported connection/setup path when the capability is material. If setup is not pre-authorized or requires authentication, surface the recovery choice; otherwise use an approved retrieval/browser alternative.
