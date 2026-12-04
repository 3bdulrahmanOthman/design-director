#!/usr/bin/env node
// Release validator for the CURRENT published release (v2.1.0).
//
// Enforcement is driven by docs/release/RELEASE-CONTRACT.json — versioned
// machine-readable state. Prose (CHANGELOG headings, env vars) can never
// change the enforcement mode, and every package fact is checked with
// strict equality against the contract (no loose floors).
//
// Historical separation: tags v2.0.0 / v2.0.1 are frozen baselines that
// carry their own baked-in CP12 validators (strict v2.0.x contract:
// 39 schemas / 98 guidance modules / 62 sections). That contract applies
// to those tags; this validator enforces the contract of the current
// release only, and pins the previous release by tag -> commit pointer.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const root = path.resolve(process.argv[2] ?? '.');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const json = f => JSON.parse(read(f));
const errors = [];
const fail = m => errors.push(m);
const exists = f => fs.existsSync(path.join(root, f));

const pkg = json('package.json');
const version = pkg.version;

// Machine-readable release contract — the only mode switch.
const contract = json('docs/release/RELEASE-CONTRACT.json');
if (contract.schemaVersion !== 2) fail(`release-contract.schemaVersion:${contract.schemaVersion}`);
if (contract.version !== version) fail(`release-contract.version:${contract.version}!=${version}`);
if (version !== '2.1.0') fail(`package.version:${version}`);
if (pkg.private !== true) fail('package.must-remain-private');
for (const rootFile of [
  'SKILL.md','README.md','CHANGELOG.md','LICENSE','MANIFEST.md','PROVENANCE.md',
  'DESIGN-DIRECTOR-ARCHITECTURE.md','package.json','package-lock.json',
  'docs/release/RELEASE-CONTRACT.json'
]) if (!exists(rootFile)) fail(`missing-root:${rootFile}`);

// Release documentation must exist and be internally versioned.
for (const f of [
  'docs/release/RELEASE-NOTES.md',
  'docs/release/RELEASE-CHECKLIST.md',
  'docs/release/RELEASE-RESULT.json',
  'docs/release/RELEASE-MANIFEST.json'
]) if (!exists(f)) fail(`missing-release-file:${f}`);

const skill = read('SKILL.md');
const readme = read('README.md');
const changelog = read('CHANGELOG.md');
const manifest = read('MANIFEST.md');
const arch = read('DESIGN-DIRECTOR-ARCHITECTURE.md');
if (!skill.includes(`version: "${version}"`)) fail('skill.version');
if (!readme.includes(`v${version}`)) fail('readme.version');
if (!manifest.startsWith(`# design-director v${version} Manifest`)) fail('manifest.version');
if (!arch.includes(`**Architecture version:** \`${version}\``)) fail('architecture.version');
// Historical fact marker: the CP12 release checkpoint must stay documented. This is a
// presence check only — it can never enable or disable enforcement modes.
if (!/CP12\s*[—-]\s*Release/.test(changelog)) fail('changelog.cp12');

