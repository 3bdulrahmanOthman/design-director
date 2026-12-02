# Procedural Visual Generation Capability

Generate responsive, parameterized visual systems such as backgrounds, borders, shader fields, particles, noise, grids, traces, and other reusable effects when those systems materially improve the design.

## Canonical operations

- `generate-procedural-artifact`
- `retrieve-artifact`
- `inspect-output`
- `export`

No dedicated execution provider is currently required by the baseline package. When none is available, degrade to a provider-neutral procedural specification rather than inventing an executed artifact.

## Design rules

- visual purpose before technique
- responsive behavior is explicit
- performance budget is explicit
- reduced-motion/fallback behavior is explicit
- techniques do not define brand identity by themselves
