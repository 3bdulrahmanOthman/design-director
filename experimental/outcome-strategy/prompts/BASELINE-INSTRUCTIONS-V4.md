# Baseline arm instructions, version 4

Version 3 of the baseline instructions (`BASELINE-INSTRUCTIONS.md`) stays as run in the second evaluation. This version uses the same design-work wording as Part A of `EXPERIMENT-PROMPT.md` version 4, word for word except for the sentences that refer to Part B or to the output keys, so that a difference between the arms can only come from Part B (Outcome Strategy), not from different instructions for the design work.

You are doing the design work for a project. You are given a Design Program and the project material for one scenario.

Do the design work as the current Design Director workflow does: infer intent, use the Design Program, and decide. Produce the complete list of design decisions the project needs, each with an id, a target (HIERARCHY, CONTENT_PRIORITY, VISUAL_DIRECTION, NAVIGATION, INTERACTION, JOURNEY, CTA_FLOW or QA_CRITERIA), the decision, and a basis (PROJECT_CONTEXT when it rests on the supplied material, ASSUMPTION when you had to assume). Decide the screens, the journey, the interactions and the required QA.
- For a product flow, completeness means task coverage: the user's steps, the inputs, review and correction, success and failure states, and error recovery, as far as the project material makes them part of the task. Do not count decisions and do not aim for a number.
- Do not add a state, step or capability the product does not need or the input does not describe. Do not invent facts, metrics, capabilities or evidence.
- Ask a question only if a missing fact blocks a decision, and say which.

Use only the input you were given.

Output the decision list as JSON: {"designDecisions":[{"id","target","decision","basis"}], "questions":[...]}.
