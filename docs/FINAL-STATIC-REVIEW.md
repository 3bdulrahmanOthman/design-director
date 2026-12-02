# Final Static Review — design-director 1.2.8

Independent static/forensic re-review of the 1.2.8 amendment on 2026-09-29. Green tests are treated as necessary, not sufficient. The review checks architecture ↔ schemas ↔ registries ↔ providers ↔ templates ↔ evaluations and verifies that audit guards are no weaker than the contracts they protect.

## Findings closed in 1.2.8

1. Architecture field-name drift was removed from §§8.1, 13.1, 16, 17, and 18.1; canonical schema names are now used in authoritative examples.
2. The §16 evidence example now includes every schema property, including required `decisionImpact`.
3. Image-generator permissions now distinguish provider/account permissions from project-artifact permissions.
4. The internal 60fps source registry id is `60fps-design`, distinct from the provider id `60fps`; the regression suite now fails on any source/provider id collision.
5. R07/R08 validate example field sets and JSON-schema constraints instead of checking only keyword/key presence.
6. R13 now guards the complete root operational structure and all file-listed canonical directories; required operational pack directories cannot silently disappear from the architecture tree.
7. R14 now requires explicit Role, Capability, failure, fallback, and recovery contracts on every provider card.
8. The runtime domain floor is enforced at 10, matching architecture §44.6; the evaluation matrix is separately enforced at 11 domains.
9. CP11 now distinguishes contract verification from runtime evidence; four explicit stress scenarios cover conflicting evidence, stale cache, malformed content, and long sessions.

## Verification results

| Check | Result |
|---|---|
| `npm test` | PASS |
| `npm run validate` | PACKAGE_OK |
| `npm run context:audit` | PASS; 378 lines of SKILL body |
| `npm run checkpoints` | PASS; 13 checkpoints |
| `npm run architecture:audit` | PASS |
| `npm run behavior:audit` | PASS; 36 evals / 28 scenarios; runtime external |
| `npm run schema:audit` | PASS |
| `npm run reconcile:audit` | PASS; R02–R17 |
| `npm run benchmark` | PASS; provider_live=false |
| `npm run evaluation:isolation` | PASS |
| `npm run final:audit` | PASS; 13 capabilities / 20 sources / 10 runtime domains / 11 evaluation domains |
| Independent anti-regression audit | PASS |

## Acceptance interpretation

`PASS` means the repository contract or static invariant was verified. It does not mean a host runtime or external provider was executed.

## Runtime boundary

Live Stitch, Figma, SearXNG, 60fps, agent-browser, Playwright, authentication, quotas, model-level visual quality, and real agent behavior remain runtime-only acceptance work.
