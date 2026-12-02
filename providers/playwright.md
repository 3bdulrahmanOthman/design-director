# Playwright Provider Card

Role: downstream rendered-application verification plus visual artifact capture.

Capability: `visual_qa`, `ux_qa`, `visual_inspection`.

Supported semantic operations:

- capture
- retrieve
- compare
- inspect
- interact
- verify
- report

Use primarily after an implementation exists. Do not use Playwright as the default creative exploration engine when a dedicated visual workbench or appropriate artifact generator is available.

Failure modes: browser/runtime unavailable, test failure, capture failure, unsupported interaction.

Recovery: one transient retry, diagnose project/browser state, then host-browser reduced rigor.


Fallback: host-browser at reduced QA rigor.
