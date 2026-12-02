# 60fps Provider Card

Role: focused UI motion/interaction reference.

Capability: `motion_research`.

Fallback: equivalent approved motion source or direct/browser retrieval when 60fps evidence is unavailable.

Recovery: check direct/browser source, approved connection path, then equivalent source or human action; record the actual source used.

Use when motion materially affects the design.

Fallback:
If unavailable or its MCP is not connected:

1. check whether direct/browser access can answer the same question
2. if a supported MCP/connection setup exists and policy permits, offer or perform the approved setup
3. use Motionographer or another approved motion source when equivalent
4. ask the human when connection/auth/payment is required and the specialized capability is materially valuable
5. document the actual source used

Never claim specialized 60fps evidence if it was not actually inspected.
