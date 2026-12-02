# Open-Source Readiness Audit

**Audit date:** 2026-12-01  
**Repository visibility at last check:** Private  
**Preparation branch:** `chore/open-source-readiness`  
**PR:** #1 remains draft and unmerged.

This is a release-readiness record, not approval to change repository visibility, rewrite Git history, delete refs, or merge the preparation branch.

## Decisions recorded in this branch

- Original skill source, technical documentation, schemas, scripts, tests, examples, and configuration use the MIT License.
- First-party visual/media assets listed in `ASSET-PROVENANCE.md` are designated for CC BY 4.0 distribution under `ASSET-LICENSE.md`.
- Project name, logo, and other marks remain subject to the separate trademark policy.
- Third-party materials remain under their original licenses and permissions; neither MIT nor CC BY 4.0 grants rights the project maintainer does not control.
- No separate contributor agreement or additional relicensing grant is required; contributions are offered under the MIT License to the extent contributors have the right to grant it.
- CI is intended to run the static/contract suite on push and pull request. A green CI run does not establish live provider or target-host browser evidence.
- The website/landing page is separate and out of scope for this repository change.
- The repository is an installable agent skill, not an npm library or application; `package.json` remains private to prevent accidental npm publication.
- The Skills CLI install path does not depend on GitHub Releases.

## Repository state

- The default branch is still `main`; this branch has not been promoted.
- The preparation branch removes the internal `upgrade-foundation/` planning directory from its current tree while retaining the relevant project history and governance records.
- A current-tree cleanup does not erase files from earlier commits, tags, or releases.
- The candidate is not a clean-root history snapshot. Publishing the branch as-is would also expose reachable history and tags.

## Remaining release gates

1. **Predecessor lineage:** confirm that every predecessor-derived file or concept embodied in the refs to be published is owned by the maintainer or otherwise authorized. `PROVENANCE.md` records the conceptual lineage but does not claim to prove rights in historical Git objects.
2. **Full-history security review:** run a secret and sensitive-data scan across every commit and tag intended to remain reachable. Revoke any exposed credential before publication.
3. **Verified private backup:** create and verify an external `git clone --mirror` backup, including all refs and any Git LFS objects, before rewriting or retiring history. This has not been performed by the GitHub connector.
4. **Refs and releases:** inspect the actual tags/releases and approve a retention or retirement list. Old tags can keep older content reachable even after a branch is replaced.
5. **Current CI evidence:** the latest observed hosted run (#14) completed with failure in `renderer-security` after `npm ci` passed. The error was `browser render failed (exit unknown)`; the available log does not establish whether the cause is the runner environment or the renderer. A prior-candidate maintainer-reported Edge/Chrome validation is recorded in `RELEASE-RESULT.json`; it does not validate the edited tree or replace a successful hosted run. A rerun is deferred because the GitHub Actions usage limit has been reached.
6. **Security reporting:** enable and test GitHub private vulnerability reporting before public visibility. If unavailable, publish a monitored private reporting channel first.
7. **Asset attestation:** the branch now states the intended MIT/CC BY 4.0 split and lists the first-party assets. Before publication, the maintainer must confirm that they control the rights needed for each listed asset and that no unlisted third-party source material is embedded.

## Validation boundary

- The prior-candidate local renderer report lists Edge 158.0.4370.45 and Chrome 158.0.8127.89; those versions are historical evidence, not a fresh test of this branch head.
- The hosted CI failure is a real observed failure; it is not relabeled as a pass or attributed to a proven root cause. The workflow now provisions Chrome explicitly using a commit-pinned setup action and exports its exact executable path. Renderer launch failures now retain bounded stdout/stderr, executable/version, exit code, and signal diagnostics. These are preventive changes only; the edited workflow and diagnostics have not been rerun because the Actions usage limit is exhausted.
- No live provider, model-quality, production-site, or target-host execution is claimed from static fixtures.
- The complete CP12 release gate remains `NOT_RUN` until its current state is independently revalidated.

## Launch decision

**NOT READY FOR PUBLIC VISIBILITY YET.** The license scope and asset documentation have been made explicit on this branch. Public release still requires the history/secret review, a verified private backup, predecessor and asset attestation, ref-retention approval, private security reporting, and a successful current CI/release validation. No visibility change, force-push, tag deletion, release deletion, or merge has been performed.

## Follow-up audit — 2026-12-02

This section records checks performed after the original 2026-12-01 audit. It does not supersede the launch decision above.

### Verified current-tree observations

- The candidate tree contains 899 Git tree entries (802 blobs and 97 tree objects); the recursive tree response was complete and not truncated.
- No suspicious secret/credential/key/database filenames were found by the current-tree path-name scan. This is a filename-only screen, not a content scan and not a historical scan.
- `.gitattributes` contains only `* text=auto eol=lf`; no Git LFS filter is configured. No apparent LFS pointer files or large (>5 MiB) blobs were found in the current tree. This does not substitute for checking LFS objects reachable from every historical ref.
- The repository exposes two branch heads (`main` and `chore/open-source-readiness`), plus pull-request refs. No tag refs or GitHub Releases were returned by the inspected refs/releases endpoints.
- The release manifest contains 788 payload entries. The three CP20 Site Review PNGs are already in the manifest. Their provenance entries have now been added to `ASSET-PROVENANCE.md`; the fixture README now separates MIT-licensed source/records from the three CC BY 4.0 screenshot assets, and the changed README SHA-256 has been refreshed in the release manifest.
- The latest preparation-branch head contains those documentation and manifest updates. No CI run or status check has been observed for that latest head.

### Still blocked / not performed

- A verified `git clone --mirror` backup was not created. The execution environment could not resolve `github.com`, and the GitHub connector does not provide a local mirror/backup export or a separate private repository destination. A branch inside the same repository is not an acceptable substitute.
- A complete secret/sensitive-data scan across all commits and refs was not performed. The GitHub connector can inspect current-tree files and metadata, but the available connection does not expose the required full-history clone/scanner workflow or secret-scanning administration/alert endpoints.
- Predecessor-derived historical material has not been cleared for redistribution. The existing provenance record explicitly does not establish rights in every old Git object.
- The maintainer's legal/rights attestation for each enumerated visual asset remains an owner responsibility; the register documents provenance and a conditional grant but cannot independently establish ownership.
- GitHub private vulnerability reporting could not be queried or enabled/tested through the available connector actions. The `SECURITY.md` policy alone is not evidence that the feature is active.
- `npm ci`, `npm test`, CP12, and full manifest verification were not run locally on the latest head. The runner had no network access to clone the private repository, and the latest recorded hosted CI run remains run #14 (failed at `renderer-security` on an older commit). The subsequent Chrome setup/renderer diagnostic changes remain unverified.
- No clean-root public snapshot was created. No default-branch update, branch deletion, force-push, tag deletion, visibility change, or PR merge was performed.

**Updated launch decision: NOT READY FOR PUBLIC VISIBILITY.** The candidate can proceed only after the owner creates and verifies an external private mirror backup, completes the all-refs history/security/rights review, confirms asset rights, activates and tests private security reporting, and obtains passing validation for the exact final tree. The historical branch must not be made public as-is merely because the current working tree is cleaned.

