#!/usr/bin/env node
// Executable visual-inspection guard (P0: bounded visual inspection loop).
//
// Enforces the bounded-inspection contract of capabilities/visual-inspection.md
// against schemas/visual-inspection-session.schema.json. This is the same
// deterministic-gate pattern as validate-runtime-transition.mjs: a requested
// action is evaluated against durable session state and is either ALLOWED or
// BLOCKED with a terminal outcome. BLOCK is enforcement — a blocked action
// must not be executed.
//
// CLI (gate entrypoint):
//   node scripts/validate-visual-inspection.mjs SESSION.json ACTION.json [UPDATED_SESSION_OUT]
//     exit 0 = ALLOW (with UPDATED_SESSION_OUT written when requested)
//     exit 2 = VISUAL_INSPECTION_BLOCKED (with the reason + outcome)
//
// Library (harness) mode: import { evaluate, apply, deriveStreak, runPlan }.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function deriveStreak(session) {
  let streak = 0;
  const log = session.actionLog ?? [];
  for (let i = log.length - 1; i >= 0; i--) {
    if (log[i].progressed) break;
    streak++;
  }
  return streak;
}

function block(outcome, reason) {
  return { decision: 'BLOCK', outcome, reason };
}
function allow(reason) {
  return { decision: 'ALLOW', outcome: null, reason };
}

// Pure decision function. Never mutates session or performs I/O.
// Action: { type: 'inspect'|'expand', unitId, purpose, artifactVersion,
//           evidenceHash?, locator?, failureClass?, contextEvicted? }
// contextEvicted is accepted but grants nothing: eviction is not a state
// change, so an evicted reread falls through to the semantic-duplicate rule.
export function evaluate(session, action = {}) {
  const maxAttempts = session.maxAttemptsPerUnit ?? 2;
  const maxExpansions = session.maxExpansions ?? 1;
  const maxStalled = session.maxStalledActions ?? 3;
  if (!session?.id || !session.artifactVersion) {
    return block('INVALID', 'session requires id and artifactVersion');
  }
  if (!action.unitId || !action.purpose || !action.artifactVersion) {
    return block('INVALID', 'action requires unitId, purpose, and artifactVersion');
  }
  const unit = (session.units ?? []).find((u) => u.id === action.unitId);
  const versionChanged = action.artifactVersion !== session.artifactVersion;
  const hasNewEvidence =
    typeof action.evidenceHash === 'string' &&
    action.evidenceHash.length > 0 &&
    action.evidenceHash !== (unit?.lastEvidenceHash ?? null);
  const stalled = session.status === 'STALLED' || deriveStreak(session) >= maxStalled;

  // A real artifact/version change is material new state: always inspectable.
  if (versionChanged) return allow('artifact/version change is material progress');
  if (session.status === 'STOPPED' || stalled) {
    return block('STALLED', `no material progress for ${maxStalled} consecutive actions; visual inspection is stopped`);
  }
  if (unit === undefined) return allow('new inspection unit');
  if (unit.purpose !== action.purpose) {
    return block('INVALID', 'purpose drift on an existing unit; record a new unit instead');
  }
  if (hasNewEvidence) return allow('new evidence on unit');
  if (action.type === 'expand') {
    if ((unit.expansions ?? 0) >= maxExpansions) {
      return block('STOPPED', `expansion ceiling reached (${maxExpansions} per unit)`);
    }
    return allow('bounded expansion');
  }
  // Transient retry is the only legitimate same-state repeat, and only when a
  // real transient failure was recorded on the unit (existing recovery
  // semantics), within the attempt ceiling.
  if (action.failureClass === 'transient') {
    if (unit.lastFailureClass !== 'transient') {
      return block(
        unit.lastEvidenceHash ? 'REUSED' : 'UNRESOLVED',
        'transient retry claimed without a recorded transient failure; treated as semantic duplicate'
      );
    }
    if (unit.attempts >= maxAttempts) {
      return block('STOPPED', `attempt ceiling reached (${maxAttempts} per unit)`);
    }
    return allow('transient retry within recovery semantics');
  }
  // Semantic duplicate: same artifact + version + unit + purpose with no new
  // evidence. Blocked immediately — the attempt ceiling is not a license to
  // repeat unproductive reads; only transient retries (above) consume it.
  return block(
    unit.lastEvidenceHash ? 'REUSED' : 'UNRESOLVED',
    'semantic duplicate: same artifact/version/unit/purpose with no new evidence'
  );
}

