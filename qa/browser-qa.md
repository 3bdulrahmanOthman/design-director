# Browser QA

Use the lowest-cost evidence level that answers the question.

```text
L0 no browser
L1 structure/state snapshot or evaluate
L2 geometry/layout checks
L3 targeted/viewport screenshot
L4 comparative multi-state/viewport evidence
```

Question routing:
- structure/state → snapshot/evaluate
- geometry/overflow → evaluate
- typography/composition/imagery → screenshot
- motion → initial/active/final captures
- final visual sign-off → representative desktop + mobile evidence

Screenshot economy:
- do not capture after every edit
- batch related visual changes
- reuse unchanged evidence
- prefer targeted screenshots when one region matters
- probe extra widths with geometry first
- use change-aware/delta capture when supported

If browser inspection is unavailable, mark visual claims unverified rather than claiming approval. Keep reconnaissance evidence separate from deterministic implementation QA.
