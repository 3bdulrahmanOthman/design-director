#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const root = path.resolve(process.argv[2] ?? '.');
const out = path.join(root, 'docs/release/RELEASE-MANIFEST.json');
const version = JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8')).version;
const files=[];
// Release-boundary policy, encoded here as the single enforcement place and mirrored
// identically in scripts/validate-cp12-release.mjs:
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
    if (ent.isDirectory()) walk(abs,r); else files.push(r);
  }
}
// Prefer the tracked-file set in a Git checkout: release payload membership must not
// depend on untracked host-session state or local scratch files. Fall back to a walk
// (with the host-session exclusions) when Git metadata is unavailable.
const git = spawnSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' });
if (git.status === 0 && git.stdout) {
  for (const rel of git.stdout.split('\0').filter(Boolean)) {
    if (rel.startsWith('.github/')) continue;
    if (isExperimental(rel)) continue;
    if (rel === 'docs/release/RELEASE-MANIFEST.json' || rel === 'docs/release/RELEASE-CONTRACT.json') continue;
    if (fs.existsSync(path.join(root, rel))) files.push(rel);
  }
} else {
  walk(root);
}
const manifest={
  schemaVersion: 1,
  releaseId: `design-director-v${version}-candidate`,
  version,
  generatedBy: 'scripts/build-release-manifest.mjs',
  selfHashPolicy: 'excluded-self-reference',
  fileCount: files.length,
  files: files.sort().map(rel=>({path:rel,sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,rel))).digest('hex')}))
};
fs.writeFileSync(out,JSON.stringify(manifest,null,2)+'\n');
console.log(`RELEASE_MANIFEST_BUILT files=${manifest.fileCount} path=${path.relative(root,out)}`);
