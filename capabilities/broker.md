# Capability Broker

Resolve semantic needs, not tool names. The broker maps a needed capability to the smallest provider action that can satisfy it.

## Resolution

```text
CAPABILITY
  → required operation
  → probe provider state
  → choose best-fit provider
  → execute minimal operation
  → compact result
```

### Provider selection order

1. Provider that satisfies the exact operation and task fit.
2. Provider with the stronger quality/coverage for that task when both are viable.
3. Lower-context-cost provider when task fit and quality are equivalent.
4. Alternate interface for the same provider.
5. Alternate provider.
6. Policy-approved repair/install path.
7. Human action.

Never pick a provider because it is configured. Pick it because it is the smallest viable way to satisfy the capability, with task fit evaluated before context-cost savings.

## Recovery handoff

When the selected provider fails, return the failure to the canonical recovery policy before selecting a replacement. The broker must not improvise retries or silently widen provider scope. The recovery policy owns retry budget, human gates, state preservation, and degraded output.

```text
exact failure
→ persist state
→ recovery policy
→ re-probe exact operation
→ route again only when justified
```

## Availability

`CONNECTED` is not a capability state. A provider is usable only when the exact requested operation, permissions, quota, and authentication are valid.

## Tool loading

Do not preload every provider schema. If the host supports native deferred tool loading/tool search, use it. Otherwise load only the provider card and exact operation guidance needed for the current step.

## Recognized but unbacked capabilities

A semantic capability may exist in the registry even when no execution provider is currently enabled. This is intentional for future or host-native media such as procedural visuals, vector generation, motion artifacts, and 3D artifacts.

When `providers` is empty:

```text
recognized capability
→ no executable provider
→ do not invent a tool
→ use specification-only degradation when permitted
→ otherwise surface the capability gap
```

Never route an unbacked capability to an unrelated provider merely to avoid declaring a limitation.
