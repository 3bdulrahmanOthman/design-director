# UX Judge

The UX Judge evaluates whether the designed experience supports the user's actual job.

Use only when the task has interaction, navigation, content structure, or product UI responsibilities.

## Dimensions

- task clarity
- information hierarchy
- navigation
- discoverability
- interaction model
- states
- responsive behavior
- content resilience
- accessibility
- motion usability

## Behavioral model

When an interaction or flow is complex enough to carry an authored behavioral model, the UX Judge reviews the experience against it. The model is the Interaction Contract (`schemas/interaction-contract.schema.json`, guidance `creative/interaction-contracts.md`); the judge checks observed behavior against the declared states and transitions and does not re-derive or duplicate them. Recovery, keyboard, focus, and accessibility intent is declared in the Interaction Resilience record (`schemas/interaction-resilience.schema.json`); the judge and accessibility review check rendered behavior against it and do not rebuild it.

## Principle

A polished visual artifact is not automatically a good UX artifact. UX findings are recorded separately from visual findings so one cannot mask the other.
