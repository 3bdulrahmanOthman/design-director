# CP17 — Domain + Research Routing

Baseline result: PASS for the earlier contract revision.

Current candidate result: NOT_RUN. The validator and Research Plan schema were hardened after that baseline; no PASS is claimed for the current head until the CP17 validator and full test suite are executed.

New checks pending execution:
- identity-sensitive active plans must research or evidence-resolve both BRAND and IMAGERY
- PRODUCT_GUIDE_SITE composition must be researched or evidence-resolved when hierarchy is material
- USER_EVIDENCE answers require evidenceRefs
- RESEARCH questions require valid class-specific source roles
- every question class maps to at least one source role that exists in the actual source registry; missing/unmapped routes fail closed
- FAST/STANDARD/DEEP active research plans enforce configured maximum ceilings only, with no mandatory minimum quota
- invalid and malformed fixtures are passed through the same validator and must be rejected