// Package facts, computed from the tree.
const capCount = Object.keys(json('registries/capabilities.json').capabilities).length;
const sourceCount = json('research/source-registry.json').sources.length;
const runtimeDomainCount = json('registries/domains.json').domains.length;
const evalCount = json('evals/evals.json').evals.length;
const scenarioCount = json('evals/scenarios.json').scenarios.length;
const benchmarkCount = json('evals/benchmark-suite.json').cases.length;
const stressCount = json('evals/stress-suite.json').cases.length;
const schemaCount = fs.readdirSync(path.join(root,'schemas')).filter(f => f.endsWith('.json')).length;
const providerCardCount = fs.readdirSync(path.join(root,'providers')).filter(f => f.endsWith('.md')).length;
const providerStateCount = json('schemas/provider-state.schema.json').properties.state.enum.length;
const guidanceRoots = ['core','capabilities','policies','research','creative','qa','handoff'];
let guidanceFiles = 0;
let guidanceIndexes = 0;
const guidanceIndexFiles = [];
for (const d of guidanceRoots) {
  const files = fs.readdirSync(path.join(root,d)).filter(f => f.endsWith('.md'));
  guidanceFiles += files.length;
  for (const f of files) {
    if (/^README\.md$/i.test(f)) { guidanceIndexes++; guidanceIndexFiles.push(`${d}/${f}`); }
  }
}
const guidanceLoaded = guidanceFiles - guidanceIndexes;
const archSections = [...arch.matchAll(/^# (\d+)\.\s+/gm)].length;
const evalDomainCount = json('evals/generalization-matrix.json').domains.length;
const checkpointDirs = fs.readdirSync(path.join(root,'evals','checkpoints')).filter(f => /^CP\d+$/.test(f)).length;

// Strict equality against the release contract — exact release facts only.
if (capCount !== contract.semanticCapabilities) fail(`capabilities.count:${capCount}!=${contract.semanticCapabilities}`);
if (sourceCount !== contract.sources) fail(`sources.count:${sourceCount}!=${contract.sources}`);
if (runtimeDomainCount !== contract.runtimeDomains) fail(`runtime-domains.count:${runtimeDomainCount}!=${contract.runtimeDomains}`);
if (evalDomainCount !== contract.evaluationDomains) fail(`evaluation-domains.count:${evalDomainCount}!=${contract.evaluationDomains}`);
if (evalCount !== contract.staticEvaluations) fail(`evals.count:${evalCount}!=${contract.staticEvaluations}`);
if (scenarioCount !== contract.behavioralScenarios) fail(`behavioral-scenarios.count:${scenarioCount}!=${contract.behavioralScenarios}`);
if (benchmarkCount !== contract.benchmarkCases) fail(`benchmark.count:${benchmarkCount}!=${contract.benchmarkCases}`);
if (stressCount !== contract.stressCases) fail(`stress.count:${stressCount}!=${contract.stressCases}`);
if (schemaCount !== contract.schemas) fail(`schemas.count:${schemaCount}!=${contract.schemas}`);
if (providerCardCount !== contract.providerCards) fail(`provider-cards.count:${providerCardCount}!=${contract.providerCards}`);
if (providerStateCount !== contract.providerStates) fail(`provider-states.count:${providerStateCount}!=${contract.providerStates}`);
if (guidanceFiles !== contract.guidanceFiles) fail(`guidance-files.count:${guidanceFiles}!=${contract.guidanceFiles}`);
if (guidanceLoaded !== contract.guidanceModulesLoaded) fail(`guidance-modules-loaded.count:${guidanceLoaded}!=${contract.guidanceModulesLoaded}`);
if (archSections !== contract.architectureSections) fail(`architecture.sections:${archSections}!=${contract.architectureSections}`);
if (checkpointDirs !== contract.checkpoints) fail(`checkpoints.count:${checkpointDirs}!=${contract.checkpoints}`);

// Legacy active capability authority must remain removed.
const activeCaps = json('registries/capabilities.json').capabilities;
for (const id of ['visual_canvas','visual_generation','implementation','motion_implementation']) {
  if (activeCaps[id]) fail(`legacy-active-capability:${id}`);
}
// Legacy implementation docs must not survive in the active capability surface.
for (const f of ['capabilities/implementation.md','capabilities/motion-implementation.md','capabilities/visual-generation.md']) {
  if (exists(f)) fail(`legacy-capability-file:${f}`);
}

// Checkpoint completeness and semantic state.
const cpMap = json('evals/checkpoints/canonical-map.json');
if (cpMap.version !== version) fail('checkpoint-map.version');
if (!Array.isArray(cpMap.checkpoints) || cpMap.checkpoints.length !== contract.checkpoints) fail(`checkpoint-map.count:${cpMap.checkpoints?.length}!=${contract.checkpoints}`);
for (let i=0;i<13;i++) {
  const cp = `CP${i}`;
  const dir = path.join(root,'evals','checkpoints',cp);
  for (const f of ['SPEC.md','EVAL.md','RESULT.md','DECISIONS.md']) if (!fs.existsSync(path.join(dir,f))) fail(`${cp}.missing:${f}`);
  if (!fs.existsSync(path.join(root,'evals','checkpoints',`${cp}.md`))) fail(`${cp}.missing:summary`);
}
const cp12Summary = read('evals/checkpoints/CP12.md');
const cp12Status = cp12Summary.match(/^Status: (.+)$/m)?.[1];
const releaseResult = json('docs/release/RELEASE-RESULT.json');
const contractPass = 'PASS (contract-level release candidate; runtime pending)';
if (!['PASS (release candidate)', contractPass, 'NOT_RUN'].includes(cp12Status)) fail('cp12.status');
if (cp12Status === 'NOT_RUN' || cp12Status === contractPass) {
  if (releaseResult.status !== 'NOT_RUN') fail('cp12.status-result-mismatch');
  const runtime = releaseResult.runtimeEvidence ?? {};
  if (!Object.keys(runtime).length || !Object.values(runtime).every(v => v === 'NOT_RUN')) fail('cp12.runtime-evidence-claim');
} else if (releaseResult.status === 'NOT_RUN') {
  fail('cp12.status-result-mismatch');
}
if (!/runtime.*NOT_RUN/i.test(cp12Summary)) fail('cp12.runtime-disclosure');

// CP10/CP11 release claims must remain honest.
const cp10 = json('evals/results/CP10-OFFLINE-RESULT.json');
if (cp10.status !== 'NOT_RUN' || cp10.liveExecution !== false) fail('cp10.live-disclosure');
const cp11 = json('evals/results/CP11-OFFLINE-RESULT.json');
if (cp11.stressExecution !== 'NOT_RUN' || cp11.liveExecution !== false) fail('cp11.live-disclosure');

// CP13 boundary evidence is part of this release's contract.
const cp13 = read('evals/checkpoints/CP13/RESULT.md');
if (!/Status:\s*PASS/i.test(cp13)) fail('post-release.cp13-not-pass');
if (!/boundary harness|runtime transition/i.test(cp13)) fail('post-release.cp13-boundary-evidence');

// Required release checks must be wired into npm test.
const tests = read('tests/run-tests.mjs');
if (!tests.includes("run('cp12-release', 'scripts/validate-cp12-release.mjs')")) fail('tests.cp12-wiring');
const scripts = pkg.scripts ?? {};
if (scripts['cp12:audit'] !== 'node scripts/validate-cp12-release.mjs') fail('package.cp12-script');

// Release manifest: exact, always verified (paths + hashes + counts) in every mode.
const releaseManifest = json('docs/release/RELEASE-MANIFEST.json');
if (releaseManifest.version !== version) fail('release-manifest.version');
if (releaseManifest.selfHashPolicy !== 'excluded-self-reference') fail('release-manifest.selfHashPolicy');
if (!Array.isArray(releaseManifest.files)) fail('release-manifest.files');
const actualFiles=[];
// Release-boundary policy, encoded here identically to scripts/build-release-manifest.mjs (the
// single enforcement place, kept in lockstep):
// - .github/ contains repository governance and automation, not installable skill content.
// - HOST_SESSION_ARTIFACTS is the named host-session-artifacts category (ledger decision DR-05,
//   PRE-00 2026-10-06; DR-03 applies it to .zcode/): local tooling session state, never payload.
//   Do not extend this set with ad-hoc names; new categories need a recorded decision.
const HOST_SESSION_ARTIFACTS = new Set(['.mimosa', '.v2c', '.zcode', '.playwright-mcp']);
// EXPERIMENTAL_SURFACES is the named experimental-capability category (issue #27 decision,
// recorded in .github/PROJECT-GOVERNANCE.md): isolated experiment content that is not
// runtime-active and never installable skill content. It is excluded from the release
// payload so an experiment cannot enter a release by existing. Mirrored identically in
// scripts/validate-cp12-release.mjs and scripts/validate-reconciliation.mjs.
const EXPERIMENTAL_SURFACE = 'experimental/';
const isExperimental = rel => rel === EXPERIMENTAL_SURFACE.slice(0, -1) || rel.startsWith(EXPERIMENTAL_SURFACE);
function walk(dir, rel='') {
  for (const ent of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))) {
    if (ent.name === '.git' || ent.name === 'node_modules' || ent.name === '.github') continue;
    if (HOST_SESSION_ARTIFACTS.has(ent.name)) continue;
    const abs=path.join(dir,ent.name); const r=path.join(rel,ent.name).replaceAll('\\','/');
    if (isExperimental(r)) continue;
    if (r === 'docs/release/RELEASE-MANIFEST.json' || r === 'docs/release/RELEASE-CONTRACT.json') continue;
    if (ent.isDirectory()) walk(abs,r); else actualFiles.push(r);
  }
}
// Mirror the builder: prefer tracked files in a Git checkout so untracked host-session
// state or local scratch files cannot change the payload set. Walk only as a fallback.
const gitFiles = spawnSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' });
if (gitFiles.status === 0 && gitFiles.stdout) {
  for (const rel of gitFiles.stdout.split('\0').filter(Boolean)) {
    if (rel.startsWith('.github/')) continue;
    if (isExperimental(rel)) continue;
    if (rel === 'docs/release/RELEASE-MANIFEST.json' || rel === 'docs/release/RELEASE-CONTRACT.json') continue;
    if (fs.existsSync(path.join(root, rel))) actualFiles.push(rel);
  }
} else {
  walk(root);
}
const manifestPaths = releaseManifest.files.map(x=>x.path);
const actualSorted=[...actualFiles].sort();
const manifestSorted=[...manifestPaths].sort();
if (JSON.stringify(actualSorted)!==JSON.stringify(manifestSorted)) {
  const a=new Set(actualSorted), b=new Set(manifestSorted);
  for (const p of actualSorted) if (!b.has(p)) fail(`manifest.missing:${p}`);
  for (const p of manifestSorted) if (!a.has(p)) fail(`manifest.extra:${p}`);
}
for (const item of releaseManifest.files) {
  if (!item.path || !/^[0-9a-f]{64}$/.test(item.sha256)) { fail(`manifest.entry:${item.path||'<missing>'}`); continue; }
  const abs=path.join(root,item.path);
  if (!fs.existsSync(abs)) { fail(`manifest.file-missing:${item.path}`); continue; }
  const h=crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
  if (h !== item.sha256) fail(`manifest.hash:${item.path}`);
}
if (releaseManifest.fileCount !== actualFiles.length) fail(`manifest.fileCount:${releaseManifest.fileCount}/${actualFiles.length}`);
// RELEASE-CONTRACT.json is build/control metadata: excluded from the payload on both sides (builder + validator walk).
if (releaseManifest.fileCount !== contract.manifestPayloadFiles) fail(`manifest.payload:${releaseManifest.fileCount}!=${contract.manifestPayloadFiles}`);
if (releaseManifest.fileCount + 1 !== contract.manifestPackagedEntries) fail(`manifest.packaged:${releaseManifest.fileCount + 1}!=${contract.manifestPackagedEntries}`);

