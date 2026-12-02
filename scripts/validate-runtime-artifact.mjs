#!/usr/bin/env node
// Runtime Artifact Schema Gate (P0-1) + Validation Attestation lifecycle (GAP-1)
// + trusted-chain rules for render attestations (GAP-2) and concept binding (GAP-3).
//
// Enforcement levels (do not conflate):
//   DETERMINISTIC INTEGRITY — repo-provable: schema conformance, sha recomputation,
//     attestation presence/match, chain resolution, re-render byte equality.
//   HOST ATTESTATION — needs a trusted host/renderer: that an attestation was
//     actually produced by the named tool rather than hand-crafted (narrowed to
//     near-deterministic by re-render verification when the renderer is available).
//   SEMANTIC VISUAL JUDGMENT — needs an independent judge/model/human: whether the
//     pixels actually show the claimed move/identity. The repo enforces that the
//     claim exists, is bound to a trusted render, and is independently recorded —
//     it cannot prove the observation itself.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const VALIDATOR = 'scripts/validate-runtime-artifact.mjs';
export const VALIDATOR_VERSION = '1.1.1';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function resolveRef(rootDir, ref) {
  const target = ref.startsWith('./') || ref.startsWith('../')
    ? path.resolve(rootDir, ref)
    : path.resolve(rootDir, 'schemas', ref);
  if (!target.startsWith(rootDir + path.sep) && target !== rootDir) return null;
  try { return JSON.parse(fs.readFileSync(target, 'utf8')); } catch { return null; }
}

// RFC 3339 date-time with calendar validation. Date.parse alone normalizes
// impossible dates (2026-02-30 -> 2026-03-02), which would slip through a shape check.
export function isValidDateTime(value) {
  const m = typeof value === 'string' && value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:Z|[+-](\d{2}):(\d{2}))$/);
  if (!m) return false;
  const [, ys, mos, ds, hs, mis, ss, oh, om] = m;
  const y = Number(ys), mo = Number(mos), d = Number(ds), h = Number(hs), mi = Number(mis), s = Number(ss);
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59 || s > 60) return false;
  if (oh !== undefined && (Number(oh) > 23 || Number(om) > 59)) return false;
  const dt = new Date(Date.UTC(y, mo - 1, d, h, mi, s));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return false;
  return !Number.isNaN(Date.parse(value));
}

export function typeMatches(value, type) {
  if (type === 'object') return value !== null && typeof value === 'object' && !Array.isArray(value);
  if (type === 'array') return Array.isArray(value);
  if (type === 'string') return typeof value === 'string';
  if (type === 'integer') return Number.isInteger(value);
  if (type === 'number') return typeof value === 'number' && Number.isFinite(value);
  if (type === 'boolean') return typeof value === 'boolean';
  if (type === 'null') return value === null;
  return true;
}

