# Objective Visual Metrics

Visual Metrics are optional, evidence-bound measurements that supplement — never replace — design judgment and rendered inspection. Use schemas/visual-metrics.schema.json and templates/visual-metrics.json.

Use metrics when an AUDIT or REDESIGN has a concrete measurable question, a before/after comparison needs a baseline, or the user explicitly asks for measurable evidence. Do not run them merely because a script exists; unavailable measurement tools do not block unrelated creative work.

Measurement families include source consistency (colors, font sizes, radius/shadow families, token usage), accessibility (contrast, focus, target dimensions, labels), responsive rendering (overflow, clipping, reflow), image characteristics (palette, sharpness, noise, focal/whitespace), and motion (duration/easing and reduced-motion behavior).

Every record binds to an exact artifact reference and SHA-256, scope, measurement tool/version, procedure, environment, timestamp, and evidence refs. Every OBSERVED value requires resolving evidence; every NOT_MEASURABLE value states its limitation. Record raw values and units only: no aggregate score or universal threshold. Source metrics do not prove rendered behavior, and metrics never substitute for visual/UX/production review, Craft Floor, Whole-Page Review, or Audit Coverage. Compare baseline and candidate only with like-for-like scope and method.

## Evidence integrity levels

Validation has two deliberately separate levels:

- **Structural validation** (`npm run visual:metrics`) checks the record shape, required measurement fields, status rules, source-reference syntax, duplicate IDs, and forbidden aggregate scores. A 64-character SHA-256 string is only a well-formed claim at this level; it is not proof that a file exists or that its bytes match.
- **Actual source-evidence verification** (`node scripts/validate-visual-metrics.mjs RECORD.json --verify-source SOURCE_ROOT`) resolves every `source-audit:PATH#sha256=...` reference beneath the supplied source root, checks each referenced file's SHA-256, and recomputes the deterministic source-tree digest. The declared `artifactRef` must resolve to the exact `SOURCE_ROOT` from the same project working directory used for measurement; this prevents verifying a different tree that happens to contain similarly named files. This verifies local source evidence and detects missing, changed, or path-escaping references.

Actual source verification is intentionally scoped to `SOURCE` records. A source reference must point to a file that the scanner actually included (supported extension, non-skipped path, valid UTF-8, and no NUL bytes); a valid hash for an unrelated file inside the directory is not sufficient. Rendered, responsive, image, and motion evidence require their corresponding artifact-specific verifier or host observation; a local source hash cannot prove rendered behavior, visual correctness, authorship, reviewer independence, or signed provenance. Structural success must never be reported as evidence verification success.

The source scanner counts and hashes only supported UTF-8 text files. Files containing NUL bytes or invalid UTF-8 are excluded before file count, byte count, evidence references, and aggregate digest are computed; the exclusion is disclosed in the record limitations. The aggregate digest is deterministic over sorted relative paths and raw file bytes, but is not a signature.

The template contains a deliberately non-verifying placeholder SHA-256 value. Replace it with scanner-generated evidence references before treating the record as an observed measurement.