// Historical baseline separation: the previous release is pinned by commit hash only.
// The skill is installed with `npx skills add` from the repository; no tag is required.
// When the public snapshot does not carry the predecessor history (historyCarried=false),
// the hash format is validated and no Git lookup is attempted. When history is carried,
// the commit must resolve in the checkout.
const prev = contract.previousRelease;
if (!prev || !/^[0-9a-f]{40}$/.test(prev.commit || '')) fail(`previous-release.commit:invalid:${prev && prev.commit}`);
if (prev && prev.tag) fail(`previous-release.tag:not-allowed:${prev.tag}`);
if (prev && prev.historyCarried === true && fs.existsSync(path.join(root,'.git'))) {
  const g = spawnSync('git', ['rev-parse', `${prev.commit}^{commit}`], { encoding: 'utf8' });
  const got = g.status === 0 ? g.stdout.trim() : `<git-failed:${g.stderr?.trim().slice(0,80)}>`;
  if (got !== prev.commit) fail(`previous-release.commit:${prev.commit} -> ${got}`);
}

// Build/control metadata is excluded from the release payload. A working Git checkout is allowed.
if (fs.existsSync(path.join(root,'node_modules'))) fail('release-root-contains:node_modules');
for (const p of actualFiles) {
  if (/(^|\/)(Thumbs\.db|\.DS_Store)$/.test(p)) fail(`release-junk:${p}`);
  if (/\.(tmp|temp|swp)$/.test(p)) fail(`release-temp:${p}`);
}

// Runtime-specific claims must never be promoted by CP12.
for (const f of ['README.md','MANIFEST.md','docs/release/RELEASE-NOTES.md','docs/release/RELEASE-RESULT.json']) {
  const t=read(f);
  if (/live .*quality.*:\s*PASS/i.test(t) || /runtime .*validation.*:\s*PASS/i.test(t)) fail(`fabricated-live-claim:${f}`);
}

if (errors.length) {
  console.error('RELEASE_CONTRACT_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log(`RELEASE_CONTRACT_OK version=${version} files=${actualFiles.length} packaged=${actualFiles.length + 1} schemas=${schemaCount} guidanceFiles=${guidanceFiles} guidanceLoaded=${guidanceLoaded} checkpoints=${checkpointDirs} providerCards=${providerCardCount} evals=${evalCount} scenarios=${scenarioCount} benchmarks=${benchmarkCount} stress=${stressCount}`);