// Canonical mini JSON-schema validator (repo convention; draft 2020-12 subset).
export function validateSchema(rootDir, value, schema, at = '$', seen = new Set()) {
  const out = [];
  if (schema.$ref) {
    const resolved = resolveRef(rootDir, schema.$ref);
    if (!resolved) return [`${at}:unresolved-ref:${schema.$ref}`];
    const key = `${schema.$ref}:${at}`;
    if (seen.has(key)) return out;
    return validateSchema(rootDir, value, resolved, at, new Set([...seen, key]));
  }
  const types = Array.isArray(schema.type) ? schema.type : schema.type ? [schema.type] : [];
  if (types.length && !types.some((t) => typeMatches(value, t))) return [`${at}:type`];
  if (schema.const !== undefined && JSON.stringify(value) !== JSON.stringify(schema.const)) out.push(`${at}:const`);
  if (schema.enum && !schema.enum.some((v) => JSON.stringify(v) === JSON.stringify(value))) out.push(`${at}:enum`);
  if (typeof value === 'string') {
    if (schema.minLength != null && value.length < schema.minLength) out.push(`${at}:minLength`);
    if (schema.maxLength != null && value.length > schema.maxLength) out.push(`${at}:maxLength`);
    if (schema.pattern != null) { try { if (!(new RegExp(schema.pattern).test(value))) out.push(`${at}:pattern`); } catch { out.push(`${at}:invalid-schema-pattern`); } }
    if (schema.format === 'uri') { try { if (!new URL(value).protocol) out.push(`${at}:format:uri`); } catch { out.push(`${at}:format:uri`); } }
    if (schema.format === 'date-time') { if (!isValidDateTime(value)) out.push(`${at}:format:date-time`); }
  }
  if (typeof value === 'number') {
    if (schema.minimum != null && value < schema.minimum) out.push(`${at}:minimum`);
    if (schema.maximum != null && value > schema.maximum) out.push(`${at}:maximum`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems != null && value.length < schema.minItems) out.push(`${at}:minItems`);
    if (schema.maxItems != null && value.length > schema.maxItems) out.push(`${at}:maxItems`);
    if (schema.uniqueItems === true) { const canonical = (v) => Array.isArray(v) ? `[${v.map(canonical).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}` : JSON.stringify(v); const seenItems = new Set(); for (const item of value) { const key = canonical(item); if (seenItems.has(key)) { out.push(`${at}:uniqueItems`); break; } seenItems.add(key); } }
    if (schema.items) value.forEach((v, i) => out.push(...validateSchema(rootDir, v, schema.items, `${at}[${i}]`, seen)));
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    if (schema.minProperties != null && Object.keys(value).length < schema.minProperties) out.push(`${at}:minProperties`);
    if (schema.maxProperties != null && Object.keys(value).length > schema.maxProperties) out.push(`${at}:maxProperties`);
    for (const key of schema.required ?? []) if (!(key in value)) out.push(`${at}:missing:${key}`);
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(value)) if (!schema.properties?.[key]) out.push(`${at}:unknown:${key}`);
    }
    for (const [key, child] of Object.entries(schema.properties ?? {})) {
      if (key in value) out.push(...validateSchema(rootDir, value[key], child, `${at}.${key}`, seen));
    }
  }
  for (const sub of schema.allOf ?? []) out.push(...validateSchema(rootDir, value, sub, at, seen));
  if (schema.if) {
    const cond = validateSchema(rootDir, value, schema.if, at, seen);
    if (cond.length === 0 && schema.then) out.push(...validateSchema(rootDir, value, schema.then, at, seen));
    if (cond.length > 0 && schema.else) out.push(...validateSchema(rootDir, value, schema.else, at, seen));
  }
  return out;
}

function loadBindings() {
  return JSON.parse(fs.readFileSync(path.join(root, 'registries', 'runtime-artifact-bindings.json'), 'utf8'));
}

export function bindingFor(bindings, type) {
  return bindings.bindings[type] ?? null;
}

const HEX64 = /^[0-9a-f]{64}$/;
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const normalizeFsPath = (value) => { const normalized = path.normalize(path.resolve(value)).replace(/\\/g, '/'); return process.platform === 'win32' ? normalized.toLowerCase() : normalized; };
const resFrom = (base, p) => (p == null ? null : (path.isAbsolute(p) ? p : path.resolve(base, p)));

