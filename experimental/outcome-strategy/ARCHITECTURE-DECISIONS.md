# Architecture decisions

Two questions in the remediation brief could not be settled by testing alone, because
each is a choice about what the record is allowed to say. Both are decided here, with
the reasoning, the trade-off accepted, and what the validator now enforces. Neither
decision changes canonical runtime schemas: this is an experiment, and the artifact
stays inside `experimental/`.

**Status: D1 and D2 approved by the repository owner on 2026-12-04. They apply to this experiment only; no runtime schema changes.**

## D1. Mixed acquisition and in-product outcomes

### The problem

A product can have a real acquisition outcome and a real in-product outcome at the
same time. A landing page whose signup leads into an activation step is the ordinary
case: the page has a conversion goal, and the promise on the page is only honest if
the product delivers it at the first moment of use. Version 1 could record one
profile, so that case had no expression at all.

### Options

**A. One primary profile with explicitly bounded secondary concerns.** The record
keeps one value proposition, one conversion goal, and one set of success signals. The
other domain appears only as a constraint on the primary analysis.

**B. One record with independently applicable sections.** Both profiles can be
present and both are analyzed in full.

**C. Something else, minimal.** A separate record per domain, linked by id.

### Decision

A, with the secondary side bounded hard: at most three constraints, each naming the
domain it comes from, what it constrains, why, and the references behind it.

### Why

B creates the failure this experiment exists to catch. Two full sections in one record
means two value propositions, two conversion goals, and two success-signal sets. When
they disagree, the record has two sources of truth and no rule for which one the
design follows. It also costs reasoning on every record, including the many records
where only one domain is material.

C keeps a single source of truth but pushes the connection out of the record, so the
one fact that matters, that the promise has to be deliverable in the product, becomes
invisible at the point where the design decision is made. Traceability dies at the
record boundary.

A keeps one source of truth and makes the connection explicit and cheap. The
constraint is not a second analysis: it cannot carry a value proposition, a
conversion goal, or a signal, because the schema does not have a place for them.

### What the validator enforces

- `crossProfileConstraints` holds at most three entries and each has an id, a source
  domain, the constraint, a rationale, and references.
- A constraint's `from` may not be the record's own primary profile.
- Constraints are not allowed on a `NONE` record or an inactive record. There is no
  outcome analysis for them to constrain.
- Every constraint must be used by a downstream implication. A constraint that no
  design decision touches is decoration, and it fails validation rather than looking
  like diligence.

### Why three, and what that number is not

Three is an initial upper bound and has not been measured. It is chosen because a secondary side that needs more than three bounded constraints is probably a second analysis in disguise, and the right response then is to split the record by output class, not to raise the limit. It also keeps the secondary side cheap to read. In the first evaluation one scenario used one constraint, so the data say nothing about whether three is too many or too few. Revisit with observed counts. The bound is never a target: each constraint states its relevance, its source references and the implications it changes, and the validator rejects duplicates, constraints with no distinct downstream impact, and impacts that do not trace back to the constraint.

### Trade-off accepted

A single artifact that genuinely serves two output classes, such as one page that is
both a marketing site and an in-product screen, cannot be expressed in one record. It
must be split into two records, one per output class. That is a real limitation and it
is stated in the record schema. It is the price of not having two sources of truth in
one record, and it matches how the runtime already routes by output class.

### What would reopen this

Evidence from real runs that the split costs more than it saves, meaning records where
the two domains are genuinely co-equal and splitting them loses a decision that neither
record can carry alone. No such case has been observed yet. It would be observed, not
assumed.

## D2. Preserve Direction versus Outcome Strategy activation

### The problem

Version 1 treated some preserve-direction cases as reasons to select `NONE`. That
conflates three separate questions:

1. Does an outcome question change this design at all?
2. Is a user-supplied visual direction being preserved?
3. Who has the authority to change that direction?

A user who says "keep this direction, it is approved" has answered questions 2 and 3.
They have said nothing about question 1. Treating their answer as a `NONE` silently
drops outcome work the user never waived, and it does it in the one case where the
direction is most likely to constrain what the outcome analysis may propose.

### Decision

The three questions are recorded separately, and only question 1 decides activation.

- `profile` and `activation` answer question 1, as before.
- `direction.preservesUserDirection` and `direction.preservedRefs` answer question 2.
- `direction.authorityToChange` answers question 3, as `USER_DIRECTION_AUTHORITATIVE`,
  `AGENT_MAY_PROPOSE_CHANGES`, or `NOT_APPLICABLE`.
- `direction.outcomeAnalysisStillApplies` records whether question 1 is still live
  despite the preservation.

An active record with a preserved direction is a normal, expected state.

### Version 3: the stance on direction

