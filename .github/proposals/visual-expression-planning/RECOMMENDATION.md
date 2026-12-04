# Recommendation (draft, end of the proposal stage)

Status: DRAFT for maintainer decision. This is a recommendation, not a decision. It changes no payload file.

## Recommendation: REVISE

Do not integrate yet. Run the rendered baseline and candidate comparison first, then decide between INTEGRATE and REJECT.

## Why not INTEGRATE
Gate B (behavioral value), Gate C (board utility and cost) and Gate D (visual and technical safety) in `EVALUATION-PLAN.md` need rendered baseline and candidate runs and a live provider check. None exists. Every rendered and live result is NOT_RUN. Static checks show the contract is coherent and enforceable. They do not show the plan improves a rendered design.

## Why not REJECT
Gate A (contract integrity) has support (`CONTRACT-MAP.md`, `RFC.md` section 2). Five gaps were verified against main: no section record, page-level concept layer, QA cannot name a failing section, handoff acceptance is free text, and effects and iconography guidance is thin. The audit also found what already works and is not rebuilt (asset plan, interaction, motion, workbench lineage, inspection, design system).

## What exists now
- One optional record with nested sections, a ledger and board state. No board schema.
- A prototype schema, template and standalone validator with 15 valid and 54 invalid fixtures (`prototype/`).
- Five guidance drafts (`guidance/`).
- A scenario pack: 28 of 32 scenarios have a structural check, 4 have none, and all rendered and live results are NOT_RUN (`scenarios/`).

## Revisions to make before integration
1. Run the baseline against the candidate on at least VE-01, VE-04, VE-07 and VE-08, with rendered evidence and independent review. These cover the high-ambition case, the functional case, the skip path and the explicit-request path.
2. Settle the open maintainer decisions in `RFC.md` section 9 (5 to 9). Motion reference and Generation Brief intake affect existing schemas.
3. Obtain the design mocks. None were supplied. They override this proposal where they differ.
4. Cut the guidance to what fits the `SKILL.md` line ceiling: one index entry and three or four short extensions of existing files, not five new files.
5. Decide whether VE-N01, VE-N11, VE-N17 and VE-N18 are checked by a reviewer rubric or dropped. The validator cannot check them.
6. Record an ADR if the plan becomes canonical.

## Cost if integrated
See `RFC.md` section 6. Roughly a CP29-sized change (about 41 files), a `SKILL.md` ceiling bump, several release-contract counts, a regenerated manifest, and a rebase over open PR #28.

## Not claimed
No rendered output, provider run, baseline comparison or quality improvement has been measured. Nothing here says the plan makes designs better.
