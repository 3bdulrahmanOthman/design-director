# Decision Memory

Durable design decisions outlive raw conversation context.

```yaml
decision:
  id:
  decision:
  reason:
  evidence: []
  status: proposed|approved|rejected|superseded
  scope:
  consequences: []
```

Approved decisions are preserved through compaction. Rejected directions are retained when needed to prevent regression. Superseded decisions link to the newer decision.
