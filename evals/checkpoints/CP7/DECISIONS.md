# CP7 — Recovery

Accepted:
- recovery is cross-cutting policy, not a provider-specific hack
- one transient retry is the default maximum
- durable state is persisted before material recovery actions
- provider switching creates new lineage
- human approval is mandatory for auth/payment/global configuration/destructive repair unless explicitly pre-authorized
- degraded results are explicit and resumable where possible

Rejected:
- infinite retries
- silent fallback to unrelated providers
- overwriting approved artifacts
- claiming completion after a tool call without observed evidence
- automatic system-wide repairs/install/auth/payment actions
