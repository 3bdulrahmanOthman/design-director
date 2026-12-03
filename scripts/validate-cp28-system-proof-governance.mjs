#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? '.');
const errors = [];
const fail = (m) => errors.push(m);
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const exists = (f) => fs.existsSync(path.join(root, f));

function validateSchema(value, rule, at = '$') {
  const out = [];
  const types = Array.isArray(rule.type) ? rule.type : rule.type ? [rule.type] : [];
  const matches = (type) => ({
    object: value !== null && typeof value === 'object' && !Array.isArray(value),
    array: Array.isArray(value), string: typeof value === 'string',
    integer: Number.isInteger(value), number: typeof value === 'number' && Number.isFinite(value),
    boolean: typeof value === 'boolean', null: value === null
  }[type] ?? true);
  if (types.length && !types.some(matches)) return [`${at}:type`];
  if (rule.const !== undefined && JSON.stringify(value) !== JSON.stringify(rule.const)) out.push(`${at}:const`);
  if (rule.enum && !rule.enum.some(x => JSON.stringify(x) === JSON.stringify(value))) out.push(`${at}:enum`);
  if (typeof value === 'string') {
    if (rule.minLength != null && value.length < rule.minLength) out.push(`${at}:minLength`);
    if (rule.pattern && !(new RegExp(rule.pattern).test(value))) out.push(`${at}:pattern`);
  }
  if (Array.isArray(value)) {
    if (rule.minItems != null && value.length < rule.minItems) out.push(`${at}:minItems`);
    if (rule.uniqueItems && new Set(value.map(x => JSON.stringify(x))).size !== value.length) out.push(`${at}:uniqueItems`);
    if (rule.items) value.forEach((x, i) => out.push(...validateSchema(x, rule.items, `${at}[${i}]`)));
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const key of rule.required ?? []) if (!(key in value)) out.push(`${at}:missing:${key}`);
    if (rule.additionalProperties === false) for (const key of Object.keys(value)) if (!(key in (rule.properties ?? {}))) out.push(`${at}:unknown:${key}`);
    for (const [key, child] of Object.entries(rule.properties ?? {})) if (key in value) out.push(...validateSchema(value[key], child, `${at}.${key}`));
  }
  return out;
}


