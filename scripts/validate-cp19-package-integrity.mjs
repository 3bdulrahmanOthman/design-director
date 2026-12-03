#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? '.');
const errors = [];
const fail = (m) => errors.push(m);
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const exists = (f) => fs.existsSync(path.join(root, f));

function typeMatches(v, t) {
  if (t === 'object') return v !== null && typeof v === 'object' && !Array.isArray(v);
  if (t === 'array') return Array.isArray(v);
  if (t === 'string') return typeof v === 'string';
  if (t === 'integer') return Number.isInteger(v);
  if (t === 'number') return typeof v === 'number' && Number.isFinite(v);
  if (t === 'boolean') return typeof v === 'boolean';
  if (t === 'null') return v === null;
  return true;
}
function resolveRef(ref) {
  if (!ref) return null;
  const clean = ref.replace(/^.*\//, '');
  const target = path.join(root, 'schemas', clean);
  return exists(`schemas/${clean}`) ? json(`schemas/${clean}`) : null;
}
function validateSchema(v, s, at = '$', seen = new Set()) {
  const out = [];
  if (s.$ref) {
    const rs = resolveRef(s.$ref);
    if (!rs) return [`${at}:unresolved-ref:${s.$ref}`];
    const key = `${s.$ref}:${at}`;
    if (!seen.has(key)) out.push(...validateSchema(v, rs, at, new Set([...seen, key])));
    return out;
  }
  const ts = Array.isArray(s.type) ? s.type : s.type ? [s.type] : [];
  if (ts.length && !ts.some((t) => typeMatches(v, t))) return [`${at}:type`];
  if (s.const !== undefined && JSON.stringify(v) !== JSON.stringify(s.const)) out.push(`${at}:const`);
  if (s.enum && !s.enum.some((x) => JSON.stringify(x) === JSON.stringify(v))) out.push(`${at}:enum`);
  if (typeof v === 'string') {
    if (s.minLength != null && v.length < s.minLength) out.push(`${at}:minLength`);
    if (s.maxLength != null && v.length > s.maxLength) out.push(`${at}:maxLength`);
  }
  if (typeof v === 'number') {
    if (s.minimum != null && v < s.minimum) out.push(`${at}:minimum`);
    if (s.maximum != null && v > s.maximum) out.push(`${at}:maximum`);
  }
  if (Array.isArray(v)) {
    if (s.minItems != null && v.length < s.minItems) out.push(`${at}:minItems`);
    if (s.maxItems != null && v.length > s.maxItems) out.push(`${at}:maxItems`);
    if (s.uniqueItems && new Set(v.map((x) => JSON.stringify(x))).size !== v.length) out.push(`${at}:uniqueItems`);
    if (s.items) v.forEach((x, i) => out.push(...validateSchema(x, s.items, `${at}[${i}]`, seen)));
  }
  if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
    for (const k of s.required ?? []) if (!(k in v)) out.push(`${at}:missing:${k}`);
    if (s.additionalProperties === false) for (const k of Object.keys(v)) if (!s.properties?.[k]) out.push(`${at}:unknown:${k}`);
    for (const [k, child] of Object.entries(s.properties ?? {})) if (k in v) out.push(...validateSchema(v[k], child, `${at}.${k}`, seen));
  }
  for (const sub of s.allOf ?? []) out.push(...validateSchema(v, sub, at, seen));
  return out;
}
function sameSet(a, b) {
  return [...new Set(a)].sort().join('|') === [...new Set(b)].sort().join('|');
}
function uniq(a) { return [...new Set(a)]; }