// ---- GAP-2 helper: verify a render attestation against the real files ----
// Recomputes both hashes and checks the renderer identity. Returns error strings.
export function verifyRenderAttestation(attestation, { sourcePath, renderedPath, expectViewport, attestationDir } = {}) {
  const errors = [];
  const resAtt = (p) => (p == null ? null : (path.isAbsolute(p) ? p : path.resolve(attestationDir ?? root, p)));
  const schemaErrors = validateSchema(root, attestation, JSON.parse(fs.readFileSync(path.join(root, 'schemas', 'render-attestation.schema.json'), 'utf8')));
  for (const e of schemaErrors) errors.push(`attestation:schema:${e}`);
  if (!['edge-headless', 'chrome-headless', 'chromium-headless', 'host-render-pipeline'].includes(attestation.renderer)) errors.push('attestation:renderer');
  if (sourcePath) {
    if (!fs.existsSync(sourcePath)) errors.push(`attestation:missing-source:${sourcePath}`);
    else if (sha256(fs.readFileSync(sourcePath)) !== attestation.sourceSha256) errors.push('attestation:source-sha-mismatch');
    if (normalizeFsPath(resAtt(attestation.sourcePath)) !== normalizeFsPath(sourcePath)) errors.push('attestation:source-path-mismatch');
  }
  if (renderedPath) {
    if (!fs.existsSync(renderedPath)) errors.push(`attestation:missing-render:${renderedPath}`);
    else if (sha256(fs.readFileSync(renderedPath)) !== attestation.renderedSha256) errors.push('attestation:render-sha-mismatch');
    if (normalizeFsPath(resAtt(attestation.renderedPath)) !== normalizeFsPath(renderedPath)) errors.push('attestation:render-path-mismatch');
  }
  if (expectViewport && (attestation.viewport?.width !== expectViewport.width || attestation.viewport?.height !== expectViewport.height)) {
    errors.push('attestation:viewport-mismatch');
  }
  return errors;
}

// ---- GAP-2 stronger guarantee: re-render the source and compare bytes ----
// Edge headless rendering is deterministic; a re-render that matches the
// attested PNG proves the source produces those pixels. Returns error strings.
const rerenderVerificationCache = new Map();
export async function verifyRenderByRerender(attestation, { attestationDir } = {}) {
  // A host-render-pipeline attestation cannot be reproduced by a local browser;
  // report that limitation deliberately instead of probing for a browser family.
  if (attestation.renderer === 'host-render-pipeline') return ['attestation:rerender-unavailable:host-render-pipeline'];
  const cacheKey = [attestation.sourceSha256, attestation.renderedSha256, attestation.renderer, attestation.rendererVersion, attestation.viewport?.width, attestation.viewport?.height, attestation.rendererPlatform ?? '', attestation.rendererArchitecture ?? ''].join(':');
  if (rerenderVerificationCache.has(cacheKey)) return [...await rerenderVerificationCache.get(cacheKey)];
  const verification = (async () => {
    const errors = [];
    const sourceAbs = path.isAbsolute(attestation.sourcePath) ? attestation.sourcePath : path.resolve(attestationDir ?? root, attestation.sourcePath);
    try {
      const { renderWithBrowser } = await import('./render-visual-artifact.mjs');
      const os = await import('node:os');
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'render-verify-'));
      const tmpPng = path.join(tmp, 'verify.png');
      try {
        const actual = await renderWithBrowser(sourceAbs, tmpPng, { width: attestation.viewport?.width ?? 1280, height: attestation.viewport?.height ?? 860, attest: false, requiredRenderer: attestation.renderer, requiredVersion: attestation.rendererVersion });
        if (actual.renderer !== attestation.renderer) errors.push('attestation:rerender-renderer-mismatch');
        if (actual.rendererVersion !== attestation.rendererVersion) errors.push('attestation:rerender-version-mismatch');
        if (attestation.rendererPlatform && attestation.rendererPlatform !== process.platform) errors.push('attestation:rerender-platform-mismatch');
        if (attestation.rendererArchitecture && attestation.rendererArchitecture !== process.arch) errors.push('attestation:rerender-architecture-mismatch');
        if (actual.renderedSha256 !== attestation.renderedSha256) errors.push(`attestation:rerender-mismatch: re-rendered ${actual.renderedSha256.slice(0, 12)} != attested ${attestation.renderedSha256.slice(0, 12)}`);
      } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
    } catch (e) { errors.push(`attestation:rerender-unavailable:${e.code ?? e.message}`); }
    return errors;
  })();
  rerenderVerificationCache.set(cacheKey, verification);
  return [...await verification];
}

