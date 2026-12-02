# SearXNG Provider Card

Role: local/private web discovery provider.

Capability: `research`.

Probe:

- reachable endpoint
- service health
- query execution

If configured but down:

```text
health check
→ safe start only when policy permits
→ verify
→ fallback if sufficient
```

If not installed:

```text
check install policy
→ ask/auto-install according to host policy
→ verify
```

Fallback: approved web retrieval/browser path when SearXNG cannot satisfy the research requirement.

Recovery: health check → policy-approved start → verify → fallback.

## Failure modes

- configured but down → health check, policy-approved start of the existing service, verify, fallback
- not installed → check install policy, then approved install or an approved retrieval fallback
- transient query failure → one retry before falling back

Do not start Docker or alter the system merely because the provider is absent. Decide whether the capability can be satisfied more cheaply by another approved retrieval path.
