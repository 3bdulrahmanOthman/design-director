# Evaluation Policy

Evaluation is output-class aware and multi-lens. A design result is not complete because one judge likes the artifact.

## Canonical authority

`registries/output-classes.json` owns which judge lenses are required for each output class. `registries/judge-policy.json` owns the dimensions and calibration policy for each lens.

## Required evidence

Every required lens must produce an independent judge result against the inspected artifact/version. The generator rationale is not evidence. A judge must cite artifact evidence.

## Decision rules

```text
PASS
→ every required lens PASS
→ required dimensions addressed
→ no open critical/major findings
→ required calibration present

REFINE
→ a required lens needs bounded correction
→ no required lens is BLOCK / NOT_RUN / NOT_APPLICABLE

BLOCK
→ any required lens is BLOCK / NOT_RUN / incorrectly NOT_APPLICABLE
→ unresolved critical/major finding remains
```

An opaque universal quality score cannot be the primary decision and is not part of the canonical judge result contract.

## Independence

Use `separate-agent`, `separate-context`, `same-runtime-separated-role`, or `blind-review`. `generatorRationaleExcluded` must be true.

## Reviewer identity (PHASE-12)

Reviewer identity is a separate axis from the isolation mode: the mode says how the review context was isolated, the identity says what authority performed the review.

```text
INDEPENDENT_REVIEWER — creator and reviewer are distinct model/session authorities
SAME_MODEL_REVIEW    — the same model performed the review
HUMAN_REVIEW         — a human provided the required judgment
```

Every review record declares its `reviewerIdentity`, whether the evidence class it feeds requires independence (`independenceRequired`), and the `confidence` of the outcome (`FULL` | `REDUCED`). When independence is required but only a same-model review is available, the system must escalate, gate, or reduce the confidence of the result — declared in `handling` (`ESCALATE` asks the host for a distinct reviewer, `GATE` routes the result behind the human gate, `REDUCED_CONFIDENCE` lowers the confidence of the outcome). It must never label the same-model review as independent.

- A same-model review is never labeled independent. The record is gate-enforced (`scripts/validate-independent-review.mjs`, suite row `independent-review-contract`).
- `INDEPENDENT_REVIEWER` records name two distinct opaque authority references (`creatorRef`, `reviewerRef`); `HUMAN_REVIEW` names the human reviewer authority. Authority references are host/session-assigned ids — never a provider or model name; reviewer availability and selection are host-owned and never asserted inside the record.
- The independence of a review comes from the distinct authority assessing the declared reviewed artifacts — never from a model switch or handoff. A model handoff preserves continuity; it is not an independent assessment, and a review claiming independence *because of* a switch is blocked.
- Creator rationale must remain separate from reviewer evidence: the reviewer assesses the observed artifact and cites artifact evidence, never the generator rationale (structural exclusion: `generatorRationaleExcluded` stays `true`; textual reliance on it is blocked).
- The review is assessment-only: it consumes the workflow's state, artifacts, and evidence with provenance preserved, and never mutates, replaces, or restarts the canonical design state.

## Output-class policy

For web/product outputs such as `PRODUCT_GUIDE_SITE`, `MARKETING_SITE`, `PRODUCT_UI`, `DASHBOARD`, and `MOBILE_APP`, the required registry lenses are Design + UX + Production. Graphic outputs generally require Design + Production. Spatial interactive outputs may require all three.
