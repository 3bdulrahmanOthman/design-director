<div align="center">

<img src="docs/assets/AI%20Design%20Director%20Studio.png" alt="Design Director — a creative direction studio for agent-led design work" width="100%">

# Design Director

**Give your AI agent the judgment of a design director — not another UI template.**

A provider-neutral agent skill for turning product and creative intent into researched, art-directed, reviewed design deliverables.

[Installation](#installation) · [How it works](#how-it-works) · [Capabilities](#what-it-can-do) · [Documentation](#documentation) · [Contributing](.github/CONTRIBUTING.md)

</div>

---

## What is Design Director?

Design Director is an **agent skill** that gives an AI agent a structured design-direction process. It helps the agent understand the real task, establish a visual position, use references and research deliberately, create or direct visual artifacts, evaluate the result, and prepare a clear handoff.

It is designed for work such as:

- Product interfaces, dashboards, and mobile experiences
- Marketing websites and landing pages
- Brand systems, campaign graphics, posters, and editorial layouts
- Data visualizations, SVG and procedural graphics
- Motion and 3D experiences, when the host has the relevant capabilities

Design Director is **not** a component library, a frontend framework, an application, or an npm package. It owns design reasoning and the design deliverable. Implementation and deployment remain downstream responsibilities of the host agent or implementation workflow.

## What it can do

- **Understand intent** — infer the product, audience, primary job, constraints, and important unknowns without turning every task into a questionnaire.
- **Adapt the workflow** — use a small path for simple edits and a deeper process only when uncertainty, novelty, scope, or risk justify it.
- **Use references intelligently** — inspect user-provided screenshots, images, URLs, and project assets first; preserve, evolve, or reinvent the relevant identity with explicit reasoning.
- **Research with a purpose** — search when requested or when a material uncertainty needs evidence, then connect findings to concrete design decisions.
- **Direct distinctive work** — establish a visual world and creative direction before generating or assembling the deliverable.
- **Evaluate beyond the prompt** — separate design, UX, and production review; verify claims against the actual artifact and its available render evidence.
- **Hand off with context** — provide the design package, decisions, asset provenance, limitations, and acceptance evidence needed by implementation.

## How it works

The workflow is a dynamic graph, not a fixed checklist:

```text
Intent
  → Task and output classification
  → Design Program (when needed)
  → References and Visual Knowledge
  → Visual World and Creative Direction
  → Concepts and Medium Strategy
  → Generation or artifact preparation
  → Independent Design / UX / Production review
  → Refinement and convergence
  → Design Package and handoff
```

For non-trivial visual work, the canonical lifecycle runs: Operation Intent → Visual World → Visual Synthesis → Design Hypothesis → Creative Brief → Visual Concepts → Creative Search (when justified) → Medium Strategy → CDIR. Simple edits take the direct-edit path instead.

The agent does not have to browse or generate on every task. It first checks what the user already supplied, what is known, and which decisions still need evidence. It can proceed with an original direction when external research is unnecessary or declined.

<div align="center">

<img src="docs/assets/AI%20Design%20Director%20Architecture.png" alt="Design Director workflow from intent and references through creative direction, independent review, and implementation handoff" width="94%">

</div>

## Installation

Design Director is installed as a skill through the Skills CLI:

```bash
npx skills add 3bdulrahmanOthman/design-director --skill design-director
```

To install globally:

```bash
npx skills add 3bdulrahmanOthman/design-director --skill design-director -g
```

The CLI normally detects installed agents. Use `--agent <agent>` to target one specific agent.

The entrypoint is [`SKILL.md`](SKILL.md). For manual installation or host-specific setup, see the [installation guide](docs/INSTALL.md).

### Host requirements

- A host agent/runtime that can load the `SKILL.md` skill format.
- Project or workspace access for tasks that inspect or modify project files.
- Optional provider integrations for research, browser inspection, visual workbenches, image generation, typography, motion, 3D, and QA.

The skill is provider-neutral. It does not bundle provider credentials, choose the host's model, manage billing, or override host permissions. Available capabilities depend on the tools and permissions exposed by the host.

## Try it

After installation, describe the outcome you need in ordinary language:

```text
Design a distinctive marketing website for a small ceramic studio.
The visual direction should feel warm, tactile, and handmade,
with a clear shop section. Avoid a generic template look.
```

You can also provide existing screenshots, URLs, brand assets, or design references. Design Director treats supplied project context as the starting point rather than automatically replacing it with external research.

## Documentation

| Document | For |
| --- | --- |
| [`SKILL.md`](SKILL.md) | The skill entrypoint and operating rules |
| [`DESIGN-DIRECTOR-ARCHITECTURE.md`](DESIGN-DIRECTOR-ARCHITECTURE.md) | Full technical architecture and canonical design contracts |
| [`docs/INSTALL.md`](docs/INSTALL.md) | Installation and development setup |
| [`MANIFEST.md`](MANIFEST.md) | Capability and package-scope overview |
| [`evals/README.md`](evals/README.md) | Evaluation model and evidence requirements |
| [`docs/research-basis.md`](docs/research-basis.md) | Research sources and design implications |
| [`docs/README.md`](docs/README.md) | Documentation map, including development and historical records |
| [`CHANGELOG.md`](CHANGELOG.md) | Project change history |

The architecture document is intentionally detailed and aimed at maintainers and technical contributors. It is not required reading for someone who only wants to install and use the skill.

## Project status and validation

The current `v2.1.0` tree is an **open-source preparation candidate**, not an approved stable release.

The inspected `main` commit, `85f0bbac151b266543fdc6b4d51a1346670d6af0`, completed its push-triggered GitHub Actions CI run (#2, run ID `46958939385`) successfully on 2026-12-02. This is a result for that exact commit and workflow run; it is not a claim about every later branch or run.

The earlier candidate record for PR #1 described a failed `renderer-security` attempt as run #14. That is historical evidence from the prior candidate record, not the successful push run for the inspected `main` head. Current CP12 release acceptance remains `NOT_RUN`.

Live provider execution, model-quality comparisons, human pairwise review, and target-host stress measurements are not claimed. See the [release notes](docs/release/RELEASE-NOTES.md) and [release result](docs/release/RELEASE-RESULT.json) for the exact validation boundary.

## Development

Node.js 22 or newer is required to run the repository validation suite. This is a development requirement, not a requirement for every agent host using the skill.

```bash
git clone https://github.com/3bdulrahmanOthman/design-director.git
cd design-director
npm ci
npm test
```

See [`docs/build-plan.md`](docs/build-plan.md) for the maintenance workflow and [`evals/`](evals/) for the evaluation suite.

## Contributing and security

Contributions are welcome. Read [`CONTRIBUTING.md`](.github/CONTRIBUTING.md) before changing contracts, guidance, providers, or evaluation fixtures.

Please do not report exploitable vulnerabilities in public issues. Follow the [security policy](.github/SECURITY.md).

## Licensing

- **MIT** — original skill source, technical documentation, schemas, registries, scripts, tests, examples, and configuration.
- **CC BY 4.0** — first-party visual/media assets listed in the [asset provenance register](.github/ASSET-PROVENANCE.md).
- **Excluded** — Design Director project marks and third-party material, which remain subject to their respective rights and terms.

See [license scope](.github/LICENSE-SCOPE.md), [asset terms](.github/ASSET-LICENSE.md), and [trademark policy](.github/TRADEMARKS.md) before reusing project material.