function systemizationErrors(pkg, label) {
  const outputPolicy = outputs[pkg.outputClass]?.systemization;
  const finalStatus = ['APPROVED', 'HANDOFF_READY'].includes(pkg.status);
  const out = [];
  const failSystemization = (reason) => out.push(`${label}:systemization:${reason}`);
  const hasRefs = (value) => Array.isArray(value) && value.length > 0 && value.every((x) => typeof x === 'string' && x.trim().length > 0);
  const designSystem = pkg.designSystem;

  if (!['REQUIRED', 'TASK_APPROPRIATE', 'NOT_REQUIRED'].includes(outputPolicy)) {
    failSystemization(`unknown-policy:${outputPolicy ?? 'missing'}`);
    return out;
  }
  if (!finalStatus || outputPolicy === 'NOT_REQUIRED') return out;

  if (!designSystem || typeof designSystem !== 'object' || Array.isArray(designSystem)) {
    failSystemization('missing-explicit-record');
    return out;
  }

  if (outputPolicy === 'REQUIRED') {
    if (designSystem.status !== 'APPROVED') failSystemization('required-status-must-be-APPROVED');
    if (typeof designSystem.documentRef !== 'string' || !designSystem.documentRef.trim()) failSystemization('required-document-ref');
    if (!hasRefs(designSystem.decisionRefs)) failSystemization('required-decision-refs');
    if (!hasRefs(designSystem.evidenceRefs)) failSystemization('required-evidence-refs');
    if (designSystem.status === 'NOT_APPLICABLE') failSystemization('required-cannot-be-NOT_APPLICABLE');
    return out;
  }

  if (designSystem.status === 'NOT_APPLICABLE') {
    if (typeof designSystem.applicabilityReason !== 'string' || !designSystem.applicabilityReason.trim()) {
      failSystemization('task-appropriate-not-applicable-needs-reason');
    }
    if (!hasRefs(designSystem.applicabilityEvidenceRefs)) {
      failSystemization('task-appropriate-not-applicable-needs-evidence');
    }
    return out;
  }

  if (!['COMPILED', 'APPROVED'].includes(designSystem.status)) {
    failSystemization('task-appropriate-needs-COMPILED-or-APPROVED-or-evidenced-NOT_APPLICABLE');
  }
  if (typeof designSystem.documentRef !== 'string' || !designSystem.documentRef.trim()) {
    failSystemization('task-appropriate-document-ref');
  }
  if (!hasRefs(designSystem.decisionRefs)) failSystemization('task-appropriate-decision-refs');
  return out;
}


for (const f of [
  'schemas/design-package.schema.json','schemas/coverage-record.schema.json','schemas/claim.schema.json','schemas/package-integrity.schema.json',
  'registries/output-classes.json','registries/package-integrity.json','qa/design-coverage.md','qa/claim-integrity.md','qa/final-design-package.md',
  'templates/design-package.json','templates/coverage-record.json','templates/claim.json','templates/package-integrity.json',
  'evals/fixtures/package/cp19/systemization-cases.json'
]) if (!exists(f)) fail(`missing:${f}`);

const packageSchema = json('schemas/design-package.schema.json');
const coverageSchema = json('schemas/coverage-record.schema.json');
const claimSchema = json('schemas/claim.schema.json');
const integritySchema = json('schemas/package-integrity.schema.json');
const outputs = json('registries/output-classes.json').classes;
const policy = json('registries/package-integrity.json');
const cp18Policy = json('registries/judge-policy.json');

for (const [cls, rec] of Object.entries(outputs)) {
  if (!['REQUIRED', 'TASK_APPROPRIATE', 'NOT_REQUIRED'].includes(rec.systemization)) fail(`output-class:${cls}:invalid-systemization-policy`);
  const p = policy.outputClasses[cls];
  if (!p) fail(`policy:missing-output-class:${cls}`);
  else {
    if (!Array.isArray(p.requiredQa) || p.requiredQa.length < 1) fail(`policy:${cls}:requiredQa`);
    if (!policy.coverageProfiles[p.coverageProfileId]) fail(`policy:${cls}:coverageProfile:${p.coverageProfileId}`);
    if (p.degradedFinalPolicy !== 'BLOCK_BY_DEFAULT') fail(`policy:${cls}:degraded-policy`);
  }
}

