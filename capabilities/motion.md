# Motion Capability

Motion level:

- MICRO — feedback/orientation
- PRODUCT — state/flow transitions
- BRAND — expressive storytelling

Every intentional motion needs the canonical motion contract fields (canonical source: `schemas/motion.schema.json`):

```text
purpose
trigger
initial
transition
settle
duration
easing
stagger
interruptibility
reducedMotion
```

Do not rename these fields locally; the architecture motion contract and creative guidance reference the same canonical terms.

Use 60fps for focused UI interaction references when available; Motionographer or browser inspection for broader motion/art direction. Recover or substitute when the preferred provider is unavailable.
