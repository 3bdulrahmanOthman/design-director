# CP25 — Content and Entity Model Contracts

Status: PASS

## Decisions

- The model is semantic. Attribute types are meanings (text, date, media, reference), not storage types, and the gate rejects database, CMS, and visual vocabulary in the schema.
- Activation is optional and checked against the declared model. The simple-product fixture shows the omitted case: the validator confirms the candidate supports no signal, so no record is created.
- Lifecycle and localization appear only when their signal is declared, so irrelevant machinery is not forced on simple content.
- References from screens, journeys, and patterns resolve against the CP24 record when supplied, and pattern references stay free-form ids because no pattern registry exists.
- Guidance extends `creative/experience-architecture.md`. No new SKILL.md disclosure line is added.