const packageFiles = [
  'templates/design-package.json',
  'evals/fixtures/package/cp19/valid-package.json',
  'evals/fixtures/package/cp19/invalid-incomplete-coverage.json',
  'evals/fixtures/package/cp19/invalid-unproven-fact.json',
  'evals/fixtures/package/cp19/invalid-pass-missing-gate.json',
  'evals/fixtures/package/cp19/invalid-artifact.json',
  'evals/fixtures/handoff/cp9/design-package-ready.json',
  ...fs.readdirSync(path.join(root, 'evals/fixtures/handoff/cp9')).filter((f) => f.endsWith('-package.json')).map((f) => `evals/fixtures/handoff/cp9/${f}`)
];
for (const f of packageFiles) {
  let p;
  try { p = json(f); } catch (e) { fail(`${f}:json:${e.message}`); continue; }
  for (const e of validateSchema(p, packageSchema)) fail(`${f}:schema:${e}`);
}


const systemizationFixtures = json('evals/fixtures/package/cp19/systemization-cases.json');
for (const item of systemizationFixtures.cases) {
  const actual = systemizationErrors(item.package, `systemization-fixture:${item.id}`);
  const passed = actual.length === 0;
  if (item.expected === 'PASS' && !passed) fail(`systemization-fixture:${item.id}:unexpected-block:${actual.join(',')}`);
  if (item.expected === 'BLOCK' && passed) fail(`systemization-fixture:${item.id}:unexpected-pass`);
  if (!['PASS', 'BLOCK'].includes(item.expected)) fail(`systemization-fixture:${item.id}:invalid-expectation`);
}
if (systemizationFixtures.cases.length < 8) fail('systemization-fixtures:insufficient-coverage');

