# Adaptive Planning

Plan a subgraph, not a checklist.

1. identify uncertainty and risk
2. select the smallest sufficient capabilities
3. allocate a budget
4. choose a stopping condition
5. escalate only when evidence or quality results justify it

Default direction count: 1–3 based on ambiguity, not tool availability.


## Domain and research routing

Resolve `outputClass` first, then select the smallest active domain set from `registries/domain-routing.json`. Only after domain selection, derive material research questions and route question classes to source roles using `registries/research-routing.json`.

The active domain ceiling is 3. Research questions are capped at 6 total and 4 material questions. `NOT_NEEDED` is a valid research status.
