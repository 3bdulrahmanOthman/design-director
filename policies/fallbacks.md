# Fallback Policy

Fallbacks preserve the user's real objective, not the preferred vendor.

## Rule

```text
capability needed
→ preferred provider
→ equivalent provider/interface
→ reduced-capability option
→ human decision
→ stop if quality claim cannot be supported
```

A fallback must declare what was lost.

Example:

```text
Figma native editable output unavailable.
Stitch exploration is available.
Proceeding preserves visual exploration but not native Figma editability.
```

Never silently downgrade a required deliverable.


## Final-deliverable eligibility

Fallbacks are evaluated semantically, not by whether an alternate tool happened to produce pixels. Every material fallback records preserved intent, lost capabilities, quality impact, and final-deliverable eligibility.

`SPECIFICATION_ONLY` and `DEGRADED_RENDER` are `finalDeliverableEligible=false` by default. Exact alternate providers/interfaces may remain eligible when the selected medium and required fidelity are preserved. A degraded exploratory artifact must never be promoted to final status silently.
