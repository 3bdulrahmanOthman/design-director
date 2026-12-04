#!/usr/bin/env node
// PROTOTYPE (VEP-4). Static scenario runner. Proposal material: not in the release payload, not wired into npm test.
// For each scenario it runs the mapped fixture through validatePlan and compares with the expected result.
// It never reports a scenario as passed. Rendered and live results are NOT_RUN by construction.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validatePlan } from '../prototype/validate-vep.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixtures = path.join(here, '..', 'prototype', 'fixtures');
const pack = JSON.parse(fs.readFileSync(path.join(here, 'scenarios.json'), 'utf8'));
const errors = [];
const rows = [];

const want = [...Array.from({ length: 12 }, (_, i) => `VE-${String(i + 1).padStart(2, '0')}`),
              ...Array.from({ length: 20 }, (_, i) => `VE-N${String(i + 1).padStart(2, '0')}`)];
const have = pack.scenarios.map(s => s.id);
for (const id of want) if (!have.includes(id)) errors.push(`missing-scenario:${id}`);
for (const id of have) if (!want.includes(id)) errors.push(`unknown-scenario:${id}`);
for (const id of new Set(have.filter((x, i) => have.indexOf(x) !== i))) errors.push(`duplicate-scenario:${id}`);

for (const s of pack.scenarios) {
  const st = s.static;
  if (s.rendered !== 'NOT_RUN' || s.live !== 'NOT_RUN') errors.push(`${s.id}:rendered-or-live-not-NOT_RUN`);
  if (!st.doesNotCover || !st.doesNotCover.trim()) errors.push(`${s.id}:missing-doesNotCover`);
  let result = 'NO_STATIC_CHECK';
  if (st.level === 'NONE') {
    if (st.bundle) errors.push(`${s.id}:level-none-with-bundle`);
  } else if (st.level === 'STRUCTURAL') {
    const file = path.join(fixtures, st.bundle ?? '');
    if (!st.bundle || !fs.existsSync(file)) { errors.push(`${s.id}:missing-bundle:${st.bundle}`); continue; }
    const isGeneral = s.id.startsWith('VE-') && !s.id.startsWith('VE-N');
    if (isGeneral && st.expect !== 'VALID') errors.push(`${s.id}:general-scenario-must-expect-VALID`);
    if (!isGeneral && st.expect === 'VALID') errors.push(`${s.id}:negative-scenario-must-expect-a-finding`);
    const found = validatePlan(JSON.parse(fs.readFileSync(file, 'utf8')));
    if (st.expect === 'VALID') {
      if (found.length) errors.push(`${s.id}:expected-valid:found-[${found.join(',')}]`);
      result = found.length ? 'UNEXPECTED_FINDINGS' : 'PLAN_VALID';
    } else {
      const hit = found.some(c => c.startsWith(st.expect));
      if (!hit) errors.push(`${s.id}:expected-${st.expect}:found-[${found.join(',')}]`);
      result = hit ? `REJECTED:${st.expect}` : 'MISSED';
    }
  } else errors.push(`${s.id}:bad-level:${st.level}`);
  rows.push(`${s.id.padEnd(7)} ${result.padEnd(66)} rendered=NOT_RUN live=NOT_RUN`);
}

if (errors.length) {
  console.error('VEP_SCENARIOS=FAIL');
  for (const e of errors) console.error(`- ${e}`);
  process.exit(2);
}
const structural = pack.scenarios.filter(s => s.static.level === 'STRUCTURAL').length;
console.log(rows.join('\n'));
console.log('VEP_SCENARIOS=PASS');
console.log(`scenarios=${pack.scenarios.length} structural=${structural} no-static-check=${pack.scenarios.length - structural}`);
console.log('rendered=NOT_RUN live=NOT_RUN (no scenario is reported as passed)');
