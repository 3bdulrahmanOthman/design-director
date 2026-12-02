# CP17 — Domain + Research Routing

Scope: domain selection, material research questions, source-role routing, bounded depth/budgets, and progressive disclosure.

Canonical rules:
- Maximum three active domains, six questions, and four material questions.
- NOT_NEEDED is valid only when evidence already resolves the decision and the plan carries an explanatory selectionRationale.
- In an active identity-sensitive plan, BRAND and IMAGERY must each be either materially researched or resolved by USER_EVIDENCE with non-empty evidenceRefs.
- PRODUCT_GUIDE_SITE COMPOSITION must be materially researched or evidence-resolved when hierarchy is material.
- Material RESEARCH questions require valid source roles for their question class. Every question class must map to at least one role, and every mapped role must exist in `research/source-registry.json`; when no curated source is suitable, the configured open-discovery fallback is used.
- Material USER_EVIDENCE questions require evidenceRefs and do not need external sourceRoles.
- Active FAST/STANDARD/DEEP research plans enforce configured maximum search/inspection ceilings only; no minimum quota is permitted, and early stop remains valid when evidence is sufficient.
- Malformed records and negative fixtures must fail through the same validator path.
