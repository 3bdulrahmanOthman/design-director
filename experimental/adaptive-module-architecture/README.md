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


## AM-04 context tools (experimental)

The AM-04 utilities remain under this experimental directory and are not connected to the installed Skill or host loader.

From the repository root (Node.js 22+, matching the repository engine):

~~~bash
node experimental/adaptive-module-architecture/scripts/context-tools.mjs validate
node experimental/adaptive-module-architecture/scripts/context-tools.mjs query --catalog modules --id creative.visual-world
node experimental/adaptive-module-architecture/scripts/context-tools.mjs registry --registry registries/capabilities.json --id visual_workbench
node experimental/adaptive-module-architecture/scripts/context-tools.mjs summarize --trace-path .tmp/adaptive-load-trace.jsonl\nnode experimental/adaptive-module-architecture/scripts/context-tools.mjs evaluate --plan .tmp/nova-load-plan.json --trace-path .tmp/adaptive-load-trace.jsonl --run-id NOVA-001
node --test experimental/adaptive-module-architecture/tests/context-tools.test.mjs
node --test experimental/adaptive-module-architecture/tests/compilers.test.mjs
~~~

The query command reads the proposal Module Index; registry reads only an explicitly indexed canonical registry and requires an ID or search term. Both return bounded matching records, not the full catalogue by default.

Trace events are JSONL and must not contain prompt/file contents, secrets or private project data. DISCOVERED and PLANNED do not prove a read. READ is rejected unless a host-evidence reference is supplied. ACTUAL_HOST_TOKENS requires a token count; tokenizer and character estimates remain separately labelled. Duplicate unchanged reads are detected only when the same run, module ID and source hash are present.

Budget limits are supplied by the caller per phase; the tool does not invent universal token ceilings. A hard overflow returns actions that preserve required constraints and never silently removes them. Character estimates cannot be used as token measurements.

The utilities are measurement/query helpers, not a host integration. If a host exposes no per-file read telemetry, record that limitation rather than fabricating READ events. Existing canonical schema validators remain authoritative; this tool checks Module Index, dependency, path and contract-reference integrity without creating a parallel schema engine.


## Focused generation and handoff compilation

The experimental compilers preserve canonical ownership:

~~~bash
node experimental/adaptive-module-architecture/scripts/compilers.mjs generation --input experimental/adaptive-module-architecture/fixtures/generation-compiler-input.json --out .tmp/generation-request.json
node experimental/adaptive-module-architecture/scripts/compilers.mjs handoff --input path/to/approved-design-package.json --out .tmp/handoff-record.json
node --test experimental/adaptive-module-architecture/tests/compilers.test.mjs
~~~

Generation requires schema-valid Design Program, active Creative Brief, selected Visual Concept, CDIR and READY Medium Strategy inputs. It emits only a provider-neutral DRAFT Generation Request. The caller supplies artifact class, semantic operation, quality gate, fallback, reference/asset IDs and content anchors. It does not select providers or execute generation.

Handoff accepts an existing HANDOFF_READY Design Package and extracts its implementation record. It does not create a Design Package or synthesize QA, coverage, claims, artifact evidence or package integrity. Run the canonical CP19 package-integrity and runtime-artifact validation gates before treating a package as trusted for downstream handoff. The compiler's structural checks do not independently recompute those gates.

Both compilers remain experimental and outside the installed Skill/release payload.


### Verification commands

The release/source test runner remains unchanged because `experimental/` is excluded from the release payload. Run both suites separately:

~~~bash
npm test
node experimental/adaptive-module-architecture/tests/run.mjs
node experimental/adaptive-module-architecture/scripts/resolve-modules.mjs --audit
~~~

Compiler CLI input/output and trace file paths must remain repository-relative and inside the checkout. The experimental suites do not establish host telemetry.


### Experimental architecture test runner

The AM-04 suites intentionally remain outside the release test runner because the entire \`experimental/\` tree is excluded from the release payload. Run them explicitly from a full source checkout:

~~~bash
node experimental/adaptive-module-architecture/tests/run.mjs
~~~

This executes the context-tools, generation/handoff compiler, and resolver/source-audit suites. Run the normal \`npm test\` separately for the release/source test suite.
