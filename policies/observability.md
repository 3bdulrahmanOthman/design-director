# Observability

Record compact run metrics without dumping raw context.

```yaml
run:
  task_class:
  capabilities_used: []
  providers_used: []
  tool_calls: 0
  research_calls: 0
  browser_actions: 0
  screenshots: 0
  generations: 0
  refinements: 0
  recoveries: 0
  fallbacks: 0
  human_gates: 0
  token_usage_if_available:
  quality_findings: []
```

Never fabricate token counts or provider usage.
