# Git History Rewrite Plan

**Status:** Planned; not executed.  
**Repository:** `3bdulrahmanOthman/design-director`  
**Default branch at last check:** `main`  
**Preparation branch:** `chore/open-source-readiness`

## Observed repository shape

- The preparation branch is ahead of `main` and contains the substantive candidate work plus release-readiness documentation.
- Its current tree removes the internal `upgrade-foundation/` planning directory, but the branch retains its ancestor history.
- Removing a path from the current tree does not remove the corresponding blobs from earlier commits.
- Historical tags/releases are separate refs. Replacing the default branch alone does not remove content reachable through those refs.
- Repository visibility was still reported as `private` at the latest metadata check.

## License and asset treatment on the preparation branch

- Original skill/software source, technical documentation, schemas, registries, validation scripts, tests, examples, and configuration are licensed under MIT.
- First-party project visuals enumerated in `.github/ASSET-PROVENANCE.md` are designated under CC BY 4.0.
- Project marks remain outside those copyright licenses. Third-party material retains its original terms.
- The former named POS regression fixture has been generalized to `restaurant-pos`; all four regression records remain in place as an evaluation fixture rather than being deleted.
- The licensing documents do not establish rights in historical commits, predecessor files, or any third-party material that may exist in old refs. Those still require a full-history review.

## Required backup before rewrite

A complete mirror backup must preserve all refs, annotated tag objects, commit/tree objects, and any Git LFS objects. Store it in a separate private location and verify its integrity before changing refs.

The connected GitHub workflow can inspect and update repository objects and refs, but it cannot perform a verified local `git clone --mirror`, run a full-history secret scanner, or create and validate an external backup. Therefore the backup and history rewrite are **not complete**.

## Safe transition sequence

1. Create and verify a private mirror backup outside this repository, including refs and LFS objects.
2. Run a full-history secret and sensitive-data scan across all refs proposed for publication; revoke any exposed credential before proceeding.
3. Confirm rights in predecessor-derived material and every historical file/asset that would remain reachable.
4. Inspect current tags/releases and approve an explicit retain/retire list. Do not assume a sanitized branch makes old tags safe.
5. Review the preparation branch's final tree and validate its installer path, license scope, docs, manifests, and current test evidence.
6. Build a sanitized public root snapshot only after the previous gates pass. Exclude internal planning/session artifacts and any material not approved for redistribution.
7. Replace the default branch history only after explicit approval of the exact new root and the backup.
8. Retire or replace old tag/release refs only according to the approved retention list.
9. Clone the resulting repository afresh and verify the root commit, expected files, installer path, hashes, and reachable refs.
10. Keep the mirror backup private and offline; do not publish it as a branch or release.

## Outstanding owner/host actions

- Full-history secret and sensitive-data scan: **not performed**.
- Verified external mirror backup: **not created**.
- Predecessor-material rights attestation: **pending**.
- Tag/release retention decision: **pending**.
- GitHub private vulnerability reporting: **must be enabled and tested before visibility changes**.
- Hosted CI: latest observed run #14 failed in `renderer-security`; rerun deferred due to the Actions usage limit.
- Current CP12 release acceptance: **NOT_RUN**.
- Force-push, branch deletion, tag deletion, release deletion, and visibility change: **not performed**.

Do not use this plan as authorization to perform any destructive Git operation. Each rewrite/ref-retirement step requires the maintainer's explicit approval after reviewing the exact backup and ref list.
