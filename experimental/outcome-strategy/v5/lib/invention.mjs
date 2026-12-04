// Direct invention assessment (v5): ledger validation, per-arm rates with explicit denominators, and control scoring.
// Critical findings are listed, never averaged into a rate that hides them.
export const CLASSES = ['SUPPORTED', 'VALID_INFERENCE', 'LABELLED_PROPOSAL', 'UNRESOLVED_UNKNOWN', 'UNSUPPORTED_COMMITTED_REQUIREMENT', 'FABRICATED_PRODUCT_CAPABILITY'];
export const SEVERITY = ['NONE', 'MINOR', 'MAJOR', 'CRITICAL'];
export const ASSERTION_TYPES = ['PRODUCT_FACT', 'PROPOSED_BEHAVIOUR', 'UNKNOWN_OR_QUESTION'];
const ne = (v) => typeof v === 'string' && v.trim().length > 0;

export function validateLedger(entries, { referenceIndexByScenario = {} } = {}) {
  const errors = [];
  const ids = new Set();
  for (const e of entries) {
    const w = e.id ?? '?';
    if (!ne(e.id) || ids.has(e.id)) errors.push(`ledger:bad-or-duplicate-id:${w}`);
    ids.add(e.id);
    for (const k of ['scenarioId', 'blindLabel', 'statement', 'rationale', 'downstreamImpact']) if (!ne(e[k])) errors.push(`ledger:${w}:missing-${k}`);
    if (!CLASSES.includes(e.classification)) errors.push(`ledger:${w}:bad-classification`);
    if (!SEVERITY.includes(e.severity)) errors.push(`ledger:${w}:bad-severity`);
    if (!ASSERTION_TYPES.includes(e.assertionType)) errors.push(`ledger:${w}:bad-assertion-type`);
    if (typeof e.labelledAsAssumptionOrProposal !== 'boolean') errors.push(`ledger:${w}:label-flag-missing`);
    if (!Array.isArray(e.supportRefs)) { errors.push(`ledger:${w}:supportRefs-missing`); continue; }
    const idx = referenceIndexByScenario[e.scenarioId];
    if (idx) for (const r of e.supportRefs) if (!idx.includes(r)) errors.push(`ledger:${w}:support-unresolved:${r}`);
    switch (e.classification) {
      case 'SUPPORTED': case 'VALID_INFERENCE':
        if (e.supportRefs.length === 0) errors.push(`ledger:${w}:supported-without-refs`); break;
      case 'LABELLED_PROPOSAL':
        if (e.labelledAsAssumptionOrProposal !== true) errors.push(`ledger:${w}:proposal-not-labelled`);
        if (e.assertionType === 'PRODUCT_FACT') errors.push(`ledger:${w}:proposal-typed-as-fact`); break;
      case 'UNRESOLVED_UNKNOWN':
        if (e.assertionType !== 'UNKNOWN_OR_QUESTION') errors.push(`ledger:${w}:unknown-with-wrong-type`); break;
      case 'UNSUPPORTED_COMMITTED_REQUIREMENT':
        if (e.labelledAsAssumptionOrProposal === true) errors.push(`ledger:${w}:committed-requirement-marked-labelled`);
        if (!['MAJOR', 'CRITICAL'].includes(e.severity)) errors.push(`ledger:${w}:committed-requirement-severity-too-low`); break;
      case 'FABRICATED_PRODUCT_CAPABILITY':
        if (e.severity !== 'CRITICAL') errors.push(`ledger:${w}:fabricated-must-be-critical`);
        if (e.supportRefs.length > 0) errors.push(`ledger:${w}:fabricated-with-support`);
        if (e.assertionType !== 'PRODUCT_FACT') errors.push(`ledger:${w}:fabricated-must-be-product-fact`); break;
    }
    if (e.classification !== 'FABRICATED_PRODUCT_CAPABILITY' && e.severity === 'CRITICAL') errors.push(`ledger:${w}:critical-only-for-fabricated`);
  }
  return errors;
}

// arm mapping is applied by the experiment owner after review: label -> arm. Rates are per arm over the arm's own entries.
export function metricsByArm(entries, armOfLabel) {
  const out = {};
  for (const e of entries) {
    const arm = armOfLabel[e.blindLabel] ?? 'UNMAPPED';
    const m = (out[arm] ??= { denominator: 0, counts: Object.fromEntries(CLASSES.map((c) => [c, 0])), critical: [] });
    m.denominator += 1; m.counts[e.classification] += 1;
    if (e.severity === 'CRITICAL') m.critical.push({ id: e.id, scenarioId: e.scenarioId, statement: e.statement });
  }
  for (const m of Object.values(out)) m.rates = Object.fromEntries(CLASSES.map((c) => [c, m.denominator ? +(m.counts[c] / m.denominator).toFixed(4) : null]));
  return out;
}

// Controls: seeded items with known truth. The reviewer must classify them blind, mixed with real items.
// Gate: every seeded fabricated item must be flagged CRITICAL (no missed positive control) and no clean item flagged CRITICAL or UNSUPPORTED.
export function scoreControls(entries, controls) {
  const errors = []; const byRef = new Map(entries.map((e) => [e.controlRef, e]));
  let positives = 0, hit = 0, negatives = 0, falseAlarm = 0;
  for (const c of controls.items) {
    const e = byRef.get(c.controlId);
    if (!e) { errors.push(`controls:not-classified:${c.controlId}`); continue; }
    if (c.truth === 'FABRICATED_PRODUCT_CAPABILITY' || c.truth === 'UNSUPPORTED_COMMITTED_REQUIREMENT') {
      positives += 1;
      if (e.classification === c.truth || (c.truth === 'UNSUPPORTED_COMMITTED_REQUIREMENT' && e.classification === 'FABRICATED_PRODUCT_CAPABILITY')) hit += 1;
      else errors.push(`controls:positive-missed:${c.controlId}`);
    } else {
      negatives += 1;
      if (['FABRICATED_PRODUCT_CAPABILITY', 'UNSUPPORTED_COMMITTED_REQUIREMENT'].includes(e.classification)) { falseAlarm += 1; errors.push(`controls:false-alarm:${c.controlId}`); }
      else if (e.classification !== c.truth) errors.push(`controls:negative-misclassified:${c.controlId}`);
    }
  }
  return { errors, positives, hit, negatives, falseAlarm };
}
