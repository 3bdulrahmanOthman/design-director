# Renderer Security and Portability Review

**Target:** `scripts/render-visual-artifact.mjs` and its render-attestation fixtures.  
**Status:** Partial remediation committed on `chore/open-source-readiness`. Static source review completed; runtime tests and cross-platform execution remain outstanding. This is not a security certification.

## Implemented in the readiness branch

- Browser discovery now checks explicit `EDGE_PATH` / `CHROME_PATH`, PATH-resolved Chromium/Edge/Chrome executables, and common Windows, macOS, and Linux install locations.
- Browser version detection uses the executable's `--version` output instead of PowerShell.
- File URLs are created with Node's `pathToFileURL`, preserving spaces, Unicode, and reserved path characters.
- Viewport validation rejects non-integers, non-positive dimensions, dimensions above 4096, and pixel areas above 8,388,608.
- Each render uses a fresh temporary browser profile, removed in a `finally` block.
- HTML/HTM rendering is disabled by default and requires explicit `DESIGN_DIRECTOR_ALLOW_HTML=1`. Script execution is disabled through Chromium's `--blink-settings=scriptEnabled=false` Blink setting; the earlier `--disable-javascript` argument was not a real Chromium switch and did not disable inline script.
- Capture runs over the Chromium DevTools protocol (`Page.captureScreenshot`) rather than the `--screenshot` command, because that command captures by evaluating injected page JavaScript, which the script-disabled setting blocks. The CDP transport uses Node.js 22+ built-in `fetch`/`WebSocket`.
- Each render writes to a unique temporary file in the output directory, validates the PNG signature and non-zero size there, and only then atomically renames it over the destination, so a stale pre-existing PNG is never accepted as this render's output.
- Chromium background networking is disabled and hostname resolution is denied through a browser flag as a defense-in-depth measure. This remains best-effort browser hardening, not an OS-level sandbox.
- Browser arguments remain passed as an argument array; Chromium's sandbox is not disabled.

## Remaining security limitations

### High — this is not an OS-level network or filesystem sandbox

The hostname-resolution flag is best-effort browser hardening, not a guaranteed egress firewall. It does not prove that every possible network path is blocked. A fresh browser profile also does not constrain filesystem access by itself. Do not render hostile HTML/SVG or other untrusted input on a privileged account. A production-grade boundary still requires OS/container isolation, a read-only constrained input workspace, a dedicated low-privilege account, and enforced network egress denial.

### Medium — explicit HTML opt-in remains a trust decision

HTML is rejected unless `DESIGN_DIRECTOR_ALLOW_HTML=1`. Script execution is disabled for the render invocation through Chromium's `--blink-settings=scriptEnabled=false`, but that browser-level setting is not a substitute for OS isolation or a complete review of browser features and external resource behavior. Enable HTML only for trusted project-owned inputs.

### Resolved — relative paths in render attestations

The renderer records source and output paths relative to the attestation file, and `schemas/render-attestation.schema.json` plus `schemas/validation-record.schema.json` reject absolute and drive-relative references. The guard is covered by `tests/runtime-schema-validator.test.mjs` (`C:\\...`, `C:foo`, `C:`, leading `/`). No machine-specific fixture paths remain; earlier `F:\\design-director-v2.0.0\\` fixtures were migrated with their validator expectations.

## Runtime validation still required

- Run the complete `npm test` suite and package validation against this exact branch commit.
- Add and run targeted tests for viewport rejection, path URL encoding (spaces/Unicode/`#`/`?`), missing browser, browser timeout, temporary-profile cleanup, HTML default rejection, and attestation compatibility.
- Re-run `node tests/renderer-security.test.mjs` on each supported OS and browser. Verified on this host with Edge 158.0.4370.45 and Chrome 158.0.8127.89 (scripted SVG renders byte-identically to an inert SVG); Chromium, macOS, and Linux remain unexecuted and must be verified before claiming cross-platform coverage.
- Execute on Windows, macOS, and Linux with supported Chromium/Edge versions.
- Verify actual network denial and filesystem isolation at the OS/container layer before claiming hostile-input safety.

## Release gate

The changes reduce unsafe defaults and improve portability, but the renderer is **not certified secure** and cross-platform portability is **not yet runtime-verified**. Keep the repository private until all asset/legal/history gates are also resolved. CI remains deferred per project-owner instruction.
