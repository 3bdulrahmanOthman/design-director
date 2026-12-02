# agent-browser Provider Card

Role: browser reconnaissance/execution.

Capability: `browser_recon`.

Recovery: one transient navigation retry, then `host-browser` when available; otherwise mark unsupported visual claims unverified.

Use for:

- opening live references
- inspecting visible/accessible content
- interaction that reveals content
- compact/interactive/delta snapshots
- selected screenshots

Prefer the lightest useful mode. Current versions support compact snapshots, interactive-only snapshots, depth/selector scoping, `--delta`, persistent refs where valid, and `screenshot --if-changed` to avoid repeated captures.

Do not use its AI sub-agent/chat loop by default. It adds another reasoning loop and should require explicit justification.

After navigation, refresh snapshots because refs can become invalid across page/document changes.

## Failure / fallback

Fallback: use `host-browser` when the dedicated provider is unavailable.


- Not installed → check host policy; project-local install only when pre-approved, otherwise `host-browser`.
- Transient navigation failure → one retry, then `host-browser` fallback.
- If no browser exists at all, mark visual claims unverified instead of fabricating evidence.