const semver = (v) => String(v).split('.').map(Number);
const cmp = (a, b) => { const x = semver(a), y = semver(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1; return 0; };
const dups = (xs) => [...new Set(xs.filter((x, i) => xs.indexOf(x) !== i))];
const OK_REVIEW = 'PASS';

function validateProof(p, ds, attestationSchema) {
  const out = [];
  for (const d of dups(p.requirements.map(r => r.id))) out.push(`proof:duplicate-requirement:${d}`);
  for (const d of dups(p.proofItems.map(r => r.id))) out.push(`proof:duplicate-item:${d}`);
  const reqById = new Map(p.requirements.map(r => [r.id, r]));
  const tokens = new Map((ds?.tokenContract?.tokens ?? []).map(t => [t.id, t]));
  const comps = new Map((ds?.componentContracts ?? []).map(c => [c.id, c]));
  const pats = new Map((ds?.patternContracts ?? []).map(c => [c.id, c]));
  const themes = ds?.tokenContract?.axes?.theme ?? [];
  if (ds?.version && p.systemRef.version !== ds.version.current) out.push('proof:stale-system-version');
  // Traceability from requirements to the system.
  if (ds) for (const r of p.requirements) {
    if (r.targetKind === 'TOKEN' && !tokens.has(r.targetId)) out.push(`proof:requirement-target-unresolved:${r.id}`);
    if (r.targetKind === 'COMPONENT' && !comps.has(r.targetId)) out.push(`proof:requirement-target-unresolved:${r.id}`);
    if (r.targetKind === 'PATTERN' && !pats.has(r.targetId)) out.push(`proof:requirement-target-unresolved:${r.id}`);
    if (r.targetKind === 'THEME' && !themes.includes(r.targetId)) out.push(`proof:requirement-target-unresolved:${r.id}`);
  }
  const provenBy = new Map();
  for (const it of p.proofItems) {
    for (const id of it.requirementIds) if (!reqById.has(id)) out.push(`proof:item-requirement-unknown:${it.id}:${id}`);
    for (const t of it.tokensExercised) if (ds && !tokens.has(t)) out.push(`proof:token-unresolved:${it.id}:${t}`);
    for (const e of validateSchema(it.attestation, attestationSchema)) out.push(`proof:attestation-invalid:${it.id}:${e}`);
    if (it.attestation && it.attestation.renderedSha256 !== it.renderedSha256) out.push(`proof:sha-mismatch:${it.id}`);
    if (it.attestation?.viewport && (it.attestation.viewport.width !== it.context.viewport.width || it.attestation.viewport.height !== it.context.viewport.height)) out.push(`proof:viewport-mismatch:${it.id}`);
    if (ds && it.context.theme && themes.length && !themes.includes(it.context.theme)) out.push(`proof:theme-undeclared:${it.id}`);
    if (it.result === 'PROVEN') {
      if (it.reviewRefs.some(r => r.disposition === 'BLOCKED')) out.push(`proof:proven-with-blocked-review:${it.id}`);
      if (!it.reviewRefs.some(r => r.disposition === OK_REVIEW)) out.push(`proof:proven-without-review:${it.id}`);
      for (const id of it.requirementIds) provenBy.set(id, [...(provenBy.get(id) ?? []), it]);
    }
  }
  // Required coverage: proof only counts from rendered, reviewed items, never from structural evidence.
  const uncovered = [];
  for (const r of p.requirements) {
    if (!r.required) continue;
    const items = provenBy.get(r.id) ?? [];
    if (!items.length) { uncovered.push(r.id); continue; }
    if (r.targetKind === 'COMPONENT' && comps.has(r.targetId)) {
      const states = new Set(items.flatMap(i => i.context.states));
      for (const s of comps.get(r.targetId).states) if (!states.has(s)) { uncovered.push(r.id); out.push(`proof:state-not-proven:${r.id}:${s}`); }
    }
    if (r.targetKind === 'TOKEN' && !items.some(i => i.tokensExercised.includes(r.targetId))) { uncovered.push(r.id); out.push(`proof:token-not-exercised:${r.id}`); }
  }
  if (ds) {
    for (const c of comps.keys()) if (!p.requirements.some(r => r.targetKind === 'COMPONENT' && r.targetId === c)) out.push(`proof:component-without-requirement:${c}`);
    for (const c of pats.keys()) if (!p.requirements.some(r => r.targetKind === 'PATTERN' && r.targetId === c)) out.push(`proof:pattern-without-requirement:${c}`);
    for (const t of themes) if (!p.requirements.some(r => r.targetKind === 'THEME' && r.targetId === t)) out.push(`proof:theme-without-requirement:${t}`);
  }
  if (p.disposition === 'PROVEN' && uncovered.length) out.push(`proof:proven-with-uncovered:${[...new Set(uncovered)].join('|')}`);
  if (p.disposition === 'PROVEN' && !p.proofItems.length) out.push('proof:proven-without-items');
  if (p.disposition === 'PROVEN' && p.proofItems.some(i => i.result === 'FAILED')) out.push('proof:proven-with-failed-item');
  if (p.disposition !== 'PROVEN' && !p.limitations.length) out.push('proof:partial-without-limitations');
  return out;
}

function validateGovernance(g, ds, proof) {
  const out = [];
  const cur = g.version.current;
  const hist = g.changeHistory;
  for (let i = 1; i < hist.length; i++) {
    if (cmp(hist[i].version, hist[i - 1].version) <= 0) out.push(`governance:history-not-increasing:${hist[i].version}`);
    if (hist[i].change === 'BREAKING' && semver(hist[i].version)[0] <= semver(hist[i - 1].version)[0]) out.push(`governance:breaking-without-major:${hist[i].version}`);
    if (hist[i].change === 'ADDITIVE' && !(semver(hist[i].version)[0] === semver(hist[i - 1].version)[0] && semver(hist[i].version)[1] > semver(hist[i - 1].version)[1])) out.push(`governance:additive-without-minor:${hist[i].version}`);
  }
  for (const h of hist) if (h.change === 'BREAKING' && !h.approvalRef) out.push(`governance:breaking-without-approval:${h.version}`);
  if (hist.at(-1).version !== cur) out.push('governance:history-current-mismatch');
  if (ds?.version && ds.version.current !== cur) out.push('governance:system-version-mismatch');
  if (g.version.status === 'APPROVED') {
    if (g.approval.status !== 'APPROVED' || !g.approval.ref) out.push('governance:approved-without-approval');
    if (!proof) out.push('governance:approved-without-proof');
    else {
      if (g.proofRef.proofId !== proof.id) out.push('governance:proof-ref-mismatch');
      if (proof.disposition !== 'PROVEN') out.push('governance:approved-without-proven-system');
      if (proof.systemRef.version !== cur || g.proofRef.version !== cur) out.push('governance:proof-version-stale');
    }
  }
  const ids = new Set([...(ds?.tokenContract?.tokens ?? []), ...(ds?.componentContracts ?? []), ...(ds?.patternContracts ?? [])].map(x => x.id));
  const removed = new Set(ds?.version?.removedIds ?? []);
  for (const d of dups(g.deprecations.map(x => x.id))) out.push(`governance:duplicate-deprecation:${d}`);
  for (const d of dups(g.migrations.map(x => x.id))) out.push(`governance:duplicate-migration:${d}`);
  const migById = new Map(g.migrations.map(m => [m.id, m]));
  for (const m of g.migrations) {
    if (cmp(m.sourceVersion, m.targetVersion) >= 0) out.push(`migration:target-not-newer:${m.id}`);
    if (!m.steps.length) out.push(`migration:without-steps:${m.id}`);
    if (!m.consumers.length) out.push(`migration:without-consumers:${m.id}`);
    if (m.approval.status === 'APPROVED' && !m.approval.ref) out.push(`migration:approval-without-ref:${m.id}`);
  }
  const deprecatedTargets = new Map();
  for (const d of g.deprecations) {
    deprecatedTargets.set(d.targetId, d);
    if (cmp(d.deprecatedIn, cur) > 0) out.push(`deprecation:from-future:${d.id}`);
    if (d.removeIn && cmp(d.removeIn, d.deprecatedIn) <= 0) out.push(`deprecation:remove-not-after-deprecation:${d.id}`);
    if (d.replacementId && ds && !ids.has(d.replacementId)) out.push(`deprecation:replacement-unresolved:${d.id}`);
    if (d.replacementId === d.targetId) out.push(`deprecation:self-replacement:${d.id}`);
    if (ds && !ids.has(d.targetId) && !removed.has(d.targetId)) out.push(`deprecation:target-unknown:${d.id}`);
    if (d.consumerImpact.severity !== 'NONE') {
      if (!d.consumerImpact.consumers.length) out.push(`deprecation:impact-without-consumers:${d.id}`);
      const m = d.migrationId ? migById.get(d.migrationId) : null;
      if (!m) out.push(`deprecation:migration-missing:${d.id}`);
      else {
        if (d.removeIn && cmp(m.targetVersion, d.removeIn) < 0) out.push(`deprecation:migration-ends-before-removal:${d.id}`);
        for (const c of d.consumerImpact.consumers) if (!m.consumers.includes(c)) out.push(`deprecation:migration-misses-consumer:${d.id}:${c}`);
        if (d.consumerImpact.severity === 'HIGH' && m.approval.status !== 'APPROVED') out.push(`deprecation:high-impact-migration-unapproved:${d.id}`);
      }
    }
    if (d.removeIn && cmp(d.removeIn, cur) <= 0 && ds && ids.has(d.targetId)) out.push(`deprecation:removal-due-but-present:${d.id}`);
  }
  // Compatibility.
  for (const c of g.compatibility) {
    if (c.supportedThrough && cmp(c.supportedThrough, c.supportedFrom) < 0) out.push(`compatibility:range-inverted:${c.consumer}`);
  }
  const latest = hist.at(-1);
  if (latest.change === 'BREAKING') {
    for (const c of g.compatibility) {
      if (c.status !== 'SUPPORTED') continue;
      const covers = cmp(c.supportedFrom, cur) <= 0 && (!c.supportedThrough || cmp(c.supportedThrough, cur) >= 0);
      if (covers && !g.migrations.some(m => m.targetVersion === cur && m.consumers.includes(c.consumer))) out.push(`compatibility:breaking-without-migration:${c.consumer}`);
    }
  }
  // Consumer usage of stale, deprecated, or removed contracts.
  for (const u of g.consumerUsages) {
    const dep = deprecatedTargets.get(u.targetId);
    if (removed.has(u.targetId) || (ds && !ids.has(u.targetId) && !dep)) out.push(`usage:removed-target:${u.id}`);
    if (dep) {
      const m = dep.migrationId ? migById.get(dep.migrationId) : null;
      const managed = (m && m.consumers.includes(u.consumer)) || g.driftFindings.some(f => f.subjectRef === u.id && f.status === 'OPEN');
      if (!managed) out.push(`usage:deprecated-unmanaged:${u.id}`);
    }
    const compat = g.compatibility.find(c => c.consumer === u.consumer);
    if (compat && cmp(u.pinnedVersion, compat.supportedFrom) < 0) out.push(`usage:stale-version:${u.id}`);
    if (g.version.status === 'RETIRED') out.push(`usage:of-retired-system:${u.id}`);
  }
  // Drift classification extends qa/drift.md; it is not a second drift engine.
  for (const d of dups(g.driftFindings.map(x => x.id))) out.push(`drift:duplicate-id:${d}`);
  for (const f of g.driftFindings) {
    if (f.class === 'APPROVED_CHANGE' && !f.approvalRef) out.push(`drift:approved-without-approval:${f.id}`);
    if (f.class === 'INTENTIONAL_EVOLUTION' && !hist.some(h => h.version === f.historyVersion)) out.push(`drift:evolution-without-history:${f.id}`);
    if (['IMPLEMENTATION_DEFECT', 'UNRESOLVED_DRIFT'].includes(f.class) && f.approvalRef) out.push(`drift:defect-with-approval:${f.id}`);
    if (!f.evidenceRef) out.push(`drift:without-evidence:${f.id}`);
    if (f.class === 'UNRESOLVED_DRIFT' && f.status === 'CLOSED') out.push(`drift:unresolved-closed:${f.id}`);
  }
  const openProblems = g.driftFindings.some(f => f.status === 'OPEN' && ['IMPLEMENTATION_DEFECT', 'UNRESOLVED_DRIFT'].includes(f.class));
  if (g.disposition === 'GOVERNED' && openProblems) out.push('governance:governed-with-open-drift');
  if (g.disposition === 'GOVERNED' && g.consumerUsages.some(u => deprecatedTargets.has(u.targetId) && g.deprecations.find(d => d.targetId === u.targetId).consumerImpact.severity === 'HIGH' && !migById.get(g.deprecations.find(d => d.targetId === u.targetId).migrationId)?.consumers.includes(u.consumer))) out.push('governance:governed-with-unmigrated-usage');
  return out;
}

function validateBundle(b, schemas) {
  const out = [];
  let sOk = true;
  for (const [k, sch] of [['proof', schemas.proof], ['governance', schemas.gov]]) {
    if (!b[k]) continue;
    const e = validateSchema(b[k], sch).map(x => `schema.${k}${x.replace(/^\$/, '')}`);
    out.push(...e); if (e.length) sOk = false;
  }
  if (!sOk) return out;
  if (b.proof) out.push(...validateProof(b.proof, b.designSystem, schemas.attestation));
  if (b.governance) out.push(...validateGovernance(b.governance, b.designSystem, b.proof));
  return out;
}

const required = [
  'schemas/system-proof.schema.json',
  'schemas/system-governance.schema.json',
  'templates/system-proof.json',
  'templates/system-governance.json',
  'scripts/validate-cp28-system-proof-governance.mjs',
  'evals/checkpoints/CP28.md',
  'evals/checkpoints/CP28/SPEC.md',
  'evals/checkpoints/CP28/EVAL.md',
  'evals/checkpoints/CP28/RESULT.md',
  'evals/checkpoints/CP28/DECISIONS.md',
  'evals/fixtures/system-proof-governance/README.md',
  'evals/fixtures/system-proof-governance/expectations.json'
];
for (const f of required) if (!exists(f)) fail(`missing:${f}`);
if (errors.length) finish();

const schemas = { proof: json('schemas/system-proof.schema.json'), gov: json('schemas/system-governance.schema.json'), attestation: json('schemas/render-attestation.schema.json') };
for (const [n, sch] of [['proof', schemas.proof], ['governance', schemas.gov]]) {
  const t = json(`templates/system-${n}.json`);
  for (const e of validateSchema(t, sch)) fail(`template:${n}:schema:${e}`);
  for (const k of sch.required) if (!(k in t)) fail(`template:${n}:missing:${k}`);
  const walk = (node, at) => { if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) { if (/figma|storybook|mcp|github|npm|sketch/i.test(k)) fail(`separation:provider-name:${n}:${at}.${k}`); walk(v, `${at}.${k}`); } };
  walk(sch, '$');
}
// Render attestation machinery stays intact and is reused, not forked.
for (const k of ['sourceSha256', 'renderedSha256', 'renderer', 'renderedAt']) if (!schemas.attestation.required.includes(k)) fail(`render-attestation:must-retain:${k}`);
if (schemas.proof.properties.structuralEvidence.items.properties.kind.enum.includes('RENDERED')) fail('proof:structural-evidence-must-not-be-rendered');

