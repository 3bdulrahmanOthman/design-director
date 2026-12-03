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

## Experience architecture

When a product carries an authored Information Architecture and Navigation record (`schemas/information-architecture.schema.json`, guidance `creative/experience-architecture.md`), the judge reviews navigation and structure against it. The record is authored intent. Observed navigation findings stay in UX Judge and Site Review output and are not written back into it.

## Journeys and screens

When a product carries an authored journey and Screen Map record (`schemas/journey-screen-map.schema.json`), the judge reviews task flow and screen coverage against it. The record is authored intent. Observed journey evidence stays in Site Review and UX Judge output and is not written back into it.

## Content structure

When a product carries an authored Content and Entity Model (`schemas/content-entity-model.schema.json`), the judge checks that screens present the declared entities and relationships. The model is authored intent. Observed content findings stay in UX Judge and Site Review output.

## Existing system sources

When a product carries an authored System Source Intake record (`schemas/system-source-intake.schema.json`), the judge reads its conflicts and open questions as known uncertainty and does not treat documented claims as observed behavior. The record is authored intent. Observed findings stay in UX Judge and Site Review output.

## System relationship

When a product carries an authored System Relationship record (`schemas/system-relationship.schema.json`), the judge reads the mode and retained anchors as intent and does not score adherence from the record alone. Observed findings stay in UX Judge and Site Review output.

## System proof

When a product carries an authored System Proof record (`schemas/system-proof.schema.json`), the judge treats its rendered evidence as inputs to review, not as a verdict. Observed findings stay in UX Judge and Site Review output.

## Principle

A polished visual artifact is not automatically a good UX artifact. UX findings are recorded separately from visual findings so one cannot mask the other.
