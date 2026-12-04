#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function run(name, script, args = []) {
  const r = spawnSync(process.execPath, [script, ...args], {cwd: root, encoding:'utf8'});
  if (r.status !== 0) {
    console.error(`FAIL ${name}\n${r.stdout}${r.stderr}`);
    process.exit(r.status || 1);
  }
  if (['runtime-artifact-gate', 'rendered-evidence-gate'].includes(name) && r.stdout.trim()) process.stdout.write(r.stdout);
  console.log(`PASS ${name}`);
}

run('package', 'scripts/validate-package.mjs');
run('renderer-security', 'tests/renderer-security.test.mjs');
run('runtime-schema-validator', 'tests/runtime-schema-validator.test.mjs');
run('architecture-sequence', 'tests/architecture-sequence.test.mjs');
run('operation-routing', 'tests/operation-routing.test.mjs');
run('audit-coverage', 'tests/audit-coverage.test.mjs');
run('visual-metrics', 'tests/visual-metrics.test.mjs');
run('visual-metrics-contract', 'scripts/validate-visual-metrics.mjs');
run('operation-routing-contract', 'scripts/validate-operation-routing.mjs');
run('audit-coverage-template', 'scripts/validate-audit-coverage.mjs');
run('skill', 'scripts/validate-skill.mjs');
run('context', 'scripts/context-audit.mjs');
run('manifests', 'scripts/validate-manifests.mjs');
run('schemas', 'scripts/validate-schemas.mjs');
run('cp1-design-contracts', 'scripts/validate-cp1-design-contracts.mjs');
run('cp2-capability-layer', 'scripts/validate-cp2-capability-layer.mjs');
run('cp3-research-visual-knowledge', 'scripts/validate-cp3-research-visual-knowledge.mjs');
run('cp4-art-direction', 'scripts/validate-cp4-art-direction.mjs');
run('visual-world-contract', 'scripts/validate-visual-world.mjs');
run('asset-ambition-contract', 'scripts/validate-asset-ambition.mjs');
run('visual-comp-contract', 'scripts/validate-visual-comp.mjs');
run('craft-floor-contract', 'scripts/validate-craft-review.mjs');
run('bolder-pass-contract', 'scripts/validate-bolder-pass.mjs');
run('whole-page-review-contract', 'scripts/validate-whole-page-review.mjs');
run('responsive-inference-contract', 'scripts/validate-responsive-inference.mjs');
run('capability-escalation-contract', 'scripts/validate-capability-escalation.mjs');
run('model-handoff-contract', 'scripts/validate-model-handoff.mjs');
run('independent-review-contract', 'scripts/validate-independent-review.mjs');
run('cp0-canonical-authority', 'scripts/validate-cp0-reconciliation.mjs');
run('cp5-generation', 'scripts/validate-cp5-generation.mjs');
run('cp6-critique', 'scripts/validate-cp6-critique.mjs');
run('cp7-recovery', 'scripts/validate-cp7-recovery.mjs');
run('cp8-efficiency', 'scripts/validate-cp8-efficiency.mjs');
run('cp9-handoff-qa', 'scripts/validate-cp9-handoff-qa.mjs');
run('cp10-benchmark', 'scripts/validate-cp10-benchmark.mjs');
run('cp11-stress', 'scripts/validate-cp11-stress.mjs');
run('cp12-release', 'scripts/validate-cp12-release.mjs');
run('cp13-contract-enforcement', 'scripts/validate-cp13-contract-enforcement.mjs');
run('cp14-medium-strategy', 'scripts/validate-cp14-medium-strategy.mjs');
run('cp15-reference-intelligence', 'scripts/validate-cp15-reference-intelligence.mjs');
run('cp16-creative-search', 'scripts/validate-cp16-creative-search.mjs');
run('cp17-domain-research-routing', 'scripts/validate-cp17-domain-research-routing.mjs');
run('cp18-multilens-evaluation', 'scripts/validate-cp18-multilens-evaluation.mjs');
run('cp19-package-integrity', 'scripts/validate-cp19-package-integrity.mjs');
run('cp20-site-review', 'scripts/validate-cp20-site-review.mjs');
run('cp21-interaction-contracts', 'scripts/validate-cp21-interaction-contracts.mjs');
run('cp22-interaction-resilience', 'scripts/validate-cp22-interaction-resilience.mjs');
run('cp23-information-architecture', 'scripts/validate-cp23-information-architecture.mjs');
run('cp24-journey-screen-map', 'scripts/validate-cp24-journey-screen-map.mjs');
run('cp25-content-entity-model', 'scripts/validate-cp25-content-entity-model.mjs');
run('cp26-system-source-intake', 'scripts/validate-cp26-system-source-intake.mjs');
run('cp27-system-relationship', 'scripts/validate-cp27-system-relationship.mjs');
run('cp28-system-proof-governance', 'scripts/validate-cp28-system-proof-governance.mjs');
run('cp29-package-system-binding', 'scripts/validate-cp29-package-system-binding.mjs');
run('runtime-artifact-gate', 'scripts/validate-runtime-artifact.mjs', ['--harness']);
run('rendered-evidence-gate', 'scripts/validate-rendered-evidence.mjs', ['--harness']);
run('architecture-coverage', 'scripts/validate-architecture-coverage.mjs');
run('behavior-contract', 'scripts/validate-behavior.mjs');
run('checkpoints', 'scripts/run-checkpoints.mjs');
run('experimental-boundary', 'tests/experimental-boundary.test.mjs');
run('reconciliation', 'scripts/validate-reconciliation.mjs');
run('benchmark', 'scripts/run-clean-benchmark.mjs');
run('evaluation-isolation', 'scripts/validate-evaluation-isolation.mjs');
// Experimental capability contract (issue #27). Validates only experimental/outcome-strategy/.
// It is a static contract check: it is not evidence of live agent quality.
run('outcome-strategy-contract', 'experimental/outcome-strategy/validate.mjs');
run('final-audit', 'scripts/final-audit.mjs');

