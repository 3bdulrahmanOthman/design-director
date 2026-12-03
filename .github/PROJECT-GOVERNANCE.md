# Project Governance

This document defines how work is recorded and coordinated in the repository. It does not define runtime Design Director behavior.

## Work tracking

Use GitHub Issues for actionable work:
- Bugs describe reproducible defects and expected/actual behavior.
- Features and enhancements describe observable outcomes and testable acceptance criteria.
- Documentation issues identify affected files and the canonical source of truth.
- Refactors describe internal restructuring and explicitly state that behavior should remain unchanged.

Use parent issues for broad workstreams. Keep independently reviewable implementation units in separate issues when they have distinct acceptance criteria or dependencies. Reference related issues explicitly. Do not create duplicate issues for the same contract gap.

Use GitHub Projects as the operational view of status and sequencing. Recommended fields:
- Status: Backlog, Ready, In Progress, In Review, Done, Blocked.
- Priority: P0, P1, P2, P3.
- Area: Core, Creative Intelligence, System Intelligence, Experience Architecture, Interaction, QA, Providers, Release.

Keep workflow status in the Project Status field, not in labels. Use milestones only for coherent release or roadmap boundaries; do not use them as a second status system.

## Documentation and decisions

Use documentation for durable knowledge, not to mirror issue status:
- DESIGN-DIRECTOR-ARCHITECTURE.md remains the canonical broad architecture reference.
- Capability, schema, registry, and validator files remain authoritative for their respective operational contracts.
- docs/decisions/ is the home for accepted Architecture Decision Records (ADRs).
- docs/audits/ is the home for dated evidence-based technical audits.
- Historical audits remain historical. Correct their index/context when needed; do not silently rewrite original findings as if they were current.

An ADR is warranted for a consequential decision affecting authority boundaries, lifecycle, contract shape, compatibility, or provider/host strategy. Do not create an ADR for every implementation detail. The ADR template is in ADR-TEMPLATE.md. A proposed decision stays in an issue or discussion until accepted.

When changing files covered by docs/release/RELEASE-MANIFEST.json, regenerate that manifest using the repository's canonical builder and verify the resulting hashes. Do not hand-edit payload hashes as a substitute for running the builder.

## Evidence and validation

- A green CI run proves only that the configured checks completed for the exact commit.
- Contract-level tests do not establish live provider execution, model quality, target-host compatibility, resource measurements, or production-site review.
- Keep NOT_RUN, PENDING, PASS, and FAIL scoped to the evidence actually observed.
- Preserve historical failures and results. Add newer observations rather than deleting or relabeling earlier evidence.
- Material contract changes require positive and negative fixtures, validator coverage, evaluation updates, and documentation reconciliation.

## Labels

The proposed label catalog lives in labels.yml. Type, priority, and area labels are orthogonal. Apply or update labels through GitHub repository settings or GitHub CLI; this catalog alone does not create labels. The one-time [GitHub Project Bootstrap](PROJECT-BOOTSTRAP.md) guide synchronizes labels, creates/links the Project, adds custom fields, and populates active issues/PRs. Do not delete unrelated or pre-existing labels during synchronization.

## Experimental capability surface

`experimental/` is the repository's experimental-capability surface. It holds isolated experiments that are not runtime-active: nothing under it is loaded by `SKILL.md`, preflight, capability routing, runtime registries, or release manifests, and an experiment may only become a native capability through an explicit accepted decision.

The category is declared here so the enforcement points stay in lockstep and no experiment can enter a release by existing:

- `scripts/build-release-manifest.mjs` and `scripts/validate-cp12-release.mjs` exclude `experimental/` from the release payload. Experimental content is never installable skill content, so it is not a payload entry and does not change payload counts.
- `scripts/validate-reconciliation.mjs` excludes the `experimental/` root from the canonical architecture tree contract, because the architecture document describes runtime architecture and an isolated experiment is not part of it.

Decision: recorded 2026-12-03 with the Outcome Strategy experiment ([Issue #27](https://github.com/3bdulrahmanOthman/design-director/issues/27)). Do not extend these sets with ad-hoc names; a new boundary category needs its own recorded decision.

## Repository changes

- Work on focused branches; do not commit project-management or architecture changes directly to main.
- Prefer pull requests with complete validation evidence.
- Do not force-push, delete refs, rewrite history, change visibility, publish releases, or merge without explicit maintainer authorization.
- Keep package.json private unless a separate decision changes the product distribution model.
