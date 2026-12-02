# Context Economy

## Progressive disclosure

Load only: core → active capability → exact provider/operation guidance. Use native tool search/deferred loading when the host supports it.

## State compaction

After material work, preserve: goal, constraints, decisions, selected/rejected directions, critical evidence, open material questions, blockers, current phase, next action.

## Evidence retention

Keep the smallest evidence that supports a decision. Do not retain screenshots merely because they were collected. Keep source, role, insight, limitations, and decision impact.

## Tool-output rules

Prefer filtered/ranged/interactive/compact/delta outputs. For browser tasks prefer compact or interactive/delta snapshots and change-aware screenshots when supported.

## Context eviction

Context eviction of a visual artifact is not a state change: it does not change artifact identity, artifact version, or accumulated evidence, and it never authorizes re-reading the same artifact. Rehydrate from the durable artifact reference, existing evidence, capture/ref id, or the inspection session state. If the needed detail is not recoverable from durable state, record a bounded `UNRESOLVED` inspection unit — do not re-read identically.

## Decision test

Before a tool call ask: “What information will this add, and what decision will it change?” If the answer is unclear, do not call the tool.


## Typed phase packets

Use `core/context-packets.md` for the canonical packet families. At a material phase boundary, replace raw transcripts with ids/references to durable artifacts and a compact typed packet.

## Budget check

Before a new action, inspect the current efficiency budget. If the expected decision impact is low or the current phase is at its ceiling, stop rather than consuming remaining budget for its own sake.
