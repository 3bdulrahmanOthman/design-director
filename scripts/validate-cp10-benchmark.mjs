#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? '.');
const readJson = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const errors = [];

const suite = readJson('evals/benchmark-suite.json');
const rubric = readJson('evals/benchmark-rubric.json');
const matrix = readJson('evals/benchmark-matrix.json');
const run = readJson('evals/fixtures/benchmarks/cp10/RUN-RECORD.json');

if (suite.id !== 'design-director-cp10') errors.push('suite.id');
if (suite.version !== readJson('package.json').version) errors.push('suite.version');
if (!suite.arms?.baseline || !suite.arms?.candidate) errors.push('suite.arms');
if (!Array.isArray(suite.cases) || suite.cases.length < 15) errors.push('suite.case-count');
if (suite.cases.length !== matrix.caseCount) errors.push(`matrix.case-count:${suite.cases.length}`);

const ids = suite.cases.map(c => c.id);
if (new Set(ids).size !== ids.length) errors.push('suite.duplicate-case-id');
const allowedModalities = new Set(matrix.coverage.modalities);
for (const c of suite.cases) {
  for (const key of ['id','class','task','modality','domains','liveRequired','expected','antiTargets','dimensions']) {
    if (c[key] === undefined) errors.push(`case:${c.id ?? '?'}:missing:${key}`);
  }
  if (!allowedModalities.has(c.modality)) errors.push(`case:${c.id}:unknown-modality:${c.modality}`);
  if (!Array.isArray(c.expected) || c.expected.length < 3) errors.push(`case:${c.id}:expected-too-small`);
  if (!Array.isArray(c.antiTargets) || c.antiTargets.length < 2) errors.push(`case:${c.id}:anti-targets-too-small`);
  if (!Array.isArray(c.dimensions) || c.dimensions.length < 3) errors.push(`case:${c.id}:dimensions-too-small`);
  if (c.liveRequired !== true && c.liveRequired !== false) errors.push(`case:${c.id}:liveRequired`);
}

const allDomains = new Set();
for (const c of suite.cases) for (const d of c.domains) allDomains.add(d);
for (const d of matrix.groups ? Object.values(matrix.groups).flat() : []) { if (!ids.includes(d)) errors.push(`matrix.case-missing:${d}`); }
for (const d of ['restaurant-pos','saas-dashboard','luxury-landing','developer-tool','ecommerce','finance','healthcare','education','portfolio','mobile-social','museum-exhibition']) {
  if (!allDomains.has(d)) errors.push(`generalization-domain-uncovered:${d}`);
}

const requiredLiveMetrics = new Set(['design_quality','ux_quality','distinctiveness','product_fit','requirement_coverage','tool_calls','research_actions','screenshots','generations','refinement_rounds','human_interventions','recoveries','context_tokens','wall_time_ms']);
for (const m of requiredLiveMetrics) if (!suite.liveMetrics.includes(m)) errors.push(`live-metric-missing:${m}`);
for (const dim of ['product_fit','composition','hierarchy','typography','distinctiveness','craft','motion_quality','3d_quality','accessibility','responsiveness','content_resilience','performance']) {
  if (!rubric.dimensions?.[dim]) errors.push(`rubric-dimension-missing:${dim}`);
}
if (rubric.scale?.min !== 1 || rubric.scale?.max !== 5) errors.push('rubric-scale');
for (const n of ['1','2','3','4','5']) if (!rubric.scale.anchors?.[n]) errors.push(`rubric-anchor:${n}`);

if (suite.reviewProtocol?.subjectiveComparison !== 'blind-pairwise') errors.push('reviewProtocol.blind-pairwise');
if (suite.reviewProtocol?.generatorMayJudgeOwnOutput !== false) errors.push('reviewProtocol.generator-independence');
if (suite.reviewProtocol?.sameTaskInput !== true || suite.reviewProtocol?.sameProjectTruth !== true) errors.push('reviewProtocol.same-input');
if (suite.weakModelMatrix?.modelClasses?.join(',') !== 'strong,medium,weak') errors.push('weak-model-classes');

if (run.benchmarkId !== suite.id) errors.push('run.benchmark-id');
if (run.status !== 'NOT_RUN' || run.liveExecution !== false) errors.push('offline-run-disclosure');
if (!Array.isArray(run.limitations) || run.limitations.length < 1) errors.push('run.limitations');

const posBenchmark = path.join(root, 'evals/fixtures/benchmarks/regression/restaurant-pos/RUN-RESULT.md');
const rosewood = path.join(root, 'evals/fixtures/benchmarks/new-project/rosewood-museum/RUN-RESULT.md');
for (const p of [posBenchmark, rosewood]) if (!fs.existsSync(p)) errors.push(`legacy-benchmark-missing:${p}`);
for (const p of [posBenchmark, rosewood]) {
  if (fs.existsSync(p)) {
    const t = fs.readFileSync(p, 'utf8');
    if (!/CONTRACT-LEVEL|NOT_RUN|NOT TESTED|NOT_RUN IN THIS OFFLINE PACKAGE/i.test(t)) errors.push(`legacy-benchmark-disclosure:${p}`);
  }
}

const isolation = fs.readFileSync(path.join(root,'SKILL.md'),'utf8');
if (/evals\/fixtures\/benchmarks\/cp10/.test(isolation)) errors.push('skill-loads-cp10-fixtures');

const forbiddenHardDeps = /mandatory\s+(?:gpt\s*image|figma|stitch|magicpath|spline)/i;
if (forbiddenHardDeps.test(fs.readFileSync(path.join(root,'SKILL.md'),'utf8'))) errors.push('mandatory-provider-dependency');

if (errors.length) {
  console.error('CP10_BENCHMARK_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log(`CP10_BENCHMARK_OK cases=${suite.cases.length} liveExecution=${run.liveExecution} reviewer=${suite.reviewProtocol.subjectiveComparison} weakModels=${suite.weakModelMatrix.modelClasses.join('/')}`);
