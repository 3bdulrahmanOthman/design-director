# Autonomy and Side-Effect Policy

## Auto-safe

- read-only inspection
- health checks
- deterministic validation
- querying already configured services
- reversible project-local edits inside approved scope
- installing a project dependency only when the host policy explicitly allows automatic package installation

## Ask before

- installing a new MCP/server/system dependency unless explicitly pre-authorized
- starting a new external/local service unless explicitly pre-authorized
- OAuth/authentication
- changing global configuration
- creating external accounts
- paid subscriptions/upgrades
- destructive repair
- publishing/deployment unless pre-authorized

## Provider-specific principle

A “free” provider is not automatically safe to install. A local dependency may change the machine; a remote provider may require account access. Evaluate side effect, not price alone.

## Never autonomous

- bypass authentication
- invent/exfiltrate credentials
- purchase or upgrade paid services without approval
- destructive external actions outside approved scope
