# Responsive and Content Stress

Test representative states with realistic content.

At minimum, when the output is responsive:

```text
wide desktop
standard desktop/tablet
small mobile
long content
empty state
loading state
error state
```

Evaluate structural composition first, then cosmetic issues.

For non-responsive outputs such as posters, logos, or fixed-format artifacts, mark the scope `NOT_APPLICABLE` rather than inventing responsive requirements.

## Large-screen delivery

For any multi-screen delivery, verify:

- the declared reference anchor (for example 1440×900), 1920×1080, 2560×1440, and 390×844; add a 4K/DPR-2 check when the host supports it.
- the shell is fluid with a declared `max-width` and centered; a fixed reference canvas is never stretched to fill the screen.
- sidebars and detail panels use clamps; the canvas absorbs width; node/card groups keep a maximum readable width.
- type and spacing use bounded fluid values (`clamp()`/`min()`), and body line length stays readable.
- no upscaled raster UI, no clipped content at 200% zoom, and no content that only works at one resolution.
- test a 200% zoom/short-height proxy (for example 1280×720 CSS for a 2560×1440 delivery, or 960×540 for 1920×1080): the shell must reflow or scroll, and fixed overlays (docks, bars) must not cover content.