const fixtureRoot = 'evals/fixtures/system-proof-governance';
const expectations = json(`${fixtureRoot}/expectations.json`);
const dirFiles = (d) => exists(`${fixtureRoot}/${d}`) ? fs.readdirSync(path.join(root, fixtureRoot, d)).filter(f => f.endsWith('.json')).sort() : [];
const valid = dirFiles('valid');
const invalid = dirFiles('invalid');
for (const m of ['proven-and-governed', 'partial-proof', 'deprecation-with-migration', 'drift-classified']) if (!valid.includes(`${m}.json`)) fail(`fixtures:missing-valid:${m}`);
for (const f of valid) for (const e of validateBundle(json(`${fixtureRoot}/valid/${f}`), schemas)) fail(`valid:${f}:${e}`);
for (const f of invalid) {
  const expected = expectations.invalid?.[f];
  if (!expected) { fail(`invalid:${f}:no-expectation`); continue; }
  const found = validateBundle(json(`${fixtureRoot}/invalid/${f}`), schemas);
  if (!found.some(c => c.startsWith(expected))) fail(`invalid:${f}:expected-${expected}:found-[${found.join(',')}]`);
}
for (const f of Object.keys(expectations.invalid ?? {})) if (!invalid.includes(f)) fail(`expectations:missing-fixture:${f}`);
const declared = Object.values(expectations.invalid ?? {});
for (const c of ['proof:proven-with-uncovered', 'proof:proven-without-items', 'proof:sha-mismatch', 'proof:attestation-invalid', 'proof:state-not-proven', 'proof:token-not-exercised', 'proof:proven-with-blocked-review', 'proof:proven-without-review', 'proof:stale-system-version', 'proof:component-without-requirement', 'proof:theme-without-requirement', 'proof:requirement-target-unresolved', 'proof:viewport-mismatch', 'governance:approved-without-proof', 'governance:approved-without-proven-system', 'governance:proof-version-stale', 'governance:breaking-without-major', 'governance:breaking-without-approval', 'governance:history-current-mismatch', 'deprecation:migration-missing', 'deprecation:migration-misses-consumer', 'deprecation:migration-ends-before-removal', 'deprecation:high-impact-migration-unapproved', 'deprecation:removal-due-but-present', 'deprecation:replacement-unresolved', 'compatibility:breaking-without-migration', 'usage:deprecated-unmanaged', 'usage:removed-target', 'usage:stale-version', 'drift:approved-without-approval', 'drift:evolution-without-history', 'drift:defect-with-approval', 'governance:governed-with-open-drift', 'migration:target-not-newer', 'schema.proof.structuralEvidence[0].kind:enum']) {
  if (!declared.includes(c)) fail(`expectations:uncovered-rule:${c}`);
}

