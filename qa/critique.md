# Critique

Critique is an independent, artifact-grounded judging phase. It is not a style opinion dump and it is not proof of quality by itself.

## Canonical flow

```text
Generation / current artifact
→ freeze inspected version
→ assemble judge context
→ independent design / UX / production judgment
→ localized findings
→ root-cause diagnosis
→ decision: PASS | REFINE | REOPEN | BLOCK
→ targeted refinement or pivot
→ re-inspect the new artifact
```

## Judge context

A judge receives only the minimum material needed to evaluate the artifact:

- task/design program
- relevant creative brief and approved direction
- relevant reference evidence
- artifact/version evidence
- applicable quality criteria

Generator rationale is not treated as visual proof and should be excluded from blind judgment whenever practical. When the same runtime/model is used for generation and judgment, role and context must still be separated explicitly.

## Design lens

Inspect:

- product fit
- composition
- hierarchy
- typography
- rhythm/density
- coherence
- craft
- distinctive character
- visual metaphor/signature
- imagery/assets
- surface/material language
- medium fit

## Experience lens

Inspect when the task has interaction/UX:

- task clarity
- information architecture
- navigation
- discoverability
- interaction logic
- state completeness
- responsive behavior
- content resilience
- accessibility
- motion usability

## Production lens

Inspect when the artifact must be realized:

- feasibility
- asset/editability requirements
- runtime complexity
- performance risk
- responsive feasibility
- maintainability implications

## Multi-scale inspection

Findings identify one primary scale:

```text
macro → whole composition / page / scene
meso  → sections / screens / major groups
micro → typography / components / details
```

A local fix must not be used to conceal a macro failure.

## Principle-aware findings

Every material finding records:

```yaml
principle:
severity: critical|major|minor|observation
scale: macro|meso|micro
evidence:
  artifactId:
  version:
  locator:
  observation:
rootCause:
recommendedFix:
verification:
```

The evidence must point to the inspected artifact/version, not merely to a rationale, prompt, or provider response.

## Root-cause hierarchy

```text
product
→ ux
→ thesis
→ concept
→ composition
→ hierarchy
→ system
→ component
→ asset
→ motion
→ 3d
→ implementation
```

When multiple material findings share an upstream cause, reopen that parent decision instead of applying unrelated local fixes.

## Critic rules

- Never accept a design claim without matching artifact evidence.
- No opaque quality score may be the primary quality decision.
- Separate generator intent from observed result.
- Prefer the earliest/root cause that explains the greatest number of findings.
- Use `REOPEN` when the concept/direction is the real problem.
- Use `BLOCK` only when the artifact cannot safely/credibly advance within the active scope.
- Use `REFINE` for bounded local or downstream changes.
- Use `PASS` only when no unresolved critical/major finding remains in scope.
