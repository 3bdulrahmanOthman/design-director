#!/usr/bin/env node
// PROTOTYPE (maintainer-approved decisions 6 and 7, Dec 4). Standalone static checks. Not in the release payload, not in npm test.
// Usage: node validate-bindings.mjs   runs bindings/fixtures against bindings/fixtures/expectations.json
//
// 1. validateLineage: two boards in one workspace, telling a selected variant from a not-selected one, using ONLY fields that already
//    exist: generation-result artifact.artifactId, artifact.locator, lineage.baseArtifactId, lineage.relation, provenance.providerEvidenceRef,
//    and design-package artifacts[].status. No field is added anywhere.
//    LIMIT: passing proves the existing fields are enough to separate boards and variants in a fixture where lineage is filled in correctly.
//    It does not prove lineage works the same across providers. A locator is a provider-defined string and is never parsed here.
//    There is no "rejected" status in design-package artifacts: a variant that was not chosen is SUPERSEDED or CANDIDATE. Rejection reasons
//    live in the plan ledger as text and are not tied to an artifact id.
// 2. validateReviewConvention: whole-page review convention. Section ids go in the SECTION note. evidenceRefs stay references to actual
//    visual evidence and must not carry section ids. No schema change.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dupes = (list) => list.filter((x, i) => list.indexOf(x) !== i);

export function validateLineage(bundle) {
  const out = [];
  const results = bundle.results ?? [];
  const byId = new Map();
  for (const r of results) {
    const id = r.artifact.artifactId;
    if (byId.has(id)) out.push(`lineage:duplicate-artifact:${id}`);
    byId.set(id, r);
  }
  for (const d of new Set(dupes(results.map(r => r.artifact.locator)))) out.push(`lineage:ambiguous-locator:${d}`);
  for (const r of results) {
    const id = r.artifact.artifactId, { baseArtifactId: base, relation } = r.lineage;
    if (relation === 'base' && base) out.push(`lineage:base-with-parent:${id}`);
    if (['variant', 'edit', 'composition'].includes(relation) && !base) out.push(`lineage:missing-parent:${id}`);
    if (base && !byId.has(base)) out.push(`lineage:unknown-base:${id}`);
  }
  const rootOf = (id) => {
    const seen = new Set();
    let cur = id;
    while (cur) {
      if (seen.has(cur)) return { cycle: true };
      seen.add(cur);
      const r = byId.get(cur);
      if (!r || !r.lineage.baseArtifactId) return { root: cur };
      cur = r.lineage.baseArtifactId;
    }
    return { root: id };
  };
  for (const r of results) if (rootOf(r.artifact.artifactId).cycle) out.push(`lineage:cycle:${r.artifact.artifactId}`);

  const boards = bundle.boards ?? [];
  const onBoard = new Map();
  for (const b of boards) {
    const root = byId.get(b.rootArtifactId);
    if (!root) { out.push(`board:unknown-root:${b.id}`); continue; }
    if (root.lineage.relation !== 'base') out.push(`board:root-not-base:${b.id}`);
    for (const a of b.artifactRefs) {
      if (!byId.has(a)) { out.push(`board:unknown-artifact:${b.id}:${a}`); continue; }
      const rr = rootOf(a);
      if (rr.cycle || rr.root !== b.rootArtifactId) out.push(`board:artifact-outside-lineage:${b.id}:${a}`);
      if (onBoard.has(a) && onBoard.get(a) !== b.id) out.push(`board:artifact-in-two-boards:${a}`);
      onBoard.set(a, b.id);
    }
  }
  const status = new Map((bundle.packageArtifacts ?? []).map(p => [p.id, p.status]));
  for (const id of status.keys()) if (!byId.has(id)) out.push(`selection:package-artifact-unknown:${id}`);
  const groups = new Map();
  for (const r of results) if (r.lineage.relation === 'variant' && r.lineage.baseArtifactId) {
    const k = r.lineage.baseArtifactId;
    groups.set(k, [...(groups.get(k) ?? []), r.artifact.artifactId]);
  }
  for (const [base, kids] of groups) {
    if (kids.filter(k => status.get(k) === 'SELECTED').length > 1) out.push(`selection:multiple-selected:${base}`);
  }
  for (const [id, st] of status) if (st === 'SELECTED' && byId.has(id) && !onBoard.has(id)) out.push(`selection:selected-not-on-a-board:${id}`);
  return out;
}

export function validateReviewConvention(bundle) {
  const out = [];
  const sectionIds = new Set(bundle.sectionIds ?? []);
  const evidenceIds = new Set(bundle.evidenceIds ?? []);
  const section = (bundle.review.scales ?? []).find(s => s.scale === 'SECTION');
  const tokens = (text) => [...String(text ?? '').matchAll(/\bSEC-[a-z0-9-]+/g)].map(m => m[0]);
  if (section) {
    const cited = tokens(section.note);
    if (['REFINE', 'BLOCKED'].includes(section.status) && !cited.length) out.push('review:section-note-without-id');
    for (const c of new Set(cited)) if (!sectionIds.has(c)) out.push(`review:unknown-section-id:${c}`);
  }
  for (const s of bundle.review.scales ?? []) for (const e of s.evidenceRefs ?? []) {
    if (/\b(SEC|ACC)-[a-z0-9-]+/.test(e)) out.push(`review:section-id-in-evidence:${e}`);
    else if (!evidenceIds.has(e)) out.push(`review:evidence-unresolved:${e}`);
  }
  return out;
}

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
function main() {
  const root = path.join(here, 'bindings', 'fixtures');
  const exp = readJson(path.join(root, 'expectations.json'));
  const errors = [];
  for (const [kind, fn] of [['lineage', validateLineage], ['review', validateReviewConvention]]) {
    const list = (d) => fs.existsSync(path.join(root, kind, d)) ? fs.readdirSync(path.join(root, kind, d)).filter(f => f.endsWith('.json')).sort() : [];
    const valid = list('valid'), invalid = list('invalid');
    if (!valid.length) errors.push(`${kind}:no-valid-fixtures`);
    for (const f of valid) for (const e of fn(readJson(path.join(root, kind, 'valid', f)))) errors.push(`${kind}:valid:${f}:${e}`);
    for (const f of invalid) {
      const want = exp[kind]?.[f];
      if (!want) { errors.push(`${kind}:invalid:${f}:no-expectation`); continue; }
      const found = fn(readJson(path.join(root, kind, 'invalid', f)));
      if (!found.some(c => c.startsWith(want))) errors.push(`${kind}:invalid:${f}:expected-${want}:found-[${found.join(',')}]`);
    }
    for (const f of Object.keys(exp[kind] ?? {})) if (!invalid.includes(f)) errors.push(`${kind}:expectation-without-fixture:${f}`);
    const src = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8');
    const emitted = [...src.matchAll(/out\.push\(['`]((?:lineage|board|selection|review):[a-z-]+)/g)].map(m => m[1]).filter(c => c.startsWith(kind === 'lineage' ? '' : 'review'));
    const declared = Object.values(exp[kind] ?? {});
    for (const c of emitted) if (kind === 'review' ? c.startsWith('review') : !c.startsWith('review')) if (!declared.some(d => d === c || d.startsWith(`${c}:`))) errors.push(`${kind}:coverage:no-expectation:${c}`);
  }
  if (errors.length) { console.error('VEP_BINDINGS=FAIL'); for (const e of errors) console.error(`- ${e}`); process.exit(2); }
  console.log('VEP_BINDINGS=PASS');
  console.log('limit: lineage passing does not prove uniform lineage across providers; review convention is a static check, not a rendered review');
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