function recompute(pkg, label) {
  const cls = pkg.outputClass;
  const classPolicy = policy.outputClasses[cls];
  if (!classPolicy) return { valid: false, requiredQa: [], coverage: false, claims: false, artifacts: false, gates: false, evaluation: false, delivery: false };

  const requiredQa = classPolicy.requiredQa;
  const qaPassed = requiredQa.filter((key) => pkg.qa?.[key]?.status === 'PASS' && (pkg.qa[key].findings ?? []).every((f) => !['MAJOR', 'CRITICAL'].includes(f.severity) || f.status === 'RESOLVED' || f.status === 'ACCEPTED_EXCEPTION'));
  const qaOk = sameSet(qaPassed, requiredQa) && pkg.qa?.decision === 'PASS';

  const profile = policy.coverageProfiles[classPolicy.coverageProfileId];
  const coverage = pkg.coverage;
  const artifactIds = new Set((pkg.artifacts ?? []).map((a) => a.id));
  const surfaces = coverage?.surfaces ?? [];
  const surfaceIds = surfaces.map((s) => s.surfaceId);
  const requiredSurfaceIds = profile?.requiredSurfaceIds ?? [];
  const coverageOk = coverage?.status === 'PASS' && coverage?.outputClass === cls && coverage?.profileId === classPolicy.coverageProfileId &&
    sameSet(surfaceIds, requiredSurfaceIds) && requiredSurfaceIds.every((id) => {
      const s = surfaces.find((x) => x.surfaceId === id);
      return s?.required === true && s.status === 'PASS' && s.artifactRefs?.length > 0 && s.evidenceRefs?.length > 0 && s.artifactRefs.every((id) => artifactIds.has(id));
    });

  const claims = pkg.claims ?? [];
  const claimIds = claims.map((c) => c.id);
  const claimSchemaOk = claims.every((c) => validateSchema(c, claimSchema).length === 0);
  const claimsOk = claimSchemaOk && new Set(claimIds).size === claimIds.length && claims.every((c) => {
    if (c.artifactRefs.some((id) => !artifactIds.has(id))) return false;
    if (c.kind === 'FACTUAL') return c.evidenceRefs.length > 0 && c.provenance.mode !== 'EXPLICIT_NONE' && c.provenance.refs.length > 0 && c.presentation.presentedAsFact === true;
    if (c.kind === 'REFERENCE') return c.provenance.refs.length > 0 && c.provenance.mode !== 'EXPLICIT_NONE' && c.presentation.presentedAsFact === false;
    return c.presentation.presentedAsFact === false && typeof c.presentation.label === 'string' && c.presentation.label.trim().length > 0;
  });

  const finalStatus = ['APPROVED', 'HANDOFF_READY'].includes(pkg.status);
  const systemization = systemizationErrors(pkg, label);
  for (const issue of systemization) fail(issue);
  const systemizationOk = systemization.length === 0;
  const artifacts = pkg.artifacts ?? [];
  const artifactsOk = artifacts.length > 0 && artifacts.every((a) => a.status === 'APPROVED' && a.evidenceRefs?.length > 0 && typeof a.id === 'string' && a.id.length > 0);

  const requiredGates = pkg.integrity?.gates?.requiredGateIds ?? [];
  const checks = pkg.integrity?.gates?.checks ?? [];
  const gatesOk = requiredGates.length > 0 && requiredGates.every((id) => {
    const c = checks.find((x) => x.gateId === id);
    if (!c || c.status !== 'APPROVED' || c.evidenceRefs?.length < 1) return false;
    if (c.humanRequired === true) return ['USER', 'HOST_POLICY'].includes(c.approvalSource) && typeof c.authorityContextHash === 'string' && c.authorityContextHash.length > 0;
    return c.approvalSource === null || c.approvalSource === 'SYSTEM' || c.approvalSource === 'HOST_POLICY' || c.approvalSource === 'USER';
  });

  const requiredLenses = outputs[cls].requiredJudgeLenses;
  const evalRec = pkg.integrity?.evaluation;
  const evaluationOk = evalRec?.status === 'PASS' && evalRec.decision === 'PASS' && sameSet(evalRec.requiredJudgeLenses ?? [], requiredLenses) &&
    evalRec.judgeResultIds?.length >= requiredLenses.length && new Set(evalRec.judgeResultIds).size === evalRec.judgeResultIds.length &&
    evalRec.calibrationRefs?.length >= (cp18Policy.calibration?.minCases ?? 4);

  const deliveryOk = pkg.integrity?.delivery?.finalDeliverableEligible === true && pkg.integrity?.delivery?.degraded === false;
  const handoffOk = pkg.status !== 'HANDOFF_READY' || (pkg.handoff?.status === 'READY' && pkg.handoff?.implementation?.status === 'READY');

  const recomputed = {
    requiredQa: qaOk,
    systemization: systemizationOk,
    coverage: coverageOk,
    claims: claimsOk,
    artifacts: artifactsOk,
    gates: gatesOk,
    evaluation: evaluationOk,
    delivery: !finalStatus || deliveryOk,
    handoff: handoffOk
  };
  const finalOk = !finalStatus || Object.values(recomputed).every(Boolean);

  const declared = pkg.integrity;
  if (declared?.packageId !== pkg.id) fail(`${label}:integrity-package-binding`);
  if (declared?.outputClass !== pkg.outputClass) fail(`${label}:integrity-output-class-binding`);
  const expectedSection = (ok) => ok ? 'PASS' : 'BLOCK';
  const sectionPairs = [
    ['requiredQa', requiredQaOkValue(qaOk)], ['coverage', coverageOk], ['claims', claimsOk], ['artifacts', artifactsOk], ['gates', gatesOk], ['evaluation', evaluationOk]
  ];
  for (const [k, ok] of sectionPairs) if (declared?.[k]?.status !== expectedSection(ok)) fail(`${label}:integrity-${k}-status-drift`);
  if (declared?.status !== expectedSection(finalOk)) fail(`${label}:integrity-status-drift`);
  if (!sameSet(declared?.requiredQa?.required ?? [], requiredQa)) fail(`${label}:integrity-required-qa-drift`);
  if (!sameSet(declared?.coverage?.requiredSurfaceIds ?? [], requiredSurfaceIds)) fail(`${label}:integrity-required-surfaces-drift`);
  if (!sameSet(declared?.evaluation?.requiredJudgeLenses ?? [], requiredLenses)) fail(`${label}:integrity-required-lenses-drift`);
  if (!sameSet(declared?.artifacts?.checkedArtifactIds ?? [], artifacts.map((a) => a.id))) fail(`${label}:integrity-artifacts-drift`);
  if (!sameSet(declared?.claims?.claimIds ?? [], claimIds)) fail(`${label}:integrity-claims-drift`);
  if (declared?.delivery?.finalDeliverableEligible !== (pkg.status === 'APPROVED' || pkg.status === 'HANDOFF_READY')) fail(`${label}:integrity-delivery-status-drift`);

  if (finalStatus && !finalOk) fail(`${label}:FINAL_STATUS_BLOCKED:${Object.entries(recomputed).filter(([, ok]) => !ok).map(([k]) => k).join(',')}`);
  return { ...recomputed, finalOk };
}
function requiredQaOkValue(v) { return v; }

