# Architecture decisions

Two questions in the remediation brief could not be settled by testing alone, because
each is a choice about what the record is allowed to say. Both are decided here, with
the reasoning, the trade-off accepted, and what the validator now enforces. Neither
decision changes canonical runtime schemas: this is an experiment, and the artifact
stays inside `experimental/`.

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