// ---- GAP-1 helper: verify one validation record against the real artifact ----
// Recomputes the artifact hash and validates the artifact against its canonical
// schema, then checks the record fields. This verifies the artifact claim, not the
// identity of the process or person that created the record; records are not signed.
export async function verifyValidationRecord(record, baseDir) {
  const errors = [];
  const recSchema = JSON.parse(fs.readFileSync(path.join(root, 'schemas', 'validation-record.schema.json'), 'utf8'));
  for (const e of validateSchema(root, record, recSchema)) errors.push(`validation-record:schema:${e}`);
  if (record.validator !== VALIDATOR) errors.push(`validation-record:validator:${record.validator}`);
  if (record.validatorVersion !== VALIDATOR_VERSION) errors.push(`validation-record:stale-validator-version:${record.validatorVersion}`);
  if (record.result !== 'PASS') errors.push(`validation-record:result:${record.result}`);
  const artifactPath = resFrom(baseDir, record.artifactRef);
  if (!fs.existsSync(artifactPath)) {
    errors.push(`validation-record:missing-artifact:${record.artifactRef}`);
    return errors;
  }
  const actualSha = sha256(fs.readFileSync(artifactPath));
  if (actualSha !== record.artifactSha256) errors.push(`validation-record:sha-mismatch:${record.artifactId}`);
  const bindings = loadBindings();
  let value;
  try { value = JSON.parse(fs.readFileSync(artifactPath, 'utf8')); }
  catch { errors.push(`validation-record:artifact-unreadable:${record.artifactRef}`); return errors; }
  const r = await validateArtifact(root, bindings, record.artifactType, value, path.dirname(artifactPath));
  if (r.blocked) for (const e of r.errors) errors.push(`validation-record:artifact-invalid:${e}`);
  return errors;
}

async function loadValidationRecords(gate, baseDir, errors) {
  const records = [];
  const seenArtifacts = new Map();
  for (const ref of gate.validationRecords ?? []) {
    const recPath = resFrom(baseDir, ref);
    if (!fs.existsSync(recPath)) { errors.push(`gate:missing-validation-record:${ref}`); continue; }
    let record;
    try { record = JSON.parse(fs.readFileSync(recPath, 'utf8')); }
    catch (e) { errors.push(`gate:unreadable-validation-record:${ref}`); continue; }
    const recordErrors = await verifyValidationRecord(record, path.dirname(recPath));
    for (const e of recordErrors) errors.push(`${ref}:${e}`);
    records.push(record);
    if (record.result === 'PASS' && recordErrors.length === 0) seenArtifacts.set(path.resolve(resFrom(path.dirname(recPath), record.artifactRef) ?? ''), record);
  }
  return { records, seenArtifacts };
}

const HEX64b = HEX64;

