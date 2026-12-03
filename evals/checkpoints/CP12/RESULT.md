# CP12 — Release Result

Baseline status: PASS (earlier release candidate).

Current candidate status: NOT_RUN. CP12 release acceptance has not been completed against the current final tree. The maintainer-recorded local result and the latest hosted CI result are kept separate in `docs/release/RELEASE-RESULT.json`.

Hosted CI evidence:

- Main commit `85f0bbac151b266543fdc6b4d51a1346670d6af0`: push-triggered run #2 (ID `46958939385`) completed with `success` on 2026-12-02.
- The earlier candidate record for PR #1 described a failed renderer-security attempt as run #14 after `npm ci`, with `browser render failed (exit unknown)`. Available logs did not identify a definitive root cause. This is a prior-candidate failure record, not the result for the inspected main-head commit.
- Documentation PR head `3df22c16de94f52a1f99c4499b2828a585d7a002`: hosted run #14 (ID `47002413018`) completed with `success`, including the CP12 validator, CP19 package-integrity validator, and final audit.

The later PR validation is scoped to that PR head. It does not approve the release, substitute for the required maintainer release decision, or establish live provider/runtime evidence. CP12 release acceptance therefore remains `NOT_RUN`.

## Baseline contract checks

The previous candidate recorded:

- package integrity
- architecture/implementation boundary
- checkpoint completeness
- schema/registry consistency
- benchmark/stress disclosure
- evaluation isolation
- documentation truthfulness
- reproducible release manifest

These remain historical baseline evidence and must not be presented as a fresh CP12 pass for the current candidate.

## Runtime status

- live visual/provider execution: NOT_RUN
- live benchmark quality/pairwise review/resource counters: NOT_RUN
- live stress/provider outage/auth/quota/long-session execution: NOT_RUN

Current release acceptance remains NOT_RUN until the final tree passes the full release validator on a supported host and the hosted renderer failure is resolved or explained with observed diagnostics.
