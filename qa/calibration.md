# Judge Calibration

Calibration is a bounded semantic check before a strong evaluation claim. It is not a numerical model score.

The calibration set must distinguish common false positives:

- beautiful but wrong for the product;
- faithful but merely derivative;
- technically correct but visually weak;
- semantically fitting but generic.

The judge records the expected distinction, the primary dimension, severity, and the evidence needed to defend the judgment. Calibration cases are stored under `evals/fixtures/calibration/cp18/`.

A calibration pass does not override the actual artifact review. It only demonstrates that the judging role is using the intended decision boundaries.

Canonical trap identifiers:

```text
BEAUTIFUL_BUT_WRONG
FAITHFUL_BUT_DERIVATIVE
TECHNICALLY_CORRECT_BUT_VISUALLY_WEAK
SEMANTICALLY_FIT_BUT_GENERIC
UX_POLISH_HIDES_NAV_FAILURE
```
