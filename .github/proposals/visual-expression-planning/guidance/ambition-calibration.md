# Visual ambition calibration (draft)

Extends: `creative/visual-concepts.md`. Records: `plan.ambition`, `plan.activation`.

## Purpose
Decide how much visual expression a task warrants, and whether a plan is needed at all. The result is a class and a reason, never a score.

## Inputs
Output class, product context, brand sensitivity, public visibility, novelty, supplied references, user identity anchors, task intent, production constraints.

## Classes
| Class | Typical tasks | Bar |
|---|---|---|
| EXPRESSIVE | public site, launch, campaign, editorial, brand experience, product showcase | distinctive composition, product-specific visual anchors, custom assets where justified, cohesive materiality |
| FUNCTIONAL | operational dashboard, admin tool, data-heavy or high-consequence workflow | task clarity, hierarchy, accurate data, accessibility, performance; craft stays high, atmosphere stays low |
| MIXED | product with a public surface and an operational surface | assign a class per surface in the rationale; do not average them |

## Activation
| Situation | `activation.status` |
|---|---|
| One simple section, no material visual decision | SKIPPED with a reason |
| Task has no visual surface | NOT_APPLICABLE with a reason |
| Non-trivial visual work where section translation can change the outcome | PLANNED |

A SKIPPED plan carries no sections, ledger entries or board (validator: `activation:skipped-with-*`).

## Rules
1. Infer ambition. Ask only when the trade-off is material and cannot be inferred.
2. Premium is not dark mode, glass, glow, gradients, 3D or heavy motion.
3. Ambition never overrides identity anchors, accessibility, platform limits, performance or feasibility.
4. FUNCTIONAL is not low craft. It limits decoration, not care.
5. The rationale must name the signal that decided the class. "Public launch page; first impression drives sign-ups" passes. "High quality" does not.

## Example
EXPRESSIVE, because Fieldnote's launch page is public and the first impression decides trial sign-ups. The same product's dispatcher console is FUNCTIONAL, so MIXED with two surfaces if both are in scope.
