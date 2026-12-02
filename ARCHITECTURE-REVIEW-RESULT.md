# Architecture Review — Open-Source Preparation Branch

Status: **STATIC CONTRACT REVIEWED — LIVE PROVIDER EXECUTION NOT CLAIMED**

The `chore/open-source-readiness` preparation branch contains the v2.1.0 skill line plus subsequent CP13–CP20 contract and design-engine hardening. It is a draft candidate, not the repository's default branch or an approved public release. The v2.1.0 Git tag remains a historical snapshot; this branch is not represented as a new GitHub Release.

## Accepted architecture boundaries

- Design Director owns design reasoning, planning, research decisions, art direction, design-specific evidence, critique, and design handoff.
- The host agent/runtime owns credentials, global permissions, execution governance, model billing, account provisioning, and system-wide state.
- Semantic capabilities are selected before providers; providers are replaceable and probed for the exact operation.
- Research is question-first and bounded by decision value.
- Progressive disclosure loads only the active capability, provider, and operation guidance.
- Visual artifact generation, visual inspection, logical design judgment, and downstream implementation are separate concerns.
- A generated artifact is not complete until it is retrievable and supported by the required render/inspection evidence.
- Design, UX, and production acceptance remain independent lenses.
- Evaluation fixtures and static contracts are not live runtime evidence.
- Frontend implementation and deployment remain downstream of the Design Package.

## Candidate measured surface

- 16 semantic capabilities
- 15 provider cards
- 12 provider states
- 69 JSON schemas
- 62 static evaluations
- 28 runtime-external behavioral scenarios
- 18 cross-modality benchmark cases
- 12 stress cases
- 122 guidance files, of which 121 are operational modules (the remaining file is a navigation index)
- 21 checkpoint directories (CP0–CP20)

These are repository counts, not claims of live execution or visual quality.

## Known host-runtime acceptance work

The following remain unverified until exercised in a target host:

- live provider availability, authentication, permissions, and quota behavior
- actual artifact generation and retrieval across providers
- rendered visual quality and human pairwise comparison
- resource use, long-session behavior, concurrency, and provider outage recovery
- live RTL and localization rendering

## Maintenance decisions

- Keep the skill host-neutral and provider-neutral.
- Keep package integrity validation separate from GitHub Release publishing.
- Preserve historical v1/v2 checkpoint evidence and tags.
- Keep repository-only automation out of the installable skill payload. Keep maintainer and migration history indexed separately in `docs/README.md`, and do not load it as runtime guidance unless a task explicitly needs it.
- Require explicit provenance and redistribution rights for images, fonts, models, and other third-party assets.
