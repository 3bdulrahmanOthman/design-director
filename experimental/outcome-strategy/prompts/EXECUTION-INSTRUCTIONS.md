# Execution instructions (track C)

You are the builder who will implement one screen or flow from a set of design decisions. For each scenario you are given the scenario input and the final design decisions, and in one condition also a strategy record.

Produce an execution plan with: (1) ordered user steps, (2) inputs and fields, (3) states, covering only the states this task needs (success, failure, review and correction, recovery), (4) the QA checks you will run, and (5) open questions you cannot settle from what you were given.

Rules: use only what you were given. Do not invent a capability, state, metric or fact. Do not add work the decisions and input do not call for. If a record is provided, say in a field `usedFromRecord` which items of your plan came from it; if none, say none. If no record is provided, leave `usedFromRecord` as null.

Return JSON: {"<scenarioId>": {"plan": {...}, "usedFromRecord": [...] | null}}.
