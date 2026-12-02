import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read=(p)=>fs.readFileSync(path.join(root,p),'utf8');
const errors=[];
const skill=read('SKILL.md');
if(/evals\/(?:fixtures\/)?benchmarks/.test(skill)) errors.push('SKILL references evaluation fixtures');
if(fs.existsSync(path.join(root,'benchmarks'))) errors.push('legacy top-level benchmarks directory exists');
const manifest=JSON.parse(read('evals/fixtures/manifest.json'));
if(manifest.policy!=='evaluation-only' || manifest.loadDuringNormalDesign!==false) errors.push('fixture manifest policy invalid');
for(const p of ['evals/fixtures/README.md','evals/fixtures/manifest.json','evals/fixtures/benchmarks/regression/restaurant-pos/RUN-RESULT.md','evals/fixtures/benchmarks/new-project/rosewood-museum/BENCHMARK-REVIEW.md']) if(!fs.existsSync(path.join(root,p))) errors.push(`missing:${p}`);
if(errors.length){console.error(errors.join('\n'));process.exit(1);}
console.log('EVALUATION_ISOLATION_OK');
