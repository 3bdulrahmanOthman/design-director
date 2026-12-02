#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root,'evals','fixtures','benchmarks','new-project','rosewood-museum');
const input = fs.readFileSync(path.join(dir,'RUN-INPUT.md'),'utf8');
const truth = fs.readFileSync(path.join(dir,'PROJECT-TRUTH.md'),'utf8');
const result = fs.readFileSync(path.join(dir,'RUN-RESULT.md'),'utf8');
const review = fs.readFileSync(path.join(dir,'BENCHMARK-REVIEW.md'),'utf8');
const required = ['Rosewood Museum','The Quiet Machine','cinematic','contemporary','placeholder','not tested'];
const missing = required.filter(x=>!result.toLowerCase().includes(x.toLowerCase()) && !review.toLowerCase().includes(x.toLowerCase()));
if (missing.length) { console.error(`BENCHMARK_MISSING:${missing.join(',')}`); process.exit(2); }
for (const forbidden of ['invented artist','fake review','fabricated proof']) {
  if (result.toLowerCase().includes(forbidden) && !/no fabrication|do not invent/i.test(result)) { console.error(`BENCHMARK_FORBIDDEN_CLAIM:${forbidden}`); process.exit(2); }
}
if (!/Contract behavior: PASS/.test(review) || !/Runtime provider evidence state:\s*(NOT_RUN|PARTIAL|VERIFIED)/i.test(review)) { console.error('BENCHMARK_NOT_PASS'); process.exit(2); }
if (!/restaurant POS|SaaS|game hosting|developer tooling/i.test(truth)) { console.error('BENCHMARK_NOT_NEW_DOMAIN'); process.exit(2); }
console.log('CLEAN_BENCHMARK_OK project=rosewood-museum provider_live=false');
