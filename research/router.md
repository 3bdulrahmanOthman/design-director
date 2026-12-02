# Research Router

Apply the canonical precedence in `research/reference-intake.md` before external discovery. Research is optional: available user/project references come first; an idea-only brief triggers inference and a material-uncertainty check; explicit research requests search directly; and a user who declines research receives an original direction. The one-question intake is reserved for non-trivial work whose unresolved direction would materially change the result.

Research starts from a material design question and the decision it must change.

## Decision loop

```text
material uncertainty?
  no → do not research
  yes → formulate question
          ↓
      classify question
          ↓
     choose source roles
          ↓
     route best-fit sources
          ↓
     focused inspection
          ↓
      visual evidence
          ↓
      visual knowledge
          ↓
        decision
          ↓
     confidence/conflict check
          ↓
 continue only when expected decision value remains material
```

## Question classes

```text
PRODUCT_UX
COMPOSITION
TYPOGRAPHY
IMAGERY
NAVIGATION
CONVERSION
MOTION
3D_SPATIAL
INTERACTION
MOBILE
BRAND
SOCIAL
CREATIVE_CODING
FRESH_TREND
```

The class determines the source role before source selection. When evidence conflicts materially, retain the conflict and resolve it explicitly rather than averaging it into vague guidance.

## Source routing

Prefer curated sources by role:

- product UX/flows → Mobbin / Refero / Page Flows / SaaSUI
- navigation → Navbar.gallery
- sections/layout → Jiro
- conversion → CTA.gallery
- motion → 60fps.design / Motionographer
- typography → Typewolf / Fonts In Use
- high-end web/art direction → Godly / SiteInspire / Land-book / Recent.design / Awwwards
- mobile/experimental → Loadmo.re
- SaaS/product marketing → SaaSFrame
- creative coding/experimental interaction → Codrops
- social/brand visual language → Posts.design

The registry is advisory, not a browsing checklist.

## User-provided evidence priority

When the user supplies a reference, screenshot, product UI, brand asset, or existing design decision:

```text
inspect user evidence first
→ identify what question it can answer
→ use external research only for remaining uncertainty
```

Do not replace a relevant user reference with a more fashionable external example.

## Reference intake before external discovery

Follow `research/reference-intake.md` as the canonical decision contract; the rules below are its operational summary.

Before open-web research, inspect the evidence already available in the current conversation and project: uploaded images/files, screenshots, URLs, existing product pages, brand assets, design-system files, and explicit user decisions. Do not ask the user to re-send or re-describe material that is already accessible. Treat an image or URL supplied as a visual reference as evidence to analyze, not automatically as an asset licensed for reuse. Only claim visual inspection when the host actually exposes an inspectable image, page, or artifact. If a supplied reference cannot be accessed or rendered, state the limitation and ask for an accessible upload, screenshot, or URL; metadata, a filename, or a page title is not visual inspection. A reference supplied for inspiration is not automatically an asset cleared for reuse.

Use this decision policy:

1. **References already supplied:** inspect them first, identify the question each can answer, and research only the remaining material uncertainty. Never ask whether the user has references when they have already supplied relevant ones.
2. **Idea or brief only:** infer product/audience/context first. Search only if a material design uncertainty remains and external evidence could change a decision; otherwise proceed with an original direction. Offer research rather than making it mandatory.
3. **User explicitly requests research / inspiration search:** search directly; do not insert an unnecessary permission question. Stay within the stated scope and research budget.
4. **Direct, trivial, or sufficiently specified work:** proceed without asking and without research when references would not materially change the result.
5. **Non-trivial creative work with no usable references and a materially unresolved visual direction:** ask one concise question before external discovery: “Do you have any images, websites, or screenshots you want me to use as references, or would you like me to find some? I can also develop an original direction from your brief.” Then follow the answer.
6. **Partial references:** use what is supplied and ask only if a missing reference would materially change a decision. Do not hold the task hostage to a complete moodboard.

If the user chooses their own references, wait for or inspect the supplied material before searching for substitutes. If they choose agent-led research, search for a small, role-diverse set that answers the active questions. If they choose an original direction, proceed from product truth and design principles without pretending external research occurred. The user may change this choice later; update the research plan rather than restarting unrelated phases.

Never turn this into a mandatory intake questionnaire. One question is enough; “no references / use your judgment” is a valid answer.

## Research output

Every material visual research run should produce references to:

```text
question
visual evidence
visual genome
reference board when synthesis needs one
resulting decision impact
```

Do not persist raw search transcripts as design knowledge.

## Open discovery

Open discovery is allowed when curated evidence is insufficient, the question is specialized, or the user asks for broad exploration. Discovery sources must still earn influence through inspection.


## CP17 domain-aware routing

Domain activation is resolved before concrete source selection. Use `registries/domain-routing.json` for the domain decision and `registries/research-routing.json` for question-class → source-role routing. The registry is a policy source, not a browsing checklist.

For each active question, record materiality, decision impact, source roles, and bounded depth in the canonical Research Plan. Every routed source role must exist in `research/source-registry.json`; the CP17 validator checks this cross-registry contract. If the curated registry has no suitable source for a role, use the configured open-discovery fallback rather than inventing a source. Do not activate a domain or research class solely because a provider/source exists.

Identity-sensitive reference tasks require a materiality check for `BRAND` and `IMAGERY`; explanatory `PRODUCT_GUIDE_SITE` work requires `COMPOSITION` when hierarchy is unresolved.
