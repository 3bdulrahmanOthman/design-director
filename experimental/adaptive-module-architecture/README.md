# Experimental Adaptive Module Resolver — AM-02

**Status:** Experimental resolver prototype. It is not wired into the installed Design Director Skill or any host Skill loader.

## Purpose

The resolver consumes decisions already made by Design Director. It does not classify the task, choose the domain, choose the output class, select a capability, or invoke a provider.

Inputs:
- resolved Operation Intent;
- Task Class and Output Class;
- READY Domain Selection;
- selected workflow steps and explicit omitted operation-step decisions;
- material unknowns and references;
- required and optional capability decisions;
- explicit module signals / requests;
- already-loaded module/provider identifiers;
- provider + exact operation selections made by the canonical Capability Broker.

Output: a **Load Plan**, not execution. It contains selected modules with reasons, skipped modules and reasons, selected/omitted operation steps, deferred provider decisions, and summary counts.

## Files

- `resolver-policy.json` — maps canonical operation steps, extra phase triggers, domain composition rules and QA lenses to Module Index IDs.
- `schemas/resolver-input.schema.json` — strict resolver input.
- `schemas/load-plan.schema.json` — strict plan output.
- `scripts/source-audit.mjs` — checks Module Index, Contract Ownership Index, source paths, capabilities/providers and dependency graph.
- `scripts/resolver.mjs` — policy-driven resolution engine.
- `scripts/resolve-modules.mjs` — CLI entrypoint.
- `fixtures/` — NOVA, functional dashboard and trivial UI edit inputs.
- `tests/resolver.test.mjs` — repository integration tests.

## Run

From repository root, Node.js 20+:

```bash
node experimental/adaptive-module-architecture/scripts/resolve-modules.mjs --audit
node --test experimental/adaptive-module-architecture/tests/resolver.test.mjs
node experimental/adaptive-module-architecture/scripts/resolve-modules.mjs --input experimental/adaptive-module-architecture/fixtures/nova-input.json --out .tmp/nova-load-plan.json
```

Use `--root PATH` for a checkout path different from the current working directory. The CLI rejects output paths outside the repository root.

## Invariants

1. One Design Director Skill remains the only installable entry point.
2. Existing Operation, Task Class, Task Mode, Output Class, Domain Selection and Capability Broker remain canonical.
3. The resolver verifies the active domain set against the canonical output-class route and preserves the maximum of three active domains.
4. Every canonical operation step must be selected or explicitly omitted with a reason and evidence references. There is no silent omission.
5. A selected step must be allowed by the resolved operation. Extra workflow steps need an explicit policy binding and prerequisites.
6. TRIVIAL and SIMPLE tasks cannot silently escalate into heavier creative/exploration paths.
7. Conditional modules are never recursively loaded. Only explicit `requiresModules` dependencies are traversed, with cycle and depth checks.
8. Optional capabilities load only after explicit activation with a rationale.
9. Provider cards and provider ports are planned only after a canonical broker selection supplies provider ID and exact allowed operation. No provider operation is executed.
10. Capabilities without enabled providers remain deferred/specification-only.
11. Already-loaded modules/provider cards are represented as reuse, not duplicate reads.
12. The resolver reads JSON registries/indexes in its process; it does not read Markdown bodies into model context. Host loading remains a separate integration step.
13. A Load Plan is always `PLAN_ONLY_NOT_EXECUTED`. It is not evidence that the host read a file, that a provider ran, or that an artifact exists.

## Evaluation status

The resolver engine was exercised in a local isolated harness with 32 positive/negative cases. The repository test file adds checks against the actual checked-in index and fixtures; those repository-level tests still need to be run from a full checkout. Host-specific file-read/token traces and live provider integration are outside AM-02 and remain for AM-04/AM-06.

Do not connect this prototype to `SKILL.md`, the active host loader, release manifests or public runtime before AM-03/AM-06/AM-07 gates are accepted.
