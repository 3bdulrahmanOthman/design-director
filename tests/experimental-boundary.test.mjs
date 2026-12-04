#!/usr/bin/env node
// Regression test for the `experimental/` release and architecture boundary (issue #27, PR #30).
// Works on a throwaway copy of the repository; the real tree is never modified.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dd-experimental-'));
const copy = path.join(tmp, 'repo');
fs.cpSync(repo, copy, { recursive: true, filter: src => !['.git', 'node_modules'].includes(path.basename(src)) });

const node = (script, ...args) => spawnSync(process.execPath, [path.join(copy, 'scripts', script), ...args], { cwd: copy, encoding: 'utf8' });
const put = (rel, text = 'x\n') => { const f = path.join(copy, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
const rebuilt = () => { const r = node('build-release-manifest.mjs', copy); assert.equal(r.status, 0, 'manifest builds: ' + r.stderr); return JSON.parse(fs.readFileSync(path.join(copy, 'docs/release/RELEASE-MANIFEST.json'), 'utf8')); };
const listed = m => (m.files ?? m.payload ?? []).map(f => (typeof f === 'string' ? f : f.path));
const committed = fs.readFileSync(path.join(repo, 'docs/release/RELEASE-MANIFEST.json'), 'utf8');

// Baseline: the copy reproduces the committed manifest byte for byte.
const committedPaths = listed(JSON.parse(committed));
assert.ok(committedPaths.length > 0, 'manifest lists files (parser sanity)');
assert.deepEqual(rebuilt(), JSON.parse(committed), 'baseline: rebuilt manifest matches the committed manifest');

// (a) Files inside experimental/ do not enter the manifest.
put('experimental/probe/a.txt');
put('experimental/b.txt');
const withExperimental = rebuilt();
assert.equal(listed(withExperimental).filter(f => f === 'experimental' || f.startsWith('experimental/')).length, 0, 'experimental/ files are not in the manifest');
assert.deepEqual(withExperimental, JSON.parse(committed), 'payload and metadata are unchanged by experimental/ content');

// (b) The release validator ignores experimental/ without weakening the rest of its checks.
const ok = node('validate-cp12-release.mjs', copy);
assert.equal(ok.status, 0, 'cp12 release validation passes with experimental/ present: ' + ok.stdout + ok.stderr);
put('scripts/unlisted-release-file.txt');
assert.notEqual(node('validate-cp12-release.mjs', copy).status, 0, 'an unlisted file outside experimental/ still fails release validation');
fs.rmSync(path.join(copy, 'scripts/unlisted-release-file.txt'));

// (c) Reconciliation treats the experimental/ root as excluded experimental space.
const recOk = node('validate-reconciliation.mjs');
assert.equal(recOk.status, 0, 'reconciliation passes with experimental/ present: ' + recOk.stdout + recOk.stderr);

// (d) Similar names outside experimental/ do not get the exclusion.
for (const rel of ['experimental-notes/a.txt', 'experimentalx/a.txt', 'docs/experimental/a.txt']) {
  put(rel);
  const m = rebuilt();
  assert.ok(listed(m).includes(rel), `${rel} is part of the release payload`);
  fs.rmSync(path.join(copy, rel.split('/')[0] === 'docs' ? 'docs/experimental' : rel.split('/')[0]), { recursive: true });
  rebuilt();
}
// A stale manifest that lacks a similarly named file must fail validation.
put('experimentalx/a.txt');
assert.notEqual(node('validate-cp12-release.mjs', copy).status, 0, 'similar-name file missing from the manifest fails release validation');
fs.rmSync(path.join(copy, 'experimentalx'), { recursive: true });
// A similar-name root directory is not exempt from the architecture tree contract.
put('experimental-notes/a.txt');
const recBad = node('validate-reconciliation.mjs');
assert.notEqual(recBad.status, 0, 'a root directory named like experimental/ is still checked by reconciliation');
assert.match(recBad.stdout + recBad.stderr, /tree-missing-root:experimental-notes/, 'reconciliation names the unlisted root');

fs.rmSync(tmp, { recursive: true, force: true });
console.log('PASS experimental-boundary (manifest, release validator, reconciliation, similar names)');
