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
| Hosted CI | PASS — main-head push run #2 | Commit `85f0bbac151b266543fdc6b4d51a1346670d6af0` passed run ID `46958939385` on 2026-12-02. The earlier candidate record for PR #1 described a failed renderer-security attempt as run #14; preserve that as historical evidence, not as the result for this main-head commit. |
| Live runtime/provider evidence | NOT_RUN | Requires actual target-host/provider execution and recorded evidence. |

## Release decision

**NOT APPROVED.** The inspected main-head commit has a successful hosted CI run, but CP12 release acceptance remains `NOT_RUN`; CI success is not release approval and does not prove live provider/runtime quality.

The release gate can be closed only after CP12 acceptance is explicitly completed against the final candidate, the final manifest is verified, and all non-runtime publication gates in `.github/OPEN-SOURCE-READINESS.md` are satisfied. Live runtime evidence must remain separately scoped to what was actually observed.