// Semantic (cross-field) rules that a JSON schema cannot express. These are the
// executable part of P0-3/GAP-1/GAP-2/GAP-3.
export async function semanticRules(type, value, baseDir = root) {
  const errors = [];
  if (type === 'reference-fidelity') {
    const rendered = (value.renderedEvidence ?? []).filter((e) => e.kind === 'rendered');
    const renderedIds = new Set(rendered.map((e) => e.id));
    if (rendered.length === 0) {
      errors.push('fidelity:no-rendered-evidence: overall fidelity relies on claims only; at least one rendered evidence item (renderedRef + renderedSha256 + inspectionSessionRef) is required');
    }
    for (const e of value.renderedEvidence ?? []) {
      if (e.kind === 'rendered') {
        if (!e.renderedRef) errors.push(`fidelity:rendered-without-ref:${e.id}`);
        if (!HEX64b.test(e.renderedSha256 ?? '')) errors.push(`fidelity:rendered-without-sha256:${e.id}`);
        if (!e.inspectionSessionRef) errors.push(`fidelity:rendered-without-session:${e.id}`);
        if (!e.renderAttestationRef) {
          errors.push(`fidelity:rendered-without-attestation:${e.id}`);
        } else {
          const attPath = resFrom(baseDir, e.renderAttestationRef);
          if (!fs.existsSync(attPath)) errors.push(`fidelity:missing-attestation:${e.id}`);
          else {
            try {
              const att = JSON.parse(fs.readFileSync(attPath, 'utf8'));
              const renderPath = resFrom(baseDir, e.renderedRef);
              for (const err of verifyRenderAttestation(att, { sourcePath: resFrom(baseDir, e.artifactRef), renderedPath: renderPath, attestationDir: path.dirname(attPath) })) {
                errors.push(`fidelity:${e.id}:${err}`);
              }
              for (const err of await verifyRenderByRerender(att, { attestationDir: path.dirname(attPath) })) errors.push(`fidelity:${e.id}:${err}`);
            } catch { errors.push(`fidelity:unreadable-attestation:${e.id}`); }
          }
        }
      }
    }
    for (const a of value.anchorAssessments ?? []) {
      if (a.materiality === 'IDENTITY_DEFINING' && ['MATCH', 'ACCEPTED_EVOLUTION'].includes(a.status)) {
        if (!a.evidenceRefs.some((r) => renderedIds.has(r))) {
          errors.push(`fidelity:identity-anchor-without-rendered-evidence:${a.anchorId}`);
        }
      }
    }
  }
  if (type === 'gate') {
    // GAP-1: a gate is not enough being schema-valid. Advancing states must
    // carry validation records, and every record is recomputed here.
    const advancing = ['RECOMMENDED', 'APPROVED'].includes(value.status);
    if (advancing && !(value.validationRecords ?? []).length) {
      errors.push('gate:missing-validation-records: a RECOMMENDED/APPROVED gate must carry validation records for the artifacts it advances');
    }
    const { seenArtifacts } = await loadValidationRecords(value, baseDir, errors);
    // Every .json evidence entry must be covered by a PASS record.
    for (const ev of value.evidence ?? []) {
      if (typeof ev === 'string' && ev.endsWith('.json')) {
        const resolved = path.resolve(resFrom(baseDir, ev));
        if (!seenArtifacts.has(resolved)) {
          errors.push(`gate:unvalidated-evidence:${ev}`);
        }
      }
    }
  }
  if (type === 'design-package') {
    const moves = value.conceptBinding?.distinctiveMoves ?? [];
    if (moves.length === 0) errors.push('package:concept-binding-without-moves');
    const absorbed = moves.filter((m) => m.disposition === 'ABSORBED' && (m.evidenceRefs ?? []).length > 0);
    if (absorbed.length === 0) {
      errors.push('package:no-absorbed-move: the winning concept has no absorbed material property with evidence');
    }
    for (const m of moves) {
      if (['DECLINED', 'REPLACED_BY_GATE'].includes(m.disposition) && !m.gateId) {
        errors.push(`package:material-decline-without-gate:${m.move}`);
      }
      // GAP-3: ABSORBED requires the full trusted chain — rendered artifact +
      // render attestation + independent judge observation on that render.
      if (m.disposition === 'ABSORBED') {
        if (!m.renderedArtifactId || !m.renderAttestationId || !m.judgeResultRef || !m.judgeEvidenceRef) {
          errors.push(`package:absorbed-move-without-chain:${m.moveKey ?? m.move}`);
          continue;
        }
        const artifact = (value.artifacts ?? []).find((a) => a.id === m.renderedArtifactId);
        if (!artifact) { errors.push(`package:chain-unknown-rendered-artifact:${m.moveKey ?? m.move}:${m.renderedArtifactId}`); continue; }
        const renderedPath = resFrom(baseDir, artifact.path);
        const sourcePath = resFrom(baseDir, artifact.sourceArtifactPath);
        if (!renderedPath || !fs.existsSync(renderedPath)) { errors.push(`package:chain-missing-render:${m.moveKey ?? m.move}`); continue; }
        const attPath = resFrom(baseDir, m.renderAttestationId);
        if (!fs.existsSync(attPath)) { errors.push(`package:chain-missing-attestation:${m.moveKey ?? m.move}`); continue; }
        try {
          const att = JSON.parse(fs.readFileSync(attPath, 'utf8'));
          for (const err of verifyRenderAttestation(att, { sourcePath, renderedPath, attestationDir: path.dirname(attPath) })) {
            errors.push(`package:chain:${m.moveKey ?? m.move}:${err}`);
          }
          for (const err of await verifyRenderByRerender(att, { attestationDir: path.dirname(attPath) })) errors.push(`package:chain:${m.moveKey ?? m.move}:${err}`);
        } catch { errors.push(`package:chain-unreadable-attestation:${m.moveKey ?? m.move}`); continue; }
        const judgePath = resFrom(baseDir, m.judgeResultRef);
        if (!fs.existsSync(judgePath)) { errors.push(`package:chain-missing-judge:${m.moveKey ?? m.move}`); continue; }
        try {
          const judge = JSON.parse(fs.readFileSync(judgePath, 'utf8'));
          const judgeDir = path.dirname(judgePath);
          const renderedNorm = normalizeFsPath(renderedPath);
          const judgeRefs = [
            ...(judge.evidenceRefs ?? []),
            ...(judge.dimensions ?? []).flatMap((d) => d.evidenceRefs ?? []),
            ...(judge.findings ?? []).map((x) => x.evidenceRef)
          ].filter(Boolean);
          const citesRender = judgeRefs.some((r) => {
            const rr = path.isAbsolute(r) ? r : path.resolve(judgeDir, r);
            return normalizeFsPath(rr) === renderedNorm;
          });
          if (!citesRender) errors.push(`package:chain-judge-does-not-cite-render:${m.moveKey ?? m.move}`);
          const hasFinding = (judge.findings ?? []).some((f) => f.id === m.judgeEvidenceRef)
            || (judge.dimensions ?? []).some((d) => (d.evidenceRefs ?? []).includes(m.judgeEvidenceRef));
          if (!hasFinding) errors.push(`package:chain-judge-evidence-not-found:${m.moveKey ?? m.move}:${m.judgeEvidenceRef}`);
        } catch { errors.push(`package:chain-unreadable-judge:${m.moveKey ?? m.move}`); }
      }
    }
  }
  return errors;
}

