// Checks that the freeze plan file exists in a git commit made before the first Part A spawn.
// This ties the plan to a commit the coordinator cannot silently rewrite without changing the id. It does not prove what any
// agent saw, and the commit time is the committer's own clock.
import { spawnSync } from 'node:child_process';
import { sha256 } from './artifact.mjs';

const git = (repoDir, args) => spawnSync('git', ['-C', repoDir, ...args], { encoding: 'buffer' });

export function verifyPlanCommitted({ repoDir, commit, relPath, planSha256, firstSpawnAt }) {
  const errors = [];
  const e = (c) => errors.push(`plancommit:${c}`);
  if (!/^[0-9a-f]{40}$/.test(commit ?? '')) { e('bad-commit-id'); return errors; }
  if (git(repoDir, ['cat-file', '-e', `${commit}^{commit}`]).status !== 0) { e('commit-not-found'); return errors; }
  const blob = git(repoDir, ['show', `${commit}:${relPath}`]);
  if (blob.status !== 0) e('file-not-in-commit');
  else if (sha256(blob.stdout) !== planSha256) e('file-in-commit-differs-from-plan');
  const t = git(repoDir, ['show', '-s', '--format=%cI', commit]);
  const when = Date.parse(t.stdout?.toString().trim());
  if (Number.isNaN(when)) e('commit-time-unreadable');
  else if (firstSpawnAt !== undefined && when > Date.parse(firstSpawnAt)) e('committed-after-first-spawn');
  if (git(repoDir, ['merge-base', '--is-ancestor', commit, 'HEAD']).status !== 0) e('commit-not-in-history');
  return errors;
}

// A repo-relative path that is safe to resolve with git against one commit: no absolute path, no traversal, no empty, dot or .git segment.
export function validateRepoPath(p) {
  if (typeof p !== 'string' || p.length === 0 || p.length > 200) return 'not-a-string-or-length';
  if (!/^[A-Za-z0-9_][A-Za-z0-9._/-]*$/.test(p)) return 'illegal-characters-or-leading-char';
  const seg = p.split('/');
  if (seg.some((x) => x === '' || x === '.' || x === '..' || x.toLowerCase() === '.git')) return 'traversal-empty-or-dot-segment';
  return null;
}

const SOURCE_KEYS = ['partAPrompt', 'passBPrompt', 'passBSchema', 'input'];
// Binds every declared hash to the actual file in the plan commit (a git blob, not the working tree and not a session report).
export function verifySourceBlobs({ repoDir, commit, files, sourcePaths }) {
  const errors = [];
  const e = (c) => errors.push(`plancommit:${c}`);
  if (!/^[0-9a-f]{40}$/.test(commit ?? '')) { e('bad-commit-id'); return errors; }
  for (const k of SOURCE_KEYS) {
    const p = sourcePaths?.[k];
    const pe = validateRepoPath(p);
    if (pe) { e(`source-path-invalid:${k}:${pe}`); continue; }
    const ls = git(repoDir, ['ls-tree', '-z', commit, '--', p]);
    const entry = ls.status === 0 ? ls.stdout.toString().split('\0').filter(Boolean) : [];
    if (entry.length !== 1) { e(`source-not-in-commit:${k}`); continue; }
    const m = /^([0-7]{6}) (\w+) ([0-9a-f]{40})\t(.*)$/s.exec(entry[0]);
    if (!m || m[4] !== p) { e(`source-not-in-commit:${k}`); continue; }
    if (m[2] !== 'blob' || !['100644', '100755'].includes(m[1])) { e(`source-not-a-regular-file:${k}`); continue; }
    const blob = git(repoDir, ['cat-file', 'blob', m[3]]);
    if (blob.status !== 0) { e(`source-unreadable:${k}`); continue; }
    if (sha256(blob.stdout) !== files?.[k]) e(`source-hash-differs-from-declared:${k}`);
  }
  return errors;
}
