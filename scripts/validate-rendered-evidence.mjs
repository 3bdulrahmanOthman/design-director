#!/usr/bin/env node
// Mandatory Raster Visual Inspection gate (P0-2): a visual candidate artifact
// may not reach convergence, final evaluation, or a final package unless
//   source artifact → rendered output → inspection session (with matching
//   evidence hashes) exist and are internally consistent.
// Fail closed: any missing piece or hash mismatch is BLOCKED.
//
// Usage: node scripts/validate-rendered-evidence.mjs MANIFEST.json [--harness]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { validateSchema, resolveRef, verifyRenderAttestation, verifyRenderByRerender } from './validate-runtime-artifact.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);

function sha256File(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

const norm = (p) => { const n = path.normalize(path.resolve(p)).replace(/\\/g, '/'); return process.platform === 'win32' ? n.toLowerCase() : n; };

// Relative paths inside a manifest (and inside session render entries) resolve
// against the manifest's own directory, so the gate works for any project's
// artifact tree, not only this repository.
export async function checkCandidate(root, c, baseDir, manifestBase) {
  const errors = [];
  const res = (p) => (p == null ? null : (path.isAbsolute(p) ? p : path.resolve(manifestBase ?? baseDir ?? root, p)));
  const ref = (p) => (p ? norm(res(p)) : null);
  let artifactSha = null, renderedSha = null;

  if (!c.artifactPath || !fs.existsSync(res(c.artifactPath))) {
    errors.push(`missing:artifact:${c.artifactPath ?? '<null>'}`);
  } else artifactSha = sha256File(res(c.artifactPath));

  if (!c.renderedPath || !fs.existsSync(res(c.renderedPath))) {
    errors.push(`missing:render:${c.renderedPath ?? '<null>'}`);
  } else {
    const buf = fs.readFileSync(res(c.renderedPath));
    if (!(buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47)) {
      errors.push(`render:not-png:${c.renderedPath}`);
    } else renderedSha = sha256File(res(c.renderedPath));
  }

  let session = null;
  if (!c.inspectionSessionPath || !fs.existsSync(res(c.inspectionSessionPath))) {
    errors.push(`missing:session:${c.inspectionSessionPath ?? '<null>'}`);
  } else {
    try {
      session = JSON.parse(fs.readFileSync(res(c.inspectionSessionPath), 'utf8'));
      const schema = JSON.parse(fs.readFileSync(path.join(root, 'schemas', 'visual-inspection-session.schema.json'), 'utf8'));
      const schemaErrors = validateSchema(root, session, schema);
      for (const e of schemaErrors) errors.push(`session:schema:${e}`);
    } catch (e) {
      errors.push(`session:unreadable:${e.message}`);
      session = null;
    }
  }

  if (session && renderedSha) {
    const renders = session.renders ?? [];
    if (renders.length === 0) {
      errors.push('session:no-renders: inspection session records no rendered output (text-only inspection is not acceptable for a visual candidate)');
    } else {
      const match = renders.find((r) =>
        ref(r.renderedRef) === ref(c.renderedPath) &&
        (r.renderedSha256 ?? '').toLowerCase() === renderedSha &&
        (!c.artifactPath || ref(r.artifactRef) === ref(c.artifactPath))
      );
      if (!match) {
        errors.push('session:render-entry-mismatch: no renders entry matches the rendered file (path + sha256 + artifact)');
      } else {
        // GAP-2: the session alone is not trusted. A render attestation issued
        // by the renderer itself must exist and match the real files.
        if (!match.attestationRef) {
          errors.push('session:render-without-attestation: renders entry carries no renderer-issued attestation');
        } else {
          const sessionDir = path.dirname(res(c.inspectionSessionPath));
          const attPath = path.isAbsolute(match.attestationRef) ? match.attestationRef : path.resolve(sessionDir, match.attestationRef);
          if (!fs.existsSync(attPath)) {
            errors.push(`attestation:missing:${match.attestationRef}`);
          } else {
            try {
              const att = JSON.parse(fs.readFileSync(attPath, 'utf8'));
              for (const e of verifyRenderAttestation(att, { sourcePath: res(c.artifactPath), renderedPath: res(c.renderedPath), attestationDir: path.dirname(attPath) })) {
                errors.push(e);
              }
              if (errors.length === 0) {
                // Mandatory provenance binding: re-render with the attested browser
                // family/version and compare bytes.
                for (const e of await verifyRenderByRerender(att, { attestationDir: path.dirname(attPath) })) errors.push(e);
              }
            } catch (e) {
              errors.push(`attestation:unreadable:${e.message}`);
            }
          }
        }
      }
    }
    if (!session.units?.some((u) => u.lastEvidenceHash)) {
      errors.push('session:no-evidence: no inspection unit recorded evidence');
    }
  }

  if (c.expectedArtifactSha256 && artifactSha && c.expectedArtifactSha256.toLowerCase() !== artifactSha) {
    errors.push('hash:mismatch:artifact');
  }
  return errors;
}

async function runHarness() {
  const manifestPath = path.join(root, 'evals', 'fixtures', 'rendered-evidence', 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const baseDir = path.dirname(manifestPath);
  const manifestBase = manifest.baseDir ? path.resolve(baseDir, manifest.baseDir) : baseDir;
  const errors = [];
  let rendererUnavailableSkips = 0;
  for (const c of manifest.cases) {
    const candidateErrors = await checkCandidate(root, c.candidate, baseDir, manifestBase);
    const codes = candidateErrors.join('|');
    const got = candidateErrors.length > 0;
    const wantBlock = c.expect === 'BLOCK';
    const unavailableOnly = codes.includes('attestation:rerender-unavailable') && candidateErrors.every(entry => entry.includes('attestation:rerender-unavailable'));
    const rerenderAssertion = c.expectError?.some(fragment => fragment.includes('attestation:rerender-mismatch'));
    if (unavailableOnly && (!wantBlock || rerenderAssertion)) { rendererUnavailableSkips++; console.log(`SKIP ${c.name}: headless renderer cannot execute in this environment; fail-closed behavior retained`); continue; }
    if (got !== wantBlock) errors.push(`${c.name}:expected-${c.expect}`);
    if (wantBlock && c.expectError) for (const frag of c.expectError) if (!codes.includes(frag)) errors.push(`${c.name}:missing-fragment:${frag}`);
  }
  if (errors.length) {
    console.error('RENDERED_EVIDENCE_HARNESS_FAIL');
    for (const e of errors) console.error(e);
    process.exit(2);
  }
  console.log(`RENDERED_EVIDENCE_HARNESS_OK cases=${manifest.cases.length} skipped=${rendererUnavailableSkips} failClosed=true attestations=required`);
}

const invokedDirectly = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (invokedDirectly) {
  if (args[0] === '--harness') { await runHarness(); process.exit(0); }
  if (args.length !== 1) {
    console.error('Usage: node scripts/validate-rendered-evidence.mjs MANIFEST.json [--harness]');
    process.exit(2);
  }

  const manifestPath = path.resolve(args[0]);
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const baseDir = path.dirname(manifestPath);
const manifestBase = manifest.baseDir ? path.resolve(baseDir, manifest.baseDir) : baseDir;
const errors = [];
for (const c of manifest.candidates ?? []) {
  for (const e of await checkCandidate(root, c, baseDir, manifestBase)) errors.push(`${c.id}:${e}`);
}
  if (errors.length) {
    console.error('RENDERED_EVIDENCE_BLOCKED');
    for (const e of errors) console.error(e);
    process.exit(2);
  }
  console.log(`RENDERED_EVIDENCE_OK candidates=${(manifest.candidates ?? []).length}`);
}
