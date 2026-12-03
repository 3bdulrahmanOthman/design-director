# CP29 — Package System Binding

Status: PASS

## Specification

Record: the `designSystem` object of `schemas/design-package.schema.json`. Guidance: `qa/final-design-package.md` and `handoff/implementation.md`. Gate: `scripts/validate-cp29-package-system-binding.mjs`.

Required semantic invariants:
1. The three binding fields are optional. A package without them is unchanged.
2. A proof or governance reference requires `systemVersion`. A bound `NOT_APPLICABLE` system is rejected.
3. The proof reference resolves, and the proof version equals `systemVersion`. The governance reference resolves, its current version equals `systemVersion`, it is not retired, and its proof reference agrees.
4. An `APPROVED` system with a version names a `PROVEN` proof.
5. A final package (`APPROVED` or `HANDOFF_READY`) with a version names governance that is not draft or deprecated and is `GOVERNED`.
6. The CP19 systemization policy and package-integrity gate are unchanged.
7. The validator checks declared records only.
