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


const FINAL = ['APPROVED', 'HANDOFF_READY'];

function validateBinding(b) {
  const out = [];
  const pkg = b.package;
  const ds = pkg.designSystem ?? {};
  const ver = ds.systemVersion ?? null;
  const proofRef = ds.systemProofRef ?? null;
  const govRef = ds.systemGovernanceRef ?? null;
  const proof = b.proof;
  const gov = b.governance;
  const bound = ver || proofRef || govRef;
  if (!bound) return out;
  if (ds.status === 'NOT_APPLICABLE' || !ds.status) out.push('binding:on-not-applicable');
  if ((proofRef || govRef) && !ver) out.push('binding:ref-without-version');
  if (proofRef) {
    if (!proof || proof.id !== proofRef) out.push('binding:proof-unresolved');
    else if (ver && proof.systemRef.version !== ver) out.push('binding:proof-version-mismatch');
  }
  if (govRef) {
    if (!gov || gov.id !== govRef) out.push('binding:governance-unresolved');
    else {
      if (ver && gov.version.current !== ver) out.push('binding:governance-version-mismatch');
      if (gov.version.status === 'RETIRED') out.push('binding:retired-system');
      if (proofRef && gov.proofRef.proofId !== proofRef) out.push('binding:governance-proof-mismatch');
    }
  }
  if (ds.status === 'APPROVED' && ver) {
    if (!proofRef) out.push('binding:approved-without-proof');
    else if (proof && proof.id === proofRef && proof.disposition !== 'PROVEN') out.push('binding:approved-with-unproven-system');
  }
  if (FINAL.includes(pkg.status) && ver) {
    if (!govRef) out.push('binding:final-without-governance');
    else if (gov && gov.id === govRef) {
      if (gov.version.status === 'DRAFT') out.push('binding:final-with-draft-system');
      if (gov.version.status === 'DEPRECATED') out.push('binding:final-with-deprecated-system');
      if (gov.disposition !== 'GOVERNED') out.push('binding:final-with-ungoverned-system');
    }
  }
  return out;
}

function validateBundle(b, pkgSchema) {
  const out = [];
  const e = validateSchema(b.package.designSystem, pkgSchema.properties.designSystem).map(x => `schema.designSystem${x.replace(/^\$/, '')}`);
  out.push(...e);
  if (!e.length) out.push(...validateBinding(b));
  return out;
}

const required = [
  'scripts/validate-cp29-package-system-binding.mjs',
  'evals/checkpoints/CP29.md',
  'evals/checkpoints/CP29/SPEC.md',
  'evals/checkpoints/CP29/EVAL.md',
  'evals/checkpoints/CP29/RESULT.md',
  'evals/checkpoints/CP29/DECISIONS.md',
  'evals/fixtures/system-package-binding/README.md',
  'evals/fixtures/system-package-binding/expectations.json'
];
for (const f of required) if (!exists(f)) fail(`missing:${f}`);
if (errors.length) finish();

const pkgSchema = json('schemas/design-package.schema.json');
const dsProps = pkgSchema.properties.designSystem.properties;
for (const k of ['systemVersion', 'systemProofRef', 'systemGovernanceRef']) {
  if (!dsProps[k]) fail(`package-schema:missing:${k}`);
  if (pkgSchema.properties.designSystem.required.includes(k)) fail(`package-schema:must-be-optional:${k}`);
}
if (pkgSchema.properties.designSystem.additionalProperties !== false) fail('package-schema:additional-properties-open');

const fixtureRoot = 'evals/fixtures/system-package-binding';
const expectations = json(`${fixtureRoot}/expectations.json`);
const dirFiles = (d) => exists(`${fixtureRoot}/${d}`) ? fs.readdirSync(path.join(root, fixtureRoot, d)).filter(f => f.endsWith('.json')).sort() : [];
const valid = dirFiles('valid');
const invalid = dirFiles('invalid');
for (const m of ['bound-approved', 'legacy-unbound', 'draft-package-compiled']) if (!valid.includes(`${m}.json`)) fail(`fixtures:missing-valid:${m}`);
for (const f of valid) for (const e of validateBundle(json(`${fixtureRoot}/valid/${f}`), pkgSchema)) fail(`valid:${f}:${e}`);
for (const f of invalid) {
  const expected = expectations.invalid?.[f];
  if (!expected) { fail(`invalid:${f}:no-expectation`); continue; }
  const found = validateBundle(json(`${fixtureRoot}/invalid/${f}`), pkgSchema);
  if (!found.some(c => c.startsWith(expected))) fail(`invalid:${f}:expected-${expected}:found-[${found.join(',')}]`);
}
for (const f of Object.keys(expectations.invalid ?? {})) if (!invalid.includes(f)) fail(`expectations:missing-fixture:${f}`);
const declared = Object.values(expectations.invalid ?? {});
for (const c of ['binding:ref-without-version', 'binding:proof-unresolved', 'binding:proof-version-mismatch', 'binding:governance-unresolved', 'binding:governance-version-mismatch', 'binding:retired-system', 'binding:governance-proof-mismatch', 'binding:approved-without-proof', 'binding:approved-with-unproven-system', 'binding:final-without-governance', 'binding:final-with-draft-system', 'binding:final-with-deprecated-system', 'binding:final-with-ungoverned-system', 'binding:on-not-applicable', 'schema.designSystem.systemVersion:pattern']) if (!declared.includes(c)) fail(`expectations:uncovered-rule:${c}`);

// Existing package-integrity and systemization policy stay the canonical gate.
const cp19 = read('scripts/validate-cp19-package-integrity.mjs');
if (!cp19.includes('systemizationErrors')) fail('cp19:systemization-gate-removed');
const finalDoc = read('qa/final-design-package.md');
for (const p of ['systemVersion', 'systemProofRef', 'systemGovernanceRef', 'validate-cp29-package-system-binding.mjs']) if (!finalDoc.includes(p)) fail(`final-package-doc:missing:${p}`);
if (!read('handoff/implementation.md').includes('system version')) fail('handoff-doc:not-reconciled');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for (const p of ['Package System Binding', 'CP29']) if (!arch.includes(p)) fail(`architecture:not-wired:${p}`);
if (!json('evals/checkpoints/canonical-map.json').checkpoints.some(x => x.id === 'CP29')) fail('checkpoint-map:CP29-missing');
if (!json('evals/fixtures/manifest.json').classes?.['system-package-binding']) fail('isolation-manifest:class');

finish();
function finish() {
  if (errors.length) {
    console.error('CP29_PACKAGE_SYSTEM_BINDING_VALIDATION=FAIL');
    for (const e of errors) console.error(`- ${e}`);
    process.exit(2);
  }
  console.log('CP29_PACKAGE_SYSTEM_BINDING_VALIDATION=PASS');
  console.log(`Package system version, proof, and governance binding rules, fixtures (valid=${valid.length} invalid=${invalid.length}), and CP29 wiring verified.`);
}
