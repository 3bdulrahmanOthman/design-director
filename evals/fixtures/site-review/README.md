# Site Review — local live fixture

This fixture exercises the CP20 Site Review contract with a real browser, without external network access or third-party content.

## Contents

- `site/index.html` — authored responsive fixture page (overview, CTA, work cards).
- `site/details.html` — destination page for the primary CTA journey.
- `live/desktop.png` — captured at 1440x900 in a live Playwright browser session.
- `live/mobile.png` — captured at 390x844 in the same session.
- `live/journey-desktop.png` — captured after activating the primary CTA (details page).
- `records/live-review.json` — `LIVE_BROWSER` record: desktop/mobile observations, verified journey, screenshot SHA-256, inspection-session reference, `PASS`.
- `records/screenshots-review.json` — `PROVIDED_SCREENSHOTS` record: same images, explicit limitations, interaction `NOT_TESTED`, `PARTIAL`.
- `records/static-source-review.json` — `STATIC_SOURCE` record: source inspection only, no rendering claim, `PARTIAL`.

## Reproduce

```bash
python -m http.server 8765 --bind 127.0.0.1 --directory evals/fixtures/site-review/site
```

Open `http://127.0.0.1:8765/index.html` in a browser, inspect at 1440x900 and 390x844, activate the primary CTA, and capture viewport screenshots into `live/`. Update the record timestamps and any changed screenshot digests, then run:

```bash
node scripts/validate-cp20-site-review.mjs
```

The validator checks schema conformance, semantic invariants, expected dispositions, evidence-file existence, path containment, and that every `screenshotSha256` matches the committed PNG bytes.

## Provenance and license

The fixture HTML pages, source code, JSON records, and validation material are original project material and remain under the repository's MIT License. The three PNG screenshots are separately listed in [the asset provenance register](../../../.github/ASSET-PROVENANCE.md) and designated under CC BY 4.0, to the extent the project maintainer controls the rights required for that grant.

The fixture pages and screenshots were authored/captured for this evaluation. No third-party page, image, font, or script is included. The page deliberately uses system fonts and inline CSS only. These screenshots are evaluation evidence, not portfolio examples or claims about customer work.
