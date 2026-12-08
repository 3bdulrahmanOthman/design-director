# Focused Generation and Handoff Compilers

These compilers are experimental AM-04 utilities. They do not execute providers, create artifacts, approve designs, or replace canonical package/QA validators.

## Generation

The generation compiler accepts canonical Design Program, active Creative Brief, selected Visual Concept, CDIR and READY Medium Strategy records. It checks each input against its existing schema and enforces lineage, output-class and medium binding before compiling a provider-neutral Generation Request.

The compiler derives only fields already present in canonical state:
- objective from the Design Program task unless explicitly supplied;
- visual thesis, hierarchy and visual grammar from CDIR;
- acceptance criteria from Design Program success criteria unless explicitly supplied;
- references and assets from explicit input IDs;
- constraints from Design Program, Creative Brief, CDIR and explicitly supplied task constraints.

artifactClass, semantic operation, qualityGate, fallback decision, references, assets and content anchors must be supplied. The compiler does not choose a provider or create provider-specific prompts. The output is a DRAFT Generation Request and must still pass the canonical Generation Request schema and the existing CP5/provider broker flow.

## Handoff

The handoff compiler accepts an existing Design Package and requires:
- package status HANDOFF_READY;
- package integrity PASS;
- package QA decision PASS;
- approved direction APPROVED;
- package handoff and implementation record both READY;
- sourceDesignRef equal to the package ID;
- downstream implementation boundary and non-empty acceptance criteria.

It extracts the canonical implementation handoff fields into a Handoff Record. It does not create or mutate a Design Package, synthesize QA, infer artifact evidence, or bypass CP19/CP9 validators.

## Commands

~~~bash
node experimental/adaptive-module-architecture/scripts/compilers.mjs generation --input path/to/generation-input.json --out .tmp/generation-request.json
node experimental/adaptive-module-architecture/scripts/compilers.mjs handoff --input path/to/approved-design-package.json --out .tmp/handoff-record.json
node --test experimental/adaptive-module-architecture/tests/compilers.test.mjs
~~~

Run canonical validators separately on produced artifacts. The compilers use the shared validateSchema implementation from scripts/validate-runtime-artifact.mjs; they do not implement another JSON Schema engine. A generation request is checked against schemas/generation-request.schema.json; a handoff record is checked against schemas/handoff-record.schema.json. The input Design Package is checked against schemas/design-package.schema.json.

The compiler outputs are not automatically added to the installed Skill or release payload.


## Validation boundary

The compilers perform canonical schema validation and cross-record consistency checks. They do not independently attest that upstream runtime artifacts were produced by trusted validators. Before treating a Medium Strategy as runtime-authoritative, run its canonical runtime-artifact validation/attestation flow. Before treating a Design Package as trusted for handoff, run the CP19 package-integrity validator and the runtime-artifact validation chain. A declared PASS field alone is not cryptographic or host evidence.
