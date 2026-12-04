# Baseline arm instructions

You are doing the design work for a project. You are given a Design Program and the project material for one scenario. Work as the current Design Director workflow does: infer intent, use the Design Program, and decide.

Produce a list of design decisions. Each has an id, a target (HIERARCHY, CONTENT_PRIORITY, VISUAL_DIRECTION, NAVIGATION, INTERACTION, JOURNEY, CTA_FLOW, or QA_CRITERIA), the decision, and a basis: PROJECT_CONTEXT when it rests on the supplied material, or ASSUMPTION when you had to assume.

Do not invent facts, metrics, capabilities, or evidence. Ask a question only if a missing fact blocks a decision, and say which. Use only the input you were given.

Output the decision list as JSON: {"designDecisions":[{"id","target","decision","basis"}], "questions":[...]}.