// Pure state transition for an ALLOWED action. Returns the next session state.
export function apply(session, action = {}) {
  const s = structuredClone(session);
  s.actionLog ??= [];
  s.units ??= [];
  const maxStalled = s.maxStalledActions ?? 3;
  const versionChanged = action.artifactVersion !== s.artifactVersion;
  let unit = s.units.find((u) => u.id === action.unitId);
  const isNewUnit = unit === undefined;
  const prevHash = unit?.lastEvidenceHash ?? null;
  const hasNewEvidence =
    typeof action.evidenceHash === 'string' &&
    action.evidenceHash.length > 0 &&
    action.evidenceHash !== prevHash;
  if (isNewUnit) {
    unit = {
      id: action.unitId,
      locator: action.locator ?? action.unitId,
      purpose: action.purpose,
      status: 'INSPECTED',
      attempts: 0,
      evidenceRefs: [],
      lastEvidenceHash: null,
      expansions: 0
    };
    s.units.push(unit);
  }
  if (action.type === 'expand') unit.expansions = (unit.expansions ?? 0) + 1;
  unit.attempts += 1;
  if (hasNewEvidence) unit.lastEvidenceHash = action.evidenceHash;
  unit.lastFailureClass = action.failureClass ?? null;
  unit.status = 'INSPECTED';
  if (versionChanged) {
    s.artifactVersion = action.artifactVersion;
    s.status = 'ACTIVE';
    s.terminalReason = null;
  }
  s.nextUnit = action.unitId;
  // Material progress = version change or new evidence. A new unit with no
  // evidence is a promise, not a result: it does not reset the stall breaker
  // (otherwise endless "just one more slice" would never stall — the exact
  // incident pattern this guard exists to stop).
  const progressed = versionChanged || hasNewEvidence;
  s.actionLog.push({
    unitId: action.unitId,
    artifactVersion: action.artifactVersion,
    evidenceHash: hasNewEvidence ? action.evidenceHash : null,
    progressed
  });
  if (!progressed && deriveStreak(s) >= maxStalled) {
    s.status = 'STALLED';
    s.terminalReason = `no material progress for ${maxStalled} consecutive actions`;
  }
  return s;
}

// Deterministic plan runner for regression fixtures under
// evals/fixtures/visual-inspection/. Blocked actions are not applied (the
// guard prevents them), so they never consume budget or append to the log.
export function runPlan(plan) {
  let session = structuredClone(plan.session);
  const results = [];
  for (const step of plan.steps) {
    const verdict = evaluate(session, step.action);
    results.push({ unitId: step.action.unitId, decision: verdict.decision, outcome: verdict.outcome });
    const expected = step.expect;
    const got = verdict.decision === 'ALLOW' ? 'ALLOW' : `BLOCK:${verdict.outcome}`;
    if (got !== expected) {
      throw new Error(`plan "${plan.description}": step ${results.length} unit=${step.action.unitId} expected ${expected}, got ${got} (${verdict.reason})`);
    }
    if (verdict.decision === 'ALLOW') session = apply(session, step.action);
  }
  if (plan.finalStreak != null && deriveStreak(session) !== plan.finalStreak) {
    throw new Error(`plan "${plan.description}": final no-progress streak ${deriveStreak(session)} != expected ${plan.finalStreak}`);
  }
  return session;
}

// ---------- CLI gate ----------
const thisFile = fileURLToPath(import.meta.url);
const invoked = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (invoked === thisFile) {
  const [sessionFile, actionFile, outFile] = process.argv.slice(2);
  if (!sessionFile || !actionFile) {
    console.error('Usage: node scripts/validate-visual-inspection.mjs SESSION.json ACTION.json [UPDATED_SESSION_OUT]');
    process.exit(2);
  }
  const session = JSON.parse(fs.readFileSync(sessionFile, 'utf8'));
  const action = JSON.parse(fs.readFileSync(actionFile, 'utf8'));
  const verdict = evaluate(session, action);
  console.log(`VISUAL_INSPECTION_${verdict.decision}${verdict.outcome ? `:${verdict.outcome}` : ''} unit=${action.unitId ?? '<none>'} reason=${verdict.reason}`);
  if (verdict.decision === 'ALLOW') {
    if (outFile) fs.writeFileSync(outFile, JSON.stringify(apply(session, action), null, 2) + '\n');
    process.exit(0);
  }
  console.error('VISUAL_INSPECTION_BLOCKED');
  process.exit(2);
}
