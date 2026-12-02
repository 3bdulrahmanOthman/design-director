# Contributing to Design Director

Thank you for considering a contribution.

## Project boundaries

- Read `SKILL.md` and `DESIGN-DIRECTOR-ARCHITECTURE.md` before changing behavior.
- Preserve the capability-first, provider-neutral architecture.
- Update the owning schema, registry, guidance, and validator together when changing a contract.
- Add positive and negative evaluation coverage for material behavior changes.
- Never present static fixtures as live runtime evidence.
- Do not add credentials, private project data, generated session state, or assets without documented redistribution rights.

## License and contributions

Original project source and documentation are offered under the MIT License. Contributions are accepted under the same MIT License, to the extent the contributor has the right to grant it. Contributors retain copyright ownership; no additional relicensing rights are requested.

Identify third-party code, data, fonts, images, models, icons, and other materials included in or required by your contribution, together with their source and applicable license. The repository's MIT license does not grant rights in third-party material that you do not own or control.

## Validate locally

```bash
npm test
```

Include exact commands and results in the PR. If a host-specific or live-runtime check cannot be run, state that limitation explicitly. CI runs `npm test` on push and pull request; a green CI run is not a substitute for host-specific or live-runtime evidence.

## Pull request expectations

Describe the problem, behavioral/contract change, affected files, compatibility implications, tests, and provenance/licensing considerations. Keep PRs focused and preserve historical evaluation evidence unless a change is explicitly justified.

## Assets and third-party material

Every new image, font, icon, model, screenshot, code sample, or other third-party material must include source, creator, license, and redistribution permission in the asset-provenance register. Do not submit assets with unknown or incompatible terms.
