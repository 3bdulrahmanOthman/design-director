# Token Economy Policy

Optimize for quality per unit of context, not minimum tokens at any cost.

## Before loading

1. Can the task be completed without this capability?
2. Can a smaller capability answer the question?
3. Is the provider already active?
4. Can a compact/deferred operation return only the needed data?

## After each tool

Convert raw output into one of:

- durable evidence
- decision
- blocker
- artifact reference

Then discard redundant raw output when safe.

Visual reads (image files, canvas previews, regions, slices) are tool output like any other: account them (`visualReads`), compress each into evidence or an artifact reference, and never re-read an identical visual without new evidence. Context eviction of an image does not authorize re-reading it.

## Escalation rule

Increase context/tool depth only when the previous result failed to resolve a material question or quality/root-cause issue.


## Phase-boundary rule

Do not replay raw tool output across material phase boundaries when a durable artifact reference is available. Pass the smallest relevant context packet instead.

## Selective escalation

Escalate one dimension at a time (research, context, actions, screenshots, or iterations) and record why the previous envelope failed to resolve a material design question.
