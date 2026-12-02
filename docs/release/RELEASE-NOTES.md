# design-director v2.1.0 — Candidate Notes

## Release posture

This package is the contract-level `v2.1.0` release candidate: the staged CP0–CP12 architecture line, the `v2.0.1` visual polish, and the CP13–CP20 contract/design-engine hardening delivered in this release.

The release is provider-neutral. Image generation, Figma, Stitch, 3D, motion, vector, browser, and research services are optional capabilities resolved at runtime.

## What is included

- Adaptive Design Program, independent Operation Intent routing, and task/output classification
- Visual Knowledge, Reference Intelligence, and user-first reference intake
- Visual Thesis, Creative Brief, Visual Concepts, and provider-neutral CDIR
- Provider-neutral generation contracts and artifact lineage
- Independent design / UX / production critique
- Bounded refinement, pivot/convergence, recovery, and context economy
- Check-level Audit Coverage Ledger for systematic multi-check audits
- Optional Design Dials for concept-level variance, motion, and density trade-offs
- Evidence-bound Objective Visual Metrics with separate structural and actual source-evidence verification
- CP17 semantic enforcement for identity-sensitive BRAND/IMAGERY coverage, evidence-bound USER_EVIDENCE resolution, class-to-source registry reconciliation, ceiling-only adaptive research budgets, and negative fixtures
- Optional Site Review with explicit LIVE_BROWSER, PROVIDED_SCREENSHOTS, and STATIC_SOURCE evidence boundaries
- Task-appropriate Design Package and downstream implementation handoff
- Design, taste, rejection, reference, and artifact memory contracts
- 69 JSON schemas
- 62 static evaluations
- 28 runtime-external behavioral scenarios
- 18 cross-modality benchmark cases
- 12 stress cases
- 15 provider cards and 16 semantic capabilities

## Validation record and current CI status

A previously committed maintainer note reports that `npm test`, CP3, CP12, CP17, CP20, Visual Metrics checks, and the 787-entry release-manifest check passed in a prior local candidate snapshot with Edge 158.0.4370.45 and Chrome 158.0.8127.89. This is historical, maintainer-reported evidence; it was not independently reproduced during this review and does not validate the edited tree now represented by this branch head.

The latest observed hosted GitHub Actions run is **run #14** for PR #1. `npm ci` completed, but `npm test` failed in `renderer-security` with `browser render failed (exit unknown)`. The available log does not record enough process diagnostics to establish whether the cause is browser launch, runner environment, or renderer behavior. This must remain a failure, not be relabeled as a pass.

The CI workflow has since been hardened to provision Chrome explicitly using a commit-pinned setup action and export its exact executable path. The renderer now captures bounded stdout/stderr and reports the browser executable/version, exit code, and signal when launch fails. These changes are unverified until a future hosted run; they do not change the result of run #14.\n\nA hosted rerun is deferred because the GitHub Actions usage limit has been reached. No new CI run has been triggered during this edit. Do not treat the absence of a rerun as evidence of success.

**Current CP12 release acceptance remains `NOT_RUN`.** The local result record and the hosted CI result are separate evidence sources; the latter is currently failed. The release is not approved until the CP12 gate is run against the final candidate and the hosted browser-dependent failure is resolved or authoritatively explained.

## Runtime evidence boundary

The following remain `NOT_RUN` until a target host produces observed evidence:

- Live visual quality or model/provider superiority
- Blind human pairwise benchmark review
- Real token/context and wall-time measurements
- Provider outage, authentication, and quota exercises
- Long-session runtime resource measurements
- Live RTL rendered artifact review
- Production/target-host Site Review

Static fixtures and markdown records are never presented as live execution evidence.

## Design boundary

`design-director` ends at the task-appropriate Design Package and implementation handoff. Frontend implementation remains downstream and is not part of this skill's authority.

## Integrity

Exact release payload membership and per-file SHA-256 values are recorded in [`RELEASE-MANIFEST.json`](RELEASE-MANIFEST.json). The external release bundle is generated from the clean release tree and is not stored inside the repository, avoiding self-referential packaging.

## Licensing

Original skill/software source and technical documentation are MIT-licensed. First-party visual/media assets listed in `.github/ASSET-PROVENANCE.md` are CC BY 4.0. Project marks and third-party materials are excluded from those grants; see the repository's license-scope and trademark policies.
