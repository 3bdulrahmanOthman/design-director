# Feature Coverage Audit — design-director 1.2.8

This audit compares the current implementation against the architecture, the prior v7 lessons, and the requirements established during the design-director planning cycle.

| Requirement | Implementation evidence | Status |
|---|---|---|
| Minimal input / intent inference | `core/intent.md + SKILL.md` | **PASS** |
| Adaptive complexity / minimum sufficient workflow | `core/adaptive-planning.md + core/director.md` | **PASS** |
| Capability-first routing | `capabilities/broker.md + registries/capabilities.json` | **PASS** |
| Progressive disclosure / context economy | `policies/context-economy.md + SKILL.md` | **PASS** |
| SearXNG recovery / install-vs-fallback | `providers/searxng.md + capabilities/recovery-matrix.json` | **PASS** |
| Stitch routing / artifact evidence | `providers/stitch.md + creative/visual-generation.md` | **PASS** |
| Figma native canvas / read-write distinction | `providers/figma.md + capabilities/canvas.md` | **PASS** |
| 60fps missing-MCP recovery | `providers/60fps.md + capabilities/recovery-matrix.json` | **PASS** |
| agent-browser vs research/QA boundary | `providers/agent-browser.md + capabilities/browser.md` | **PASS** |
| Curated sources + open discovery | `research/source-registry.json + research/router.md` | **PASS** |
| User-provided design sources | `research/source-registry.json + SKILL.md` | **PASS** |
| Typography fingerprint / finalists | `capabilities/typography.md` | **PASS** |
| Motion levels / implementation | `creative/motion.md + capabilities/motion-implementation.md` | **PASS** |
| Motion-graphics / creative coding / 3D | `creative/motion.md + creative/creative-coding.md + creative/3d.md` | **PASS** |
| Assets / web placeholders / provenance | `creative/assets.md + capabilities/assets.md + handoff/assets.md` | **PASS** |
| Art direction / signature / anti-generic | `creative/art-direction.md + qa/anti-patterns.md` | **PASS** |
| Visual genome / decomposition / tournament | `research/visual-genome.md + research/visual-decomposition.md + research/visual-tournament.md` | **PASS** |
| Design Theater rationale verification | `qa/rationale-guard.md` | **PASS** |
| Visual + UX critique | `qa/critique.md + qa/quality-rubric.md` | **PASS** |
| Responsive / accessibility / content stress | `qa/responsive.md + qa/accessibility.md` | **PASS** |
| Design-system compilation / drift | `creative/design-system.md + qa/design-system.md + qa/drift.md` | **PASS** |
| Decision memory | `core/decision-memory.md` | **PASS** |
| Human gates / autonomy | `core/gates.md + policies/autonomy.md` | **PASS** |
| Observability / quality-vs-cost | `policies/observability.md + policies/budgets.md` | **PASS** |
| Behavioral eval contract / generalization | `evals/evals.json + evals/scenarios.json + evals/generalization-matrix.json` | **CONTRACT COVERAGE PASS; RUNTIME PENDING** |
| CP0–CP12 | `evals/checkpoints + docs/checkpoints.md` | **PASS** |
| New clean-room project | `evals/fixtures/benchmarks/new-project/rosewood-museum` | **CONTRACT-LEVEL PASS; LIVE MODEL/PROVIDER RUN PENDING** |

## Remaining runtime-only validation

- Live Stitch/Figma/SearXNG/60fps/agent-browser connection, authentication, quotas, and actual tool invocation.
- Actual token counts and model-quality measurements in the target agent runtime.
- Blind human visual comparison across real generated artifacts.

Static and contract tests do not substitute for live agent/runtime measurements; the package now labels this boundary explicitly rather than treating fixture presence as behavioral execution.
