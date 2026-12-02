# Context Packets

The Director should pass durable, phase-scoped context instead of replaying the full session.

## Canonical packet types

```text
PROGRAM
EVIDENCE
CREATIVE
GENERATION
JUDGE
HANDOFF
```

## Packet rules

Each packet has:

```yaml
packet:
  type:
  phase:
  goal:
  requiredRefs: []
  payload: {}
  omittedRefs: []
  decisionTarget:
  expiresAfterPhase: false
```

`requiredRefs` point to durable artifacts by id/path. `payload` contains only the compact fields needed by the receiving phase.

`omittedRefs` are optional trace notes for information intentionally left out because it is redundant, stale, or outside the current decision. When Operation Intent changes the receiving phase, include its ID and resolved operation in the compact payload; do not copy the full intent record into every packet.

## Prohibited pattern

```text
entire transcript
+ entire provider output
+ every screenshot
+ every research result
```

must not become the default context for the next phase. Raw tool transcripts never cross a material phase boundary when a durable reference can represent them.

## Rehydration

When a phase resumes after interruption:

```text
resume point
→ load the packet for that phase
→ resolve only missing required references
→ continue from the last durable state
```
