# VEP-4 scenario pack (static only)

Proposal material. Not in the release payload and not wired into `npm test`.

`scenarios.json` maps the 12 general scenarios (VE-01 to VE-12) and 20 negative scenarios (VE-N01 to VE-N20) from `EVALUATION-PLAN.md` to a deterministic plan-structure check where one exists. `run-scenarios.mjs` runs each mapped fixture through the VEP-2 validator.

    node run-scenarios.mjs

What the result means:
- `PLAN_VALID`: the mapped plan has no structural findings. It does not mean the scenario passed.
- `REJECTED:<code>`: the validator rejects the mapped defect with that code.
- `NO_STATIC_CHECK`: nothing deterministic applies. The scenario needs a render or independent review.
- Every scenario carries `rendered: NOT_RUN` and `live: NOT_RUN`. The runner fails if any is changed. No scenario is reported as passed.

Each scenario lists `covers` and `doesNotCover`, so a structural check cannot be read as more than it is. Current split: 28 scenarios have a structural check and 4 (VE-N01, VE-N11, VE-N17, VE-N18) have none. Many of the 28 cover only a precondition (for example VE-N08 checks that an effect states a purpose and fallback, not that effects are unstacked).
