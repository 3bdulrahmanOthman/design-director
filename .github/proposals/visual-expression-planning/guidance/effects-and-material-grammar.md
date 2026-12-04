# Effects and material grammar (draft)

Extends: `creative/effects.md` (currently 5 lines). Records: `sections[].effects[]`.

## Principle
An effect is chosen for a reason that can be stated, applied to a named target, and removed without losing meaning. It is not a catalog to apply. Effects do not make up for weak composition or missing real content.

## Families and purposes
Enums match the prototype schema.

| `family` | Covers |
|---|---|
| SURFACE | matte or gloss, opacity, translucency, glass, blur, borders, texture |
| LIGHTING | ambient, rim, directional light, highlight, specular response |
| ATMOSPHERE | gradient fields, grain, vignette, background texture |
| DEPTH | elevation, shadow, overlap, perspective, spatial separation |
| FOCUS | glow, highlight, contrast separation, selected or active emphasis |
| FEEDBACK | hover, pressed, focus-visible, selected, loading, success, error |
| DIAGRAM_TREATMENT | grid, connectors, annotations, nodes, signal paths, focal highlight |

| `purpose` | The effect exists to |
|---|---|
| HIERARCHY | separate what matters from what supports it |
| DEPTH | show layering or elevation that carries meaning |
| MATERIALITY | give the brand a consistent physical character |
| ATMOSPHERE | set a mood the concept requires |
| FEEDBACK | confirm an interaction or state |
| STORYTELLING | support the page narrative at a specific moment |
| DIAGRAM_CLARITY | make a diagram's relations easier to read |

"Decorative" is not a purpose. A purpose outside this list is rejected by the schema (`decorative-effect-purpose` fixture).

## The selection record
Every material effect states: purpose, family, target, treatment, intensity, combination with neighbors, contrast impact, performance cost, static fallback, reduced-motion behavior. A missing field is a schema failure (`effect-without-fallback` fixture). Content of each field is judgment.

## Governance
1. One treatment per target by default. Stacking glass, glow, blur and shadow on one surface needs a stated hierarchy reason.
2. Do not apply the same glow, blur, shadow or glass treatment to every card. Uniform application removes hierarchy.
3. Text on an effect surface keeps its contrast. State the impact; verify it on the render.
4. Cost must match value. Large blur, backdrop filters and many animated layers need a stated performance cost and a cheaper fallback.
5. The static fallback is a complete design, not a degraded one with missing information.
6. Reduced motion never hides content or removes state information. If the effect is the only carrier of a state, add a non-motion carrier.
7. FUNCTIONAL surfaces default to few effects. FEEDBACK and DEPTH for state and layering usually suffice.

## Examples
Selected: Fieldnote hero, family DEPTH, purpose DEPTH, target the schedule panel over the map. Treatment: one matte layer with a 1px inner border at low opacity. Fallback: flat fill with the same border.
Rejected: blurred translucent glass on every feature card. It adds the same effect everywhere, lowers text contrast on a busy map, and carries no hierarchy. Scenario VE-N08 covers this.

## What the validator can and cannot say
Deterministic: required fields present, enums valid, effect ids unique. Not deterministic: whether an effect helps hierarchy, whether contrast holds, whether cost is acceptable. Those need a render and a reviewer.