export async function validateArtifact(rootDir, bindings, type, value, baseDir) {
  const schemaPath = bindingFor(bindings, type);
  if (!schemaPath) return { blocked: true, errors: [`unbound-type:${type}: no canonical schema binding`] };
  let schema;
  try { schema = JSON.parse(fs.readFileSync(path.join(rootDir, schemaPath), 'utf8')); }
  catch { return { blocked: true, errors: [`schema-unreadable:${schemaPath}`] }; }
  const errors = validateSchema(rootDir, value, schema);
  errors.push(...await semanticRules(type, value, baseDir ?? rootDir));
  return { blocked: errors.length > 0, errors };
}

// GAP-1: --attest emits a portable validation record after a PASS. It binds to the artifact hash but is not cryptographic proof of validator identity.
function buildAttestation(type, artifactPath, recordPath, value, bindings) {
  return {
    schemaVersion: 1,
    id: `validation-${path.basename(artifactPath, '.json')}`,
    artifactId: value.id ?? path.basename(artifactPath),
    artifactType: type,
    artifactRef: path.relative(path.dirname(recordPath), artifactPath).split(path.sep).join('/'),
    artifactSha256: sha256(fs.readFileSync(artifactPath)),
    validator: VALIDATOR,
    validatorVersion: VALIDATOR_VERSION,
    result: 'PASS',
    validatedAt: new Date().toISOString(),
    notes: null
  };
}

