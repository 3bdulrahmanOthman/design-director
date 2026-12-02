# Asset Provenance Register

This register records the visual/media files intentionally retained in the current project tree and their distribution terms. The project maintainer releases the first-party project assets listed here under CC BY 4.0, to the extent they control the rights required for that grant.

Status meanings:

- **MAINTAINER-RELEASED / CC BY 4.0** — the project maintainer has designated the first-party asset for redistribution under the project asset license.
- **AI-ASSISTED / MAINTAINER-DIRECTED** — the asset was generated or assembled through an AI-assisted workflow under project direction; this describes provenance, not a guarantee of exclusivity or third-party clearance.
- **HISTORICAL / RETAINED** — an older project asset intentionally retained for lineage or comparison; its license is still stated in this register.
- **TEST FIXTURE / CC BY 4.0** — a project evaluation asset, not normal design knowledge; reuse is governed by the stated asset license.

| Path | Use | Provenance and distribution | Notes |
|---|---|---|---|
| `docs/assets/AI Design Director Studio.png` | README hero image | ChatGPT image generation, prompt and art direction by the project maintainer; released under CC BY 4.0 to the extent the maintainer controls the relevant rights | The maintainer reports gathering visual ideas on Pinterest before writing the prompt. No direct copying is asserted. The generation date was not retained in the repository and is not inferred here. Pinterest references are not included or licensed by this project. On 2026-12-02 the maintainer decided to keep this image in the public release. |
| `docs/assets/AI Design Director Architecture.png` | README process / architecture image | Locally produced through an AI-assisted workflow and a Python SVG script, according to the maintainer; released under CC BY 4.0 to the extent the maintainer controls the relevant rights | The original generation script is not present in the current repository, so this exported PNG is not reproducible from Git alone. The missing script is a reproducibility limitation, not by itself a reason to remove the image. |
| `docs/assets/architecture-dark.svg` | README architecture diagram | Project SVG source; released under CC BY 4.0 | The inspected source uses inline SVG geometry and text with system-font fallback stacks. No external image URL, embedded raster image, bundled font, or icon-package reference was observed. |
| `docs/assets/architecture-light.svg` | README architecture diagram | Project SVG source; released under CC BY 4.0 | The inspected source uses inline SVG geometry and text with system-font fallback stacks. No external image URL, embedded raster image, bundled font, or icon-package reference was observed. |
| `docs/assets/hero-dark.svg` | Historical visual asset | Historical project SVG; retained and released under CC BY 4.0 | Inline vector geometry and text; no external image references or bundled font were observed in the inspected source. |
| `docs/assets/hero-light.svg` | Historical visual asset | Historical project SVG; retained and released under CC BY 4.0 | Inline vector geometry and text; no external image references or bundled font were observed in the inspected source. |
| `evals/fixtures/concept-binding/board-b.svg` and `board-b.png` | Visual evaluation fixture | Project evaluation fixture; released under CC BY 4.0 | The PNG is paired with the included SVG fixture. It remains evaluation-only and is not a style reference during normal skill execution. |
| `evals/fixtures/concept-binding/board-c.svg` and `board-c.png` | Visual evaluation fixture | Project evaluation fixture; released under CC BY 4.0 | The PNG is paired with the included SVG fixture. It remains evaluation-only and is not a style reference during normal skill execution. |
| `evals/fixtures/rendered-evidence/board.svg`, `board.svg.png`, `cand-b.svg`, and `cand-b.png` | Render-evidence test fixtures | Project evaluation fixtures; released under CC BY 4.0 | Test data only; not design knowledge and not evidence of live provider execution. |
| `evals/fixtures/runtime-artifacts/valid/board.svg` and `board.svg.png` | Runtime-artifact test fixture | Project evaluation fixture; released under CC BY 4.0 | Test data only; not design knowledge and not evidence of live provider execution. |
| `evals/fixtures/site-review/live/desktop.png`, `mobile.png`, and `journey-desktop.png` | CP20 live-browser evaluation screenshots | Original screenshots captured from the project's local Site Review fixture; designated CC BY 4.0 to the extent the maintainer controls the relevant rights | The accompanying fixture README records that the page and captures were authored for this evaluation, with no third-party page, image, font, or script. The PNGs are test evidence only, not portfolio work or product screenshots. They remain evaluation-only. |

## Inventory findings

- No standalone font files were found in the current repository tree.
- No standalone logo file was found in the current repository tree. Project name and marks remain outside the asset license; see [TRADEMARKS.md](TRADEMARKS.md).
- No bundled icon-font or icon-package dependency was found in `package.json` or `package-lock.json`.
- The README hero image was generated using ChatGPT under the project maintainer's prompt and art direction. The maintainer reports using Pinterest for visual idea-gathering and does not report direct copying. The exact generation date was not retained. AI generation and this provenance record are not a guarantee that an output is unique or free of third-party rights.
- The README architecture/process PNG was produced locally through an AI-assisted workflow and a Python SVG script, according to the maintainer. The source script is not tracked; the exported asset remains in the release with its stated CC BY 4.0 terms.
- The two architecture SVG variants and historical hero SVG variants use inline vector source. Their inspected source did not show external image references or embedded raster assets.
- Evaluation PNG/SVG assets remain isolated under `evals/fixtures/`; the evaluation isolation rule prohibits loading them as design inspiration during ordinary tasks.

## Distribution rule

Use the CC BY 4.0 grant only for the first-party files enumerated above. Do not copy Pinterest references, third-party source imagery, trademarks, or other unlisted material into a release without separate permission and provenance. If a contributor later identifies third-party content inside a listed asset, update this register and replace or separately clear that content before distributing the affected file.
