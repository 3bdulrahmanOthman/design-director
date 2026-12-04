// Immutable Part A artifact (v5). Hashes are recomputed from content, never trusted from the file.
import crypto from 'node:crypto';

export const canonical = (v) => (Array.isArray(v) ? `[${v.map(canonical).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}` : JSON.stringify(v));
export const sha256 = (text) => crypto.createHash('sha256').update(text).digest('hex');
export const hashJson = (v) => sha256(canonical(v));
const FORBIDDEN_KEYS = ['outcomeStrategyRecord', 'decisionChanges', 'outcomeStrategy', 'strategy', 'activation', 'profile'];
const hex = /^[0-9a-f]{64}$/;

// expected: { inputHash, promptHash } recomputed by the caller from the files on disk.
export function verifyPartAArtifact(a, expected) {
  const errors = [];
  if (a?.schemaVersion !== 5 || a?.kind !== 'PART_A') errors.push('artifact:wrong-kind');
  if (!['BASELINE', 'CANDIDATE'].includes(a?.arm)) errors.push('artifact:bad-arm');
  if (!Number.isInteger(a?.runIndex) || a.runIndex < 1) errors.push('artifact:bad-runIndex');
  if (typeof a?.frozen !== 'boolean') errors.push('artifact:bad-frozen');
  for (const k of ['inputHash', 'promptHash', 'outputHash']) if (!hex.test(a?.[k] ?? '')) errors.push(`artifact:bad-${k}`);
  if (!Array.isArray(a?.decisions) || a.decisions.length === 0) errors.push('artifact:no-decisions');
  else {
    if (hashJson(a.decisions) !== a.outputHash) errors.push('artifact:output-hash-mismatch');
    const ids = new Set();
    for (const d of a.decisions) {
      if (!d?.id || ids.has(d.id)) errors.push(`artifact:bad-or-duplicate-id:${d?.id}`);
      ids.add(d?.id);
      for (const k of FORBIDDEN_KEYS) if (k in d) errors.push(`artifact:strategy-key-in-decision:${k}`);
      if (d.status || d.pendingQuestionId) errors.push(`artifact:status-in-part-a:${d.id}`);
    }
  }
  for (const k of FORBIDDEN_KEYS) if (a && k in a) errors.push(`artifact:strategy-key:${k}`);
  if (expected?.inputHash && a?.inputHash !== expected.inputHash) errors.push('artifact:input-hash-mismatch');
  if (expected?.promptHash && a?.promptHash !== expected.promptHash) errors.push('artifact:prompt-hash-mismatch');
  const s = a?.session;
  if (!s || !s.agentId || !s.spawnedAt || !s.receivedAt) errors.push('artifact:session-provenance-missing');
  else if (Date.parse(s.receivedAt) < Date.parse(s.spawnedAt)) errors.push('artifact:session-time-order');
  if (!a?.createdAt || Number.isNaN(Date.parse(a.createdAt))) errors.push('artifact:bad-createdAt');
  if (a?.strategyVisibleInPass !== false) errors.push('artifact:strategy-visibility-not-attested-false');
  if (s && !('model' in s)) errors.push('artifact:model-field-missing');
  return errors;
}

// Pass B must be spawned after Part A was received and must name the Part A output hash it was given.
export function verifyPassBProvenance(passB, artifact) {
  const errors = [];
  if (passB?.partAOutputHash !== artifact.outputHash) errors.push('passB:part-a-hash-mismatch');
  if (passB?.inputHash !== artifact.inputHash) errors.push('passB:input-hash-mismatch');
  const s = passB?.session;
  if (!s?.agentId || !s.spawnedAt || !s.receivedAt) errors.push('passB:session-provenance-missing');
  else {
    if (s.agentId === artifact.session?.agentId) errors.push('passB:same-session-as-part-a');
    if (Date.parse(s.spawnedAt) < Date.parse(artifact.session?.receivedAt)) errors.push('passB:spawned-before-part-a-completed');
  }
  if (passB && 'baseDecisions' in passB) errors.push('passB:contains-base-decisions');
  if (passB && 'designDecisions' in passB) errors.push('passB:contains-final-list');
  return errors;
}