const evals = JSON.parse(fs.readFileSync(path.join(root,'evals/evals.json'),'utf8'));
const packageVersion = JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8')).version;
if (evals.skill_name !== 'design-director' || evals.version !== packageVersion || evals.evals.length < 16) {
  console.error('FAIL evals-fixture'); process.exit(1);
}
console.log('PASS evals-fixture');

const skill = fs.readFileSync(path.join(root,'SKILL.md'),'utf8').toLowerCase();
const invariants = [
  ['stitch-recovery','stitch'],
  ['figma-recovery','figma'],
  ['searxng-recovery','searxng'],
  ['motion-recovery','60fps'],
  ['no-silent-skip','silently skip'],
  ['progressive-disclosure','progressive disclosure'],
  ['capability-routing','capability-first'],
  ['artifact-verification','artifact evidence'],
  ['minimal-workflow','smallest workflow'],
  ['provided-reference-priority','user-provided references'],
  ['design-md-compilation','compile/update `design.md`'],
  ['design-program','design program'],
  ['cdir','cdir'], ['package-integrity','package integrity'], ['coverage-contract','required surface'], ['claim-integrity','claim provenance'],
  ['creative-brief','creative brief'],
  ['visual-concepts','visual concept'],
  ['visual-world','Visual World'], ['visual-world-schema','schemas/visual-world.schema.json'],
  ['creative-synthesis','visual synthesis'],
  ['generation-request','generation request'],
  ['reference-intelligence','Reference Intelligence'], ['reference-modes','PRESERVE'], ['reference-evolution','EVOLVE'], ['reference-reinvention','REINVENT'], ['reference-fidelity','reference-fidelity.schema.json'], ['identity-treatments','KEEP / DEVELOP / REJECT / INVENT'], ['identity-territory','creativeTerritory'], ['territory-search','materially different territories'], ['asset-ambition','asset plan'], ['asset-plan-schema','schemas/asset-plan.schema.json'], ['north-star-composition','North-Star composition'], ['visual-comp-schema','schemas/visual-comp.schema.json'], ['craft-floor','craft floor'], ['craft-review-schema','schemas/craft-review.schema.json'], ['bolder-pass','Bolder Pass'], ['bolder-pass-schema','schemas/bolder-pass.schema.json'], ['whole-page-review','whole-page review'], ['whole-page-review-schema','schemas/whole-page-review.schema.json'], ['responsive-inference','DESIGN_INFERENCE'], ['responsive-inference-schema','schemas/responsive-inference.schema.json'], ['capability-escalation','host catalog'], ['capability-escalation-schema','schemas/capability-requirement.schema.json'], ['model-handoff','model handoff'], ['model-handoff-schema','schemas/model-handoff.schema.json'], ['independent-review','INDEPENDENT_REVIEWER'], ['independent-review-schema','schemas/review.schema.json'], ['same-model-label','SAME_MODEL_REVIEW'], ['reduced-confidence','never labeled independent'], ['generation-artifact-evidence','artifact evidence'],
  ['generation-provider-neutral','provider-neutral'],
  ['recovery-record','recovery record'], ['stress-policy','stress testing'], ['stress-disclosure','live stress results'], ['benchmark-suite','benchmark suite'], ['blind-pairwise','blind pairwise review'], ['weak-model-matrix','weak-model'], ['no-fabricated-live-quality','live quality'], ['recovery-preservation','preserve the latest durable design state'], ['recovery-bound','one transient retry'],
  ['efficiency-policy','policies/efficiency.md'], ['context-packets','core/context-packets.md'], ['efficiency-budget','budget envelope'],
  ['selective-escalation','one dimension at a time'], ['raw-output-replay','raw tool transcripts never cross']
];
for (const [id, term] of invariants) {
  if (!skill.toLowerCase().includes(term.toLowerCase())) { console.error(`FAIL invariant:${id}`); process.exit(1); }
  console.log(`PASS invariant:${id}`);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'design-director-test-'));
