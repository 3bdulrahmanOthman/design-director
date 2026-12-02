# Host Browser Provider Card

Role: reduced-rigor browser reconnaissance and rendered artifact inspection.

Capability: `browser_recon`, `visual_qa`, `ux_qa`, `visual_inspection` (fallback/reduced rigor).

Supported semantic operations:

- open
- inspect
- capture
- retrieve
- compare

Read-only. If no browser exists, visual claims requiring browser evidence are unverified.

Failure modes: tool absent, restricted page access, unstable interaction state.

Recovery: prefer a specialized browser when available; otherwise degrade and disclose rigor reduction.


Fallback: none beyond reduced-rigor host-browser use; if no browser exists, mark required visual evidence unverified.
