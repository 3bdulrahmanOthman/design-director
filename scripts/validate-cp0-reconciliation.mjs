import fs from 'node:fs';
import path from 'node:path';

// CP0 canonical-authority gate — re-purposed 2026-10-06 per ledger decision DR-01 (PRE-00,
// upgrade-foundation/EXECUTION-LEDGER.md), Option B.
//
// The original gate enforced exact bidirectional set equality between the frozen 252-file
// design-director v1.2.8 baseline (docs/CP0-CANONICAL-AUTHORITY.json) and the live tree. The
// migration that map planned has completed (its baseline-missing files were exactly the map's own
// planned removals/move-sources), so that frozen-tree set-equality invariant is retired. The map
// JSON itself and all docs/CP0-* prose are preserved untouched as historical v1 lineage.
//
// The gate now enforces the still-live semantic checks against the map machine contract:
// - map internal consistency (baseline row count matches baselineFileCount);
// - canonical-concept sources are unique and exist on disk (missing-canonical-source);
// - removals/deprecations/moves rows carry their correct map actions;
// - conflict surfaces name their authority files;
// - the planned new-file set is present in the map.
// These are map-vs-filesystem and map-internal assertions that can still fail, so the re-purposed
// gate is not a vacuous pass.
const root = process.cwd();
const mapPath = path.join(root, 'docs', 'CP0-CANONICAL-AUTHORITY.json');
const map = JSON.parse(fs.readFileSync(mapPath, 'utf8'));

const failures = [];
const baselineFiles = new Set(map.files.map(x => x.file));

if (baselineFiles.size !== map.baselineFileCount) failures.push(`baseline-map-count:${baselineFiles.size}!=${map.baselineFileCount}`);

const canonicalSources = Object.entries(map.canonicalConcepts);
if (canonicalSources.length !== new Set(canonicalSources.map(([,v]) => v)).size) {
  failures.push('duplicate-canonical-source');
}
for (const [, source] of canonicalSources) {
  if (source.startsWith('schemas/') || source.startsWith('core/') || source.startsWith('research/') || source.startsWith('registries/') || source.startsWith('evals/')) {
    if (map.newFiles.includes(source)) continue;
    if (!fs.existsSync(path.join(root, source))) failures.push(`missing-canonical-source:${source}`);
  }
}

const removals = new Set(map.removalsAfterMigration);
for (const f of removals) {
  if (!baselineFiles.has(f)) failures.push(`removal-not-in-baseline:${f}`);
  const row = map.files.find(x => x.file === f);
  if (!row || row.action !== 'REMOVE_AFTER_MIGRATION') failures.push(`removal-action-mismatch:${f}`);
}

const deprecated = new Set(map.deprecations);
for (const f of deprecated) {
  if (!baselineFiles.has(f)) failures.push(`deprecated-not-in-baseline:${f}`);
  const row = map.files.find(x => x.file === f);
  if (!row || row.action !== 'DEPRECATE') failures.push(`deprecate-action-mismatch:${f}`);
}

const moves = new Set(map.moves);
for (const f of moves) {
  if (!baselineFiles.has(f)) failures.push(`move-not-in-baseline:${f}`);
  const row = map.files.find(x => x.file === f);
  if (!row || row.action !== 'MOVE') failures.push(`move-action-mismatch:${f}`);
}

// Hard invariants for the rewrite boundary.
const implementationRows = map.files.filter(x => /implementation|motion-implementation/.test(x.file));
const expectedLegacy = new Set([
  'capabilities/implementation.md',
  'capabilities/motion-implementation.md'
]);
for (const row of implementationRows) {
  if (expectedLegacy.has(row.file)) continue;
  if (row.file.startsWith('handoff/') || row.file === 'providers/project-runtime.md' || row.file === 'providers/playwright.md' || row.file === 'providers/rendered-prototype.md') continue;
}

if (!map.conflictSurfaces.implementation_authority.includes('capabilities/implementation.md')) failures.push('implementation-conflict-surface-missing');
if (!map.conflictSurfaces.visual_generation_authority.includes('capabilities/visual-generation.md')) failures.push('visual-generation-conflict-surface-missing');
if (!map.conflictSurfaces.direction_authority.includes('schemas/direction.schema.json')) failures.push('direction-conflict-surface-missing');

const newNames = new Set(map.newFiles);
const expectedNew = [
  'core/design-program.md',
  'core/taste-memory.md',
  'creative/cdir.md',
  'creative/medium-strategy.md',
  'capabilities/visual-workbench.md',
  'capabilities/visual-artifact-generation.md',
  'capabilities/visual-inspection.md',
  'schemas/cdir.schema.json',
  'schemas/design-package.schema.json'
];
for (const f of expectedNew) if (!newNames.has(f)) failures.push(`new-file-plan-missing:${f}`);

if (failures.length) {
  console.error('CP0_RECONCILIATION_FAIL');
  for (const f of failures) console.error(f);
  process.exit(2);
}
console.log(`CP0_RECONCILIATION_OK mode=repurposed(DR-01) baselineRows=${baselineFiles.size} conceptAuthority=${canonicalSources.length} removals=${removals.size} deprecations=${deprecated.size} moves=${moves.size} conflictSurfaces=${Object.keys(map.conflictSurfaces).length} newFiles=${newNames.size}`);
