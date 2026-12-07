# AM-00 / AM-01 — Baseline and Initial Ownership/Module Inventory Results

## Source baseline

- Repository: `3bdulrahmanOthman/design-director`
- Reviewed `main`: `caf37bdad41124b2f39a873e49bb859c0dc25436`
- Work branch: `architecture/adaptive-module-loading`
- Older VEP proposal branch: `experiment/visual-expression-planning`
- VEP branch comparison: 17 commits ahead / 4 behind current main; merge base `a26c20e5ffb5d8dd04f10508314830c6bd14af2b`.
- No runtime, installed Skill, schema, registry, provider, release manifest or `main` changes are part of this result.

## AM-00 result

**PASS — static baseline inventory and authority review.**

Completed:
- current routing owners and dimensions inventoried;
- 10 existing domains and max-three invariant confirmed;
- 16 existing semantic capabilities and provider/fallback boundaries inventoried;
- output-class and operation registries confirmed;
- 131 current Markdown disclosure paths resolved, plus one dynamic provider-card pattern;
- existing state/context-packet/recovery contracts identified;
- existing QA/Handoff/Package/System Governance owners accounted for;
- historical v1.2.8 CP0 map identified as non-current authority;
- current release/experimental guard locations identified.

Not performed:
- host file-read tracing;
- actual per-file token attribution;
- live provider operations;
- full local `npm test` suite, because this audit was performed through GitHub source reads and branch edits, not a local repository checkout.

## AM-01 result

**INITIAL INDEX DRAFT — source references resolved; activation semantics remain provisional until AM-02/AM-04 behavioral validation.**

The initial Module Index and Contract Ownership Index:
- reference current canonical paths without copying their content;
- compose domain packs from existing modules rather than creating folders/Skills;
- bind capabilities to existing guidance/ports and preserve the canonical capability registry;
- keep provider cards deferred until exact provider/operation selection;
- distinguish Schema/Template/Validator resources from LLM-read modules;
- mark module dependencies as required only when the phase contract establishes the dependency; conditional relationships do not imply eager loading;
- preserve one owner per contract and record consumers as references.

## Decisions that remain open for the next phase

1. Validate exact module activation triggers against real task traces.
2. Decide which core routing files are loaded at entry vs only on a phase trigger, without losing the entrypoint's minimal routing ability.
3. Confirm whether each host exposes actual file-read logs and model token attribution.
4. Prove the domain compositions through simple, standard, complex, and exploratory host runs.
5. Refine producer/consumer lists using the validators and runtime transition evidence before enabling a Module Resolver.

## Gate

AM-00 static audit is complete. AM-01 initial inventory is ready for review. This is not runtime activation and does not close the larger initiative until resolver, progressive-loading, measurement, host evaluation and release gates are complete.