`direction.disposition` is now explicit: `PRESERVE`, `EXTEND`, `EVOLVE`, `CHANGE` or `NOT_APPLICABLE`. The routing function never receives it, and the validator runs every disposition through routing for the same outcome question and requires the same profile. An active record must keep `outcomeAnalysisStillApplies` true. An inactive record that keeps a direction must be inactive for a reason other than the direction. `PRESERVE` implies user authority; the other stances imply the agent may propose changes and the user decides. Visual implications under `PRESERVE`, `EXTEND` and `EVOLVE` must cite the preserved reference.

### What the validator enforces

- Preserving a direction requires at least one preserved reference and an authority
  value; preservation cannot be claimed without saying what is preserved and who may
  change it.
- Claiming an authority to change a direction that nothing is preserving is
  contradictory and fails.
- An inactive record that preserves a direction must record
  `outcomeAnalysisStillApplies: false` and must justify the inactive decision with
  evidence. Preserving a direction can no longer be the quiet reason a record went
  inactive.
- When the direction is `USER_DIRECTION_AUTHORITATIVE`, every `VISUAL_DIRECTION`
  implication must cite a preserved reference. A record cannot declare the direction
  authoritative and then propose a new one in the same breath.

### Trade-off accepted

The record grows one optional block, and an agent that only wants to say "no outcome
question here" still has to keep the direction fields out of it. That is a small cost
against the failure it prevents: silently dropping outcome analysis because the user
pinned a visual direction.

### What is not claimed

The validator can check that a `VISUAL_DIRECTION` implication cites the preserved
direction. It cannot check that the implication is faithful to the reference. That
judgment belongs to a reviewer looking at the direction and the proposal, which is one
of the reasons the independent review class exists and why its absence is recorded as
`NOT_RUN` rather than papered over.

## Schema version 2, the smaller fixes

These follow from the brief's list and are covered by fixtures:

- **Audience context** is required for active profiles and must reference the
  canonical audience (`designProgram.<path>` or `aud-<id>`), never copy it.
- **Claims are references.** The record carries `claimRef`, a proof judgment, and
  optional analysis that cannot be derived from the claim. The registry stays
  authoritative, so a copy cannot drift from it.
- **An unknown conversion goal may be recorded as unknown** with a null statement. A
  statement attached to an `UNKNOWN` status needs evidence, because an invented goal
  is indistinguishable from an unverified one.
- **Requiredness is conditional.** The profile's own section is required by the
  schema; the other section is forbidden by the semantic rules.
- **`NONE` stays lightweight.** No audience requirement, no direction requirement, no
  cross-profile constraints. A `NONE` record is a short record that says what was
  checked and why nothing applies.
- **One evidence rule.** Anything asserted beyond `UNKNOWN` cites evidence, and every
  reference resolves against the scenario's canonical reference index or a
  record-local id. The per-field exceptions in version 1 are gone.

## D3. Activation needs a specific material question (over-activation correction)

Of eight candidate records in the first evaluation, six were active with no recorded basis for activation. That is a significant defect. Version 2 let a record be active on output class or a task signal alone, and a CTA or an offered list of sections was enough to look like a reason.

Decision: version 3 requires a `materialQuestion` for every active record (specific, answerable, naming the decision it can change, grounded in cited evidence, not already resolved) and bans structural reasons as the only reason. The full list and the enforcement are in `SPEC.md` 7.1. Trade-off accepted: a legitimately active project that cannot yet state its question as one specific sentence is recorded inactive until it can. The cost of that is a missed analysis; the cost it avoids is analysis on every marketing site and dashboard.

What is not claimed: that the validator can tell a good question from a plausible one. It rejects the generic and unreferenced ones. Quality is a reviewer judgment, and the revised candidate was evaluated separately (see results/FINAL-REPORT.md).

## D4. The prompt contract separates the base design work from Outcome Strategy

In the second evaluation the revised candidate made 26 design decisions against the baseline's 62, and the blind reviewer preferred the baseline in 11 of 11. The cause was a prompt contract problem, not a decision count problem: the prompt fused two jobs, deciding whether Outcome Strategy is needed and producing the record. `NONE` was read as "no extra strategic work", and ordinary design decisions shrank with it.

Decision (owner review of the v3 report): version 4 splits the prompt. Part A is the base workflow's complete design decisions and always runs first; it is written out as `baseDecisions`. Part B is Outcome Strategy and is conditional. `NONE` stops Part B only. Part B changes the final list only through `decisionChanges` (ADD, MODIFY or DELETE, each with a reason and a reference to an implication or the material question of the record). For product flows, completeness is task coverage (user steps, inputs, review and correction, success and failure states, error recovery), not decision count, and the prompt forbids forcing states the product does not need or inventing capabilities. The validator rejects silent changes, unreferenced changes, a `NONE` record that lists changes, and a `NONE` output whose final list differs from the base list (`lib/decision-boundary.mjs`).

Trade-offs accepted: Part A is longer text for the candidate, so the candidate's input cost goes up; the baseline instructions for v4 use the Part A wording so the difference between arms comes only from Part B. What is not claimed: that the validator can tell a good change from a plausible one. Whether the changes help is a reviewer and downstream-test question (EVALUATION-PLAN.md, Evaluation 3).