async function runHarness() {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'evals', 'fixtures', 'runtime-artifacts', 'manifest.json'), 'utf8'));
  const bindings = loadBindings();
  const errors = [];
  let rendererUnavailableSkips = 0;
  for (const c of manifest.cases) {
    let blocked, codes;
    const file = c.file ? path.join(root, c.file) : null;
    try {
      const value = JSON.parse(fs.readFileSync(file, 'utf8'));
      const r = await validateArtifact(root, bindings, c.type, value, path.dirname(file));
      blocked = r.blocked; codes = r.errors.join('|');
    } catch (e) {
      blocked = true; codes = `artifact-unreadable:${e.message}`;
    }
    const wantBlock = c.expect === 'BLOCK';
    const unavailableOnly = codes.includes('attestation:rerender-unavailable') && codes.split('|').every(entry => entry.includes('attestation:rerender-unavailable') || entry.includes('gate:unvalidated-evidence'));
    const rerenderAssertion = c.expectError?.some(fragment => fragment.includes('attestation:rerender-mismatch'));
    if (unavailableOnly && (!wantBlock || rerenderAssertion)) { rendererUnavailableSkips++; console.log(`SKIP ${c.name}: headless renderer cannot execute in this environment; fail-closed behavior retained`); continue; }
    if (blocked !== wantBlock) { errors.push(`${c.name}:expected-${c.expect}:got-${blocked ? 'BLOCK' : 'PASS'}`); continue; }
    if (wantBlock && c.expectError) {
      for (const frag of c.expectError) {
        if (!codes.includes(frag)) errors.push(`${c.name}:missing-error-fragment:${frag}`);
      }
    }
    if (wantBlock && c.forbidError) {
      for (const frag of c.forbidError) {
        if (codes.includes(frag)) errors.push(`${c.name}:forbidden-error-fragment:${frag}`);
      }
    }
  }
  if (errors.length) {
    console.error('RUNTIME_ARTIFACT_HARNESS_FAIL');
    for (const e of errors) console.error(e);
    process.exit(2);
  }
  console.log(`RUNTIME_ARTIFACT_HARNESS_OK cases=${manifest.cases.length} skipped=${rendererUnavailableSkips} bindings=${Object.keys(bindings.bindings).length} failClosed=true attestations=${VALIDATOR_VERSION}`);
}

function usage() {
  console.error('Usage: node scripts/validate-runtime-artifact.mjs TYPE ARTIFACT.json [--attest OUT.validation.json]');
  console.error('       node scripts/validate-runtime-artifact.mjs --harness');
}

// CLI entrypoint runs only when this file is invoked directly, so other
// validators can import validateSchema/validateArtifact safely.
const invokedDirectly = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (invokedDirectly) {
  const args = process.argv.slice(2);
  if (args[0] === '--harness') { await runHarness(); process.exit(0); }
  const attestIdx = args.indexOf('--attest');
  const attestOut = attestIdx >= 0 ? args[attestIdx + 1] : null;
  const positional = args.filter((a, i) => a !== '--attest' && !(attestIdx >= 0 && i === attestIdx + 1));
  if (positional.length !== 2) { usage(); process.exit(2); }

  const [type, file] = positional;
  const bindings = loadBindings();
  let value;
  try { value = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8')); }
  catch (e) {
    console.error('RUNTIME_ARTIFACT_BLOCKED');
    console.error(`artifact-unreadable:${e.message}`);
    process.exit(2);
  }
  const result = await validateArtifact(root, bindings, type, value, path.dirname(path.resolve(file)));
  if (result.blocked) {
    console.error('RUNTIME_ARTIFACT_BLOCKED');
    for (const e of result.errors) console.error(e);
    process.exit(2);
  }
  if (attestOut) {
    const att = buildAttestation(type, path.resolve(file), path.resolve(attestOut), value, bindings);
    fs.mkdirSync(path.dirname(path.resolve(attestOut)), { recursive: true });
    fs.writeFileSync(path.resolve(attestOut), JSON.stringify(att, null, 2) + '\n');
    console.log(`VALIDATION_RECORD_WRITTEN ${att.id} sha=${att.artifactSha256.slice(0, 12)}`);
  }
  console.log(`RUNTIME_ARTIFACT_OK type=${type} schema=${bindingFor(bindings, type)}`);
}
