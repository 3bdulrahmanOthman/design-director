# CP12 — Release Checklist

This checklist distinguishes contract/package evidence from release approval and live runtime evidence.

| Gate | Current state | Evidence / limitation |
| --- | --- | --- |
| Version and metadata consistency | NOT_REVALIDATED | Candidate metadata is recorded as v2.1.0; current CP12 validation has not been rerun. |
| Canonical architecture and capability boundaries | REPORTED PASS (contract-level) | Maintainer checkpoint records and the architecture review; not independently rerun in this review. |
| Research, creative synthesis, generation, critique, recovery, and handoff contracts | REPORTED PASS (contract-level) | CP0–CP11 and CP13–CP20 checkpoint lineage; this does not prove live provider execution. |
| Evaluation isolation | REPORTED PASS | Fixture isolation policy and validators are present; fixtures are evaluation-only. |
| Release payload inventory | REBUILT IN BRANCH; FINAL CHECK NOT_RUN | The current branch inventory contains 789 payload files (790 packaged including the manifest). `RELEASE-MANIFEST.json` must be validated against the exact final tree. |
| Full package / CP12 validator | NOT_RUN | Current CP12 acceptance is not approved until rerun against the final candidate. |
| Hosted CI | FAIL — run #14 | `npm ci` passed; `renderer-security` failed with `browser render failed (exit unknown)`. Root cause is not established. Retry is deferred while Actions quota is exhausted. |
| Live runtime/provider evidence | NOT_RUN | Requires actual target-host/provider execution and recorded evidence. |

## Release decision

**NOT APPROVED.** The recorded local checks are maintainer-reported and are kept separate from the failed hosted CI run. The candidate must not be described as having a green CI run or completed CP12 release acceptance.

The release gate can be closed only after the final tree passes the complete package/contract suite on a supported host, the renderer failure is resolved or explained with observed diagnostics, the final manifest is verified, and all non-runtime publication gates in `.github/OPEN-SOURCE-READINESS.md` are satisfied.