// Valid fixture must pass; all negative fixtures must be rejected at final status.
const valid = recompute(json('evals/fixtures/package/cp19/valid-package.json'), 'valid-package');
if (!Object.values(valid).every(Boolean)) fail(`valid-package:rejected:${JSON.stringify(valid)}`);
for (const f of ['invalid-incomplete-coverage.json','invalid-unproven-fact.json','invalid-pass-missing-gate.json','invalid-artifact.json']) {
  const pkg = json(`evals/fixtures/package/cp19/${f}`);
  const before = errors.length;
  recompute(pkg, `negative-${f}`);
  const added = errors.slice(before);
  const blocked = added.filter((x) => x.includes('FINAL_STATUS_BLOCKED'));
  if (blocked.length !== 1) fail(`negative-fixture:${f}:not-blocked`);
  errors.splice(before, added.length); // Negative fixtures intentionally carry stale PASS declarations; those drift errors are expected.
}

// Template is intentionally non-final and may remain BLOCKed.
const template = json('templates/design-package.json');
const tv = validateSchema(template, packageSchema); if (tv.length) tv.forEach((e) => fail(`template:schema:${e}`));

for (const docTerm of ['output-class','required QA','required surface','artifact reference','APPROVED','HANDOFF_READY']) if (!read('qa/design-coverage.md').toLowerCase().includes(docTerm.toLowerCase())) fail(`coverage-doc:${docTerm}`);
for (const docTerm of ['FACTUAL','ILLUSTRATIVE','PLACEHOLDER','REFERENCE','provenance','factual-looking']) if (!read('qa/claim-integrity.md').toLowerCase().includes(docTerm.toLowerCase())) fail(`claim-doc:${docTerm}`);
for (const docTerm of ['integrity','coverage','claim provenance','required approval gates','recomputes']) if (!read('qa/final-design-package.md').toLowerCase().includes(docTerm.toLowerCase())) fail(`final-package-doc:${docTerm}`);

const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const term of ['CP19','Coverage + Truth + Package Integrity','schemas/coverage-record.schema.json','schemas/claim.schema.json','schemas/package-integrity.schema.json','package-integrity.json']) if (!arch.includes(term)) fail(`architecture:${term}`);
const skill = read('SKILL.md').toLowerCase();
for (const term of ['package integrity','output-class coverage','claim provenance','required gate status']) if (!skill.includes(term)) fail(`skill:${term}`);
const map = json('evals/checkpoints/canonical-map.json');
const cp19 = map.checkpoints.find((x) => x.id === 'CP19');
if (!cp19 || cp19.name !== 'Coverage + Truth + Package Integrity') fail('checkpoint-map:CP19');
for (const f of ['CP19.md','CP19/SPEC.md','CP19/EVAL.md','CP19/RESULT.md','CP19/DECISIONS.md']) if (!exists(`evals/checkpoints/${f}`)) fail(`checkpoint:${f}`);

if (errors.length) {
  console.error('CP19_PACKAGE_INTEGRITY_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log('NEGATIVE_INCOMPLETE_COVERAGE_BLOCK=PASS');
console.log('NEGATIVE_UNPROVEN_FACT_BLOCK=PASS');
console.log('NEGATIVE_MISSING_GATE_BLOCK=PASS');
console.log('NEGATIVE_INVALID_ARTIFACT_BLOCK=PASS');
console.log(`CP19_PACKAGE_INTEGRITY_OK outputClasses=${Object.keys(outputs).length} coverage=ENFORCED truth=ENFORCED qaGateEvaluation=BOUND finalStatus=FAIL_CLOSED`);
