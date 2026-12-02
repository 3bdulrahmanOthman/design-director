# Installation

`design-director` is an **agent skill**, not an npm package. The recommended installation path is the Skills CLI; manual copying is the fallback for hosts that do not support the CLI.

## Install with Skills CLI

```bash
npx skills add 3bdulrahmanOthman/design-director --skill design-director
```

To install globally:

```bash
npx skills add 3bdulrahmanOthman/design-director --skill design-director -g
```

The CLI normally detects installed agents. Use `--agent <agent>` when the skill should be installed into one specific agent.

## Manual installation

Copy the `design-director/` directory into the host's skills location expected by the agent runtime. The root entrypoint is `SKILL.md`.

The skill is intentionally provider-neutral. Install or connect optional research, browser, canvas, asset, font, motion, 3D, vector, and QA capabilities separately according to the host runtime and [`policies/autonomy.md`](../policies/autonomy.md).

## Development and validation

```bash
git clone https://github.com/3bdulrahmanOthman/design-director.git
cd design-director
npm ci
npm test
```

`npm ci` installs the tracked workspace (the package currently has no runtime dependencies); `npm test` runs the comprehensive package, schema, reconciliation, checkpoint, benchmark, stress, and release-integrity validation suite.
