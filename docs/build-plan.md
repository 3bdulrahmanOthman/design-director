# Maintenance and Validation Plan

Design Director is an installable agent skill. Its runtime behavior is defined by `SKILL.md`, the architecture contract, schemas, registries, capability packs, provider cards, and evaluation suite.

This document describes how to maintain the existing system; it is not a release schedule or a commitment to add features.

## Change sequence

1. **Define the contract** — update the authoritative architecture and relevant schemas before changing runtime guidance.
2. **Update routing** — reconcile capability registries, provider cards, ports, adapters, and progressive-disclosure references.
3. **Preserve evidence** — add or update evaluation cases and negative fixtures for every material behavior change.
4. **Enforce invariants** — update the narrow validator that owns the invariant, then wire it into the test runner.
5. **Update user-facing documentation** — keep README, SKILL frontmatter, MANIFEST, installation guidance, and changelog consistent.
6. **Validate the complete tree** — run `npm ci`, `npm test`, and the focused audit relevant to the change.

## Validation commands

```bash
npm ci
npm test
npm run schema:audit
npm run architecture:audit
npm run evaluation:isolation
npm run final:audit
```

Visual runtime evidence remains host-dependent. Static fixtures and contract tests must never be described as live provider execution or observed visual-quality results.

## Change policy

- Keep provider integrations optional and capability-first.
- Do not add a provider dependency to the core skill entrypoint.
- Do not remove schemas, evaluations, checkpoints, or fixtures solely to reduce repository size.
- Treat `evals/fixtures/` as evaluation-only; never load it as design inspiration.
- Preserve historical tags and checkpoint evidence; do not rewrite published history as routine cleanup.
- Do not create a GitHub Release for every skill update. Installation is performed through the Skills CLI or the documented manual path.
- Require provenance and redistribution rights for every newly added binary or third-party asset.
