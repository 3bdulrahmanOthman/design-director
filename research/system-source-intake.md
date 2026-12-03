# System Source Intake

System Source Intake is an optional record of what an existing design system actually is, written before any system decision is made. It is `schemas/system-source-intake.schema.json`; the deterministic gate is `scripts/validate-cp26-system-source-intake.mjs`. It is optional and complexity-gated: tasks with no existing system carry no record.

## When it applies

Activate only when a signal is true and a source supports it:

- `SYSTEM_IN_PROJECT_FILES`: the project files contain tokens, components, or styles that form a system.
- `SYSTEM_IN_DESIGN_FILE`: a design file holds a system.
- `SYSTEM_DOCUMENTED`: the system has written documentation.
- `USER_STATED_EXISTING_SYSTEM`: the user says a system exists.

Do not activate for a new product with no system, and do not create a record to look thorough.

## Sources are semantic

Source types are `REPOSITORY`, `CONSUMING_APPLICATION`, `COMPONENT_WORKBENCH`, `DESIGN_FILE`, and `DOCUMENTATION`. Never record a provider, tool, or integration name as a type. Providers stay optional: any host that can read the semantic source may supply it, and a missing provider changes `status`, not the schema.

Each source records whether it was `INSPECTED`, `UNAVAILABLE`, `PERMISSION_DENIED`, or `NOT_ATTEMPTED`. Never infer an unavailable source as inspected. An unavailable source needs a reason and an unresolved question that names it, so the gap stays visible.

## Stance and freshness

Each source has a stance: observed implementation, observed rendering, intended design, or documented claim. The stance must match the source type. Record when a source was inspected and when it last changed. Documentation older than the implementation is marked `STALE`; stale documentation remains a claim, not a fact.

## Authority is per category

The authority map ranks source types per fact category (token value, component API, component behavior, theme wiring, font, global style, visual intent, usage rule). There is no universal hierarchy: one fixed order across categories is rejected. For observed behavior, intent and documentation never outrank what the implementation or rendering shows. For visual intent, the design file may rank first.

## Facts and conflicts

A fact keeps every observation with its source, value, confidence, and evidence reference. Disagreeing observations are recorded as a conflict, never overwritten. A conflict is `OPEN`, `ADJUDICATED`, or `ACCEPTED_DIVERGENCE`. Adjudication follows the authority map unless it explicitly overrides the map with a rationale. A resolved value is allowed only without a conflict or with an adjudicated conflict whose authoritative source holds that value. Open conflicts surface as unresolved questions.

## Boundaries

This record does not duplicate Reference Intelligence, which analyzes visual references. It does not compile, extend, or redesign a system, and it does not decide how a new design relates to the system. It records authored source evidence only, with no findings or scores. Drift and proof stay with QA.
