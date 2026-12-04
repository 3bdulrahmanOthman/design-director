# Iconography, illustration and diagram taxonomy (draft)

Extends: `creative/illustration.md` (currently 12 lines). Records: `sections[].iconography[]`. Asset source, provenance, license and availability stay with `asset-plan`; an entry here points to an asset by `assetRef`.

## Kinds
Do not mix these. The `kind` value selects which rules apply.

| `kind` | Use | Specify |
|---|---|---|
| INTERFACE_ICON | controls, navigation, status, actions | one family, stroke or fill, weight, size scale, optical alignment, labels, active and disabled states |
| PICTOGRAM | larger symbol for a concept or capability | construction grammar, relation to the icon family, when custom is needed |
| SPOT_ILLUSTRATION | spot, editorial, abstract, geometric or isometric image | shape grammar, line and fill behavior, palette, perspective, scale, animation suitability |
| TECHNICAL_ILLUSTRATION | explains how a thing works or is built | what it explains, annotation style, fidelity to the real object |
| DIAGRAM | real relations, process, data or hierarchy | what it encodes, nodes, connectors, arrow meaning, legend, reading direction, density, responsive change, text alternative |
| PHOTOGRAPHY | real imagery | crop, focal behavior, aspect ratios, responsive crops |
| PRODUCT_UI_FRAGMENT | real screenshot or faithful simplified UI | truthfulness, source of the content |
| THREE_D_OR_PROCEDURAL | 3D or generated imagery | rendering constraint, fallback, performance |

## Role
`role` is SEMANTIC or DECORATIVE.
- SEMANTIC items carry meaning and need an accessible name (deterministic: `iconography:semantic-without-name`).
- DECORATIVE items carry none and are hidden from assistive technology.
- A DIAGRAM is never DECORATIVE and always states what it `encodes` (deterministic: `iconography:decorative-diagram`, `iconography:diagram-encodes-nothing`).

## Consistency
1. Interface icons within a section share one family (deterministic: `iconography:inconsistent-interface-family`). Across the page, mixing families needs a stated reason.
2. Stroke weight, corner treatment, size scale and optical center are consistent within a family. Check them on the render.
3. One glyph keeps one meaning. The same shape for two different actions is a defect.
4. Pictograms and spot illustrations relate to the interface family. They may be more expressive, not unrelated.
5. Prefer an available library where it fits. Custom work is justified by a concept the library cannot express.

## Localization and RTL
State `rtlBehavior`. Mirror a glyph only when it implies direction (arrows, progress, back and forward). Do not mirror logos, clocks, media controls or glyphs of physical objects. Text inside a diagram follows the reading direction. Check on a real RTL render (scenario VE-11).

## Truthfulness
A product UI fragment uses real or faithfully simplified UI. Do not invent product capabilities, metrics or customers (scenario VE-N10). A chart is used only when it encodes real or clearly marked illustrative data.

## Example
Fieldnote integrations section: kind DIAGRAM, role SEMANTIC, name "Integration map", encodes "Data flow between the scheduler, accounting and messaging tools". Rejected: a ring of connected dots behind the hero, which encodes nothing and is only decoration.
Mixed-family failure: two outline-24 icons next to a filled rounded set in the same row (scenario VE-N07).
