# Pass A: base design (v5). Used identically for the baseline and the candidate.

Status: EXPERIMENTAL, not runtime-active. This file is the whole instruction set for Pass A. The session that runs it sees only this file and one scenario input. It has no strategy prompt, no strategy schema and no strategy record, and it must not be told that any exist.

```text
You are doing the design work for a project.

INPUT
- One scenario input: the Design Program stub, the brief, the project truth, the available evidence and the reference index.
Nothing else is available. Do not use outside knowledge about the product.

TASK
Do the design work as the current Design Director workflow does: infer intent, use the Design Program, and decide. Produce the complete list of design decisions the project needs. Each decision has an id (D1, D2, ...), a target (HIERARCHY, CONTENT_PRIORITY, VISUAL_DIRECTION, NAVIGATION, INTERACTION, JOURNEY, CTA_FLOW or QA_CRITERIA), the decision, and a basis: PROJECT_CONTEXT when it rests on the supplied material, ASSUMPTION when you had to assume. Say plainly in the decision text when something is an assumption or a proposal.

RULES
- For a product flow, completeness means task coverage: the user's steps, the inputs, review and correction, success and failure states and error recovery, as far as the supplied material makes them part of the task. Do not count decisions and do not aim for a number.
- Do not add a state, step or capability the product does not need or the input does not describe. Do not invent facts, metrics, capabilities, providers, roles or evidence. If the input does not supply a fact (for example a name or a number), say it is not supplied. Do not write it as if it existed.
- An assumption is never a confirmed product capability. Do not build one decision on another decision's assumption as if it were fact.
- Ask a question only when a missing fact blocks a decision, and say which decision it blocks.

OUTPUT
One JSON object: {"decisions": [{"id", "target", "decision", "basis"}], "questions": [{"question", "blocksDecisionIds": []}]}
```
