# Composition vocabulary and anti-generic rules (draft)

Extends: `creative/section-contract.md`. Records: `sections[].compositionPattern`, `page.rhythm`, `page.antiGenericMoves`.

## Status of the vocabulary
Guidance only, not registry-backed (RFC decision 4). `compositionPattern` is a short string. A project-specific construction is valid and does not need a vocabulary entry.

## Starting vocabulary
Building blocks to choose from, not templates to impose:
- product-led or full-bleed hero
- split, asymmetric, editorial or overlapping hero
- layered product showcase
- bento or feature mosaic
- editorial narrative or long-form sequence
- comparison or pricing composition
- data-rich dashboard or table composition
- architecture, network or relationship diagram
- ecosystem map
- interactive product preview
- image-led, 3D or spatial composition
- project-specific construction (state what it is)

## Choosing a pattern
Choose from, in order: the section's purpose, the real content it must hold, the decision or task of the visitor, the brand, the medium. Composition comes before componentization. Do not turn every section into a card grid and then style it.

| Pattern | Fits when | Wrong when |
|---|---|---|
| bento or mosaic | several related capabilities gain from parallel comparison and unequal emphasis | the items are a sequence, or one item matters more than the rest |
| comparison table | the visitor decides between options on shared criteria | the options differ in kind, not degree |
| architecture diagram | the product's value is a set of relationships | there is no real relationship to show |
| narrative sequence | the order is the message | the items are independent |
| layered product showcase | the real product view is the strongest proof | no truthful product view exists yet |

## Anti-generic rules
1. Bento is optional. It is never the default and never a synonym for modern.
2. Variation must be structural: different reading path, scale relationship, density or anchor. A new radius or color is not variation.
3. Judge rhythm across the whole page, not by counting distinct layouts.
4. A diagram encodes real relations, process or data. Decorative lines and nodes are not a diagram. A chart needs data it encodes.
5. A hero shows the product or the idea. An abstract gradient is not a dominant idea.
6. Each material section states one dominant idea in a sentence a reviewer can test against the render.
7. Record at least the defaults rejected: `page.antiGenericMoves`.

## Repetition
Repeating one `compositionPattern` in three or more material sections (the validator threshold) is allowed only when the content is genuinely parallel (a set of equal plans, a series of identical records). Then `page.rhythm.repeatedGrammar` is true and `justification` says why. A justification with no repetition is also a defect.

Deterministic: `rhythm:repeat-undeclared`, `rhythm:repeat-without-justification`, `rhythm:justification-without-repeat`. Whether the variation is meaningful and the rhythm good is judgment, checked on the rendered page.

## Example
Weak: hero, three-card features, three-card benefits, three-card testimonials, pricing cards. Four sections share one grammar with no stated reason.
Better: hero is the live schedule over a map (layered showcase), "how it works" is one continuous route line (narrative sequence), integrations is a diagram of the dispatcher and the tools around it, pricing is a table keyed on crew size.
