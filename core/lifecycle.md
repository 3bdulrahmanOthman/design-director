# Adaptive Lifecycle

The director selects a subgraph, not a checklist. The v2 graph preserves the existing adaptive core while introducing a canonical creative reasoning layer.

```text
UNDERSTAND
  ↓
INFER OPERATION INTENT
  ↓
CLASSIFY TASK
  ↓
PREFLIGHT
  ↓
TASK CLASS?
  ├── TRIVIAL → DIRECT EDIT + TARGETED CHECK
  └── NON-TRIVIAL → DESIGN PROGRAM
                         ↓
               DECIDE WHAT IS ACTUALLY NEEDED
  ├── Research ───────────────┐
  ├── Browser recon ──────────┤
  ├── Typography ─────────────┤
  ├── Assets ─────────────────┤
  ├── Motion ─────────────────┤
  ├── 3D / spatial ───────────┤
  └── Visual workbench ───────┤
                               ↓
                       VISUAL KNOWLEDGE
                               ↓
                    REFERENCE INTELLIGENCE*
                               ↓
                         VISUAL WORLD*
                               ↓
                        VISUAL SYNTHESIS
                               ↓
                       DESIGN HYPOTHESIS
                               ↓
                        CREATIVE BRIEF
                               ↓
                    VISUAL CONCEPT(S)*
                               ↓
                  CREATIVE SEARCH + DIVERSITY*
                               ↓
                        MEDIUM STRATEGY*
                               ↓
                             CDIR*
                               ↓
                     GENERATION BRIEF
                               ↓
                    ROUTE EXACT OPERATION
                               ↓
                        GENERATE / EDIT
                               ↓
                 RETRIEVE + VERIFY ARTIFACT
                               ↓
                     INDEPENDENT CRITIQUE
                  ┌────────────┼────────────┐
                  ↓            ↓            ↓
               DESIGN         UX       PRODUCTION
                  \            |            /
                   \           |           /
                    +----------+----------+
                               ↓
                       ROOT-CAUSE DECISION
                         ↙             ↘
                    REFINE           REOPEN
                         \             /
                          +-----------+
                         ↘           ↙
                          CONVERGE
                               ↓
                        HUMAN GATE?
                         ↙      ↘
                       YES       NO
                        ↓         ↓
              HUMAN_REVIEW_REQUIRED   AUTO-ADVANCE
                        ↓         ↓
                  HUMAN_APPROVAL   SYSTEM_APPROVAL
                         \       /
                          \     /
                       SYSTEMIZE**
                           ↓
                    DESIGN PACKAGE
                           ↓
                 IMPLEMENTATION HANDOFF
```

Operation Intent selects the relevant subgraph but remains independent from task class, task mode, and output class. CRITIQUE and AUDIT are observation-only unless edits are separately authorized.

`*` Reference Intelligence, Visual World, Visual Concepts, Creative Search, Medium Strategy, and CDIR are conditional phases. Concept exploration is earned by novelty, ambiguity, identity risk, and quality target. Creative Search resolves direction before medium selection; Medium Strategy resolves the provider-neutral medium before CDIR. TRIVIAL tasks bypass the Design Program and use a direct edit plus targeted check.

At every material phase boundary, apply the CP8 efficiency policy: compact state, discard redundant raw output, check remaining budget, and stop/escalate only on demonstrated marginal value.

`**` Systemization is output-class dependent. A poster or logo does not need a product UI design system.

Implementation is outside the Director's authority.

Reopen an earlier node only when new evidence changes a decision, a capability state changes, a gate is reopened, or validation identifies an upstream root cause.


Generation is a stateful artifact protocol: route → execute → retrieve → inspect-required → critique. Provider-specific prompts are transient and never canonical.


Critique is a distinct stateful phase. Final package assembly is a separate integrity phase: coverage, truth/provenance, artifact validity, evaluation, and gate evidence are recomputed before `APPROVED` or `HANDOFF_READY`. The generator and judge are logically separated; a review decision must be based on observed artifact evidence. `REOPEN` returns to the earliest design node that explains the material findings. `REFINE` stays within the current direction.


Gate enforcement is stateful: `RECOMMENDED` never equals approval. A human-required gate cannot auto-advance to `APPROVED`; it must pause at `HUMAN_REVIEW_REQUIRED` until an explicit user or authorized host-policy approval is persisted. Any invalid state transition is a blocker, not a recoverable assumption.
