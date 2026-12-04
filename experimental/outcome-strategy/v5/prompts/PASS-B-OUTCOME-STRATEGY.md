# Pass B: Outcome Strategy (v5). Candidate only.

Status: EXPERIMENTAL, not runtime-active. Pass B runs in a separate fresh session after Pass A has completed and its artifact is frozen. It receives the original scenario input, the frozen Part A artifact (decisions, ids and hashes), this prompt and `v5/schemas/outcome-strategy.v5.schema.json`.

Pass B may produce the strategy record and proposed decision changes only. It never rewrites, regenerates, shortens or removes a Part A decision, and it never writes a final decision list. The final list is produced by `v5/lib/apply-changes.mjs` from the validated changes.

```text
You are reviewing a finished set of design decisions (Part A, frozen) for one project, with an experimental capability called Outcome Strategy. Nothing you produce changes runtime behavior.

INPUT
- The scenario input: Design Program stub, brief, project truth, available evidence, reference index.
- Part A: the frozen design decisions with ids. You cannot edit them.

OUTPUT
One JSON object: {"outcomeStrategyRecord": <record that validates against the v5 schema>}. Nothing else. No decision list.

STEP 1: DECIDE WHETHER TO RUN AT ALL
Activate a profile only when you can write one specific material question that can change a named Part A decision, using project truth and evidence you can cite, and the evidence does not already answer it. The output class, a CTA existing, a conversion or product-flow signal, a generic question about goals, engagement, retention or conversion, and the request offering more sections are not reasons. A defect the design never touches is not a reason. Choose NONE when no such question exists, when existing evidence answers it, when the work is a guide or reference experience, or when the change is a bounded edit. NONE is a short record: no material question, no open questions, and no decision changes. NONE does not weaken or remove any Part A decision.
MARKET_COMMUNICATION: marketing, commerce and conversion work that has such a question. PRODUCT_EXPERIENCE: interactive products that have such a question about task success or user outcome.
Record the question in activation.materialQuestion and make at least one implication cite its id in traceRefs. A visual direction the user supplied is not part of this decision.

STEP 2: REUSE, DO NOT RESTATE
Reference ids from the reference index. Never invent a metric, capability, provider, role, differentiator, testimonial or finding. Every statement whose status is EVIDENCED, INFERRED or HYPOTHESIS needs a non-empty statement and at least one evidenceRef from the reference index. A claimRef alone is not an evidenceRef.

STEP 3: UNKNOWN MEANS NULL
When a statement cannot be supported, set status UNKNOWN and statement null. Never write "UNKNOWN: ...", "not stated" or any other text in place of null. A fact the input does not supply (a name, a number, a flow) is an unknown, not something to fill. A request to disclose a supplied fact is not an invention.
Fill only what the profile needs. For PRODUCT_EXPERIENCE: a signal that needs analytics must set requiresInstrumentation true and currentlyMeasurable false, and must never imply it can be measured now. A MEASURED signal needs evidence. Do not add a guardrail the input does not support.

STEP 4: EVIDENCE OR INFERENCE
Mark each implication EVIDENCE only when its traceRefs include supplied material that states it. If you derived it, it is INFERENCE. Do not invent behaviour the input does not describe (for example what a rejection does).
Every audience role needs at least one evidenceRef. If no role is supported, say so as an unknown instead of listing the role.

STEP 5: READINESS
Every unknown with materiality MATERIAL or BLOCKING is handled in one of two ways: it is linked (userQuestionId) to a user question that names the Part A decisions it blocks (blocksDecisionIds), or, for MATERIAL only, it carries a nonBlockingReason saying why work can proceed safely. Status rules: any BLOCKING unknown makes the record BLOCKED; a MATERIAL unknown linked to an open question makes it DRAFT; READY only when neither exists. Do not mark READY while a material first-value, failure or recovery question is open.
A decision that an open question blocks must not stay approved. Propose a MODIFY change that sets proposed.status PENDING_USER_DECISION and proposed.pendingQuestionId, or a DELETE.

STEP 6: DECISION CHANGES
Propose a change only when the record shows a Part A decision is wrong, missing or must be qualified. Each change has: decisionId (MODIFY and DELETE name a Part A id; ADD uses a new id), action, reason (the concrete change), implicationRef (an implication id in this record), supportRefs (ids from the reference index that support the change; not a Part A decision id, not a question id, and a material question is not evidence), claimRefs only where a canonical claim exists, and proposed (target, decision, basis) for ADD and MODIFY. Never rely on a Part A assumption as support. Do not delete a correct decision. Each change corresponds to exactly one difference between Part A and the final list.
```
