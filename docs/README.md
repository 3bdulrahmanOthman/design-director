# Documentation Guide

The repository contains both user-facing documentation and deeper maintainer records. This index separates the current operating references from historical planning and validation material.

## Start here

| Document | Purpose |
| --- | --- |
| [Repository README](../README.md) | Public overview, capabilities, installation, project status, and licenses |
| [Installation](INSTALL.md) | Skills CLI, manual installation, and development setup |
| [Skill entrypoint](../SKILL.md) | The runtime instructions loaded by an agent |

## Technical reference

| Document | Purpose |
| --- | --- |
| [Design Director Architecture](../DESIGN-DIRECTOR-ARCHITECTURE.md) | Canonical technical design: authority boundaries, lifecycle, capabilities, evidence, evaluation, and handoff |
| [Architecture Review Result](../ARCHITECTURE-REVIEW-RESULT.md) | Maintainer static-review summary for the current preparation candidate; not a release approval or live-provider certification |
| [Manifest](../MANIFEST.md) | Capability and package-scope summary |
| [Research Basis](research-basis.md) | External research sources and the design principles derived from them |
| [Implementation Checkpoints](checkpoints.md) | CP0–CP29 development and validation map |
| [Maintenance Plan](build-plan.md) | How contracts, validators, tests, and documentation are maintained |

## Release and validation records

The files under [`release/`](release/) describe the candidate version, package inventory, validation result, and release gates. The result file is the machine-readable status record; the notes explain its scope and limitations.

Evaluation contracts and fixtures live under [`../evals/`](../evals/). They are isolated from normal design execution and must not be treated as examples or visual references unless an evaluation explicitly selects them.

## Development and migration history

The following records preserve the reasoning and evidence behind earlier architecture work:

- [CP0 canonical authority](CP0-CANONICAL-AUTHORITY.md) and its [machine-readable companion](CP0-CANONICAL-AUTHORITY.json)
- [CP0 conflict report](CP0-CONFLICT-REPORT.md), [decisions](CP0-DECISIONS.md), and [result](CP0-RESULT.md)
- [v2 migration matrix](MIGRATION-MATRIX-v2.md)
- [Contract reconciliation](CONTRACT-RECONCILIATION.md)
- [Correction report](CORRECTION-REPORT.md)
- [Feature coverage audit](FEATURE-COVERAGE-AUDIT.md)
- [Final completeness audit](FINAL-COMPLETENESS-AUDIT.md)
- [Final static review](FINAL-STATIC-REVIEW.md)

Some audit records above describe the earlier v1.2.x baseline and the original v2 migration. They are preserved as historical engineering evidence, not as the current v2.1.0 release status. For current candidate validation, use the release records and the architecture review summary linked above.

## Repository governance

Contribution, security, licensing, asset provenance, and trademark policies live under [`.github/`](../.github/). They are repository governance documents, not runtime skill instructions.
