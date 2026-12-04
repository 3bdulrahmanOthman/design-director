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
