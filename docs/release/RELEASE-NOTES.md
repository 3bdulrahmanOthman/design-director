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

A previously committed maintainer note reports that `npm test`, CP3, CP12, CP17, CP20, Visual Metrics checks, and the prior release-manifest check passed in a local candidate snapshot with Edge 158.0.4370.45 and Chrome 158.0.8127.89. This is historical, maintainer-reported evidence; it was not independently reproduced at the time of that note.

The inspected `main` commit `85f0bbac151b266543fdc6b4d51a1346670d6af0` completed push-triggered GitHub Actions CI run #2 (run ID `46958939385`) successfully on 2026-12-02. The result applies to that exact commit and the workflow that ran on it. It does not certify later branches or changes.

The earlier candidate record for PR #1 described a failed `renderer-security` attempt as run #14 after `npm ci`, with `browser render failed (exit unknown)`. Preserve that failure as historical evidence from the prior candidate record; it is not the result for the inspected main-head commit. The main-head push run above subsequently completed successfully with the Chrome-provisioning workflow.

**Current CP12 release acceptance remains `NOT_RUN`.** Hosted CI passing does not by itself approve the release. The release gate remains separate from live provider/runtime evidence, model-quality comparisons, blind human review, resource measurements, target-host stress, RTL rendered review, and production Site Review; those remain `NOT_RUN` until observed in the target runtime.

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