const alteredRoot = path.join(tmp,'skill');
fs.mkdirSync(alteredRoot);
fs.writeFileSync(path.join(alteredRoot,'SKILL.md'), skill.replace('smallest workflow','must run the full lifecycle'));
const cr = spawnSync(process.execPath,[path.join(root,'scripts/context-audit.mjs'), alteredRoot],{encoding:'utf8'});
if (cr.status === 0 || !/CONTEXT_BAD_PATTERN/.test(cr.stderr)) { console.error(`FAIL negative-context-fixture\n${cr.stdout}${cr.stderr}`); process.exit(1); }
console.log('PASS negative-context-fixture');

const semanticCheckpointNames = new Map([
  ['CP0','Architecture'],['CP1','Core'],['CP2','Capability'],['CP3','Research / Visual Knowledge'],['CP4','Art Direction'],
  ['CP5','Generation'],['CP6','Critique'],['CP7','Recovery'],['CP8','Efficiency'],['CP9','Handoff/QA'],
  ['CP10','Benchmark'],['CP11','Stress Test'],['CP12','Release'],['CP13','Contract Enforcement Foundation'],['CP14','Medium Strategy + Output Class'],
  ['CP15','Reference Intelligence + Fidelity'],['CP16','Creative Search + Diversity'],['CP17','Domain + Research Routing'],
  ['CP18','Multi-Lens Evaluation + Calibration'],['CP19','Coverage + Truth + Package Integrity']
]);
for (const [cp, name] of semanticCheckpointNames) {
  const summary = fs.readFileSync(path.join(root,'evals','checkpoints',`${cp}.md`),'utf8');
  if (!summary.includes(`${cp} — ${name}`)) { console.error(`FAIL checkpoint-semantic:${cp}`); process.exit(1); }
}
console.log('PASS checkpoint-semantic-alignment');
if (!fs.existsSync(path.join(root,'schemas','asset-manifest.schema.json'))) { console.error('FAIL asset-manifest-schema'); process.exit(1); }
console.log('PASS asset-manifest-schema');
const capRegistry = JSON.parse(fs.readFileSync(path.join(root,'registries','capabilities.json'),'utf8')).capabilities;
for (const [id, cap] of Object.entries(capRegistry)) { if (cap.id !== id) { console.error(`FAIL capability-id:${id}`); process.exit(1); } }
console.log('PASS capability-id-alignment');


const broker = fs.readFileSync(path.join(root,'capabilities','broker.md'),'utf8');
if (broker.indexOf('task fit') > broker.indexOf('Lower-context-cost provider')) { console.error('FAIL broker-task-fit-order'); process.exit(1); }
console.log('PASS broker-task-fit-order');
const stateSchema = JSON.parse(fs.readFileSync(path.join(root,'schemas','design-state.schema.json'),'utf8'));
if (!stateSchema.required.includes('gates')) { console.error('FAIL state-gates'); process.exit(1); }
console.log('PASS state-gates');

console.log('PASS behavioral-contract-fixtures');