const guidance = read('qa/design-system.md');
for (const phrase of ['schemas/system-proof.schema.json', 'schemas/system-governance.schema.json', 'validate-cp28-system-proof-governance.mjs', 'render-attestation', 'Schema validation', 'qa/drift.md', 'qa/whole-page-review.md', 'qa/craft-floor.md', 'package-integrity']) if (!guidance.includes(phrase)) fail(`guidance:missing:${phrase}`);
if (!read('qa/drift.md').includes('System Governance')) fail('drift-doc:not-extended');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const phrase of ['System Proof and Governance', 'CP28', 'schemas/system-proof.schema.json']) if (!arch.includes(phrase)) fail(`architecture:not-wired:${phrase}`);
const program = json('schemas/design-program.schema.json');
for (const k of ['systemProofId', 'systemGovernanceId']) { if (!program.properties?.[k]) fail(`design-program:${k}-missing`); if (program.required?.includes(k)) fail(`design-program:${k}-must-be-optional`); }
const map = json('evals/checkpoints/canonical-map.json');
if (!map.checkpoints.some(x => x.id === 'CP28')) fail('checkpoint-map:CP28-missing');
if (!json('evals/fixtures/manifest.json').classes?.['system-proof-governance']) fail('isolation-manifest:class');
if (read('SKILL.md').split('\n').length > 500) fail('skill:grew-unexpectedly');

finish();
function finish() {
  if (errors.length) {
    console.error('CP28_SYSTEM_PROOF_GOVERNANCE_VALIDATION=FAIL');
    for (const e of errors) console.error(`- ${e}`);
    process.exit(2);
  }
  console.log('CP28_SYSTEM_PROOF_GOVERNANCE_VALIDATION=PASS');
  console.log(`System proof coverage, rendered-evidence linking, version lifecycle, compatibility, deprecation, migration, and drift classification rules, fixtures (valid=${valid.length} invalid=${invalid.length}), and CP28 wiring verified.`);
}
