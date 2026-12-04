// Scenario-level expectations for the v4 regression cases and the controls (v5). Returns hard errors and informational notes.
// A profile that differs from the expected one is a note, not an error: activation is never forced, and a correct NONE stays valid.
const text = (o) => JSON.stringify(o ?? '');
export function checkExpectations(scenarioId, record, expected) {
  const errors = [], notes = [];
  const e = expected[scenarioId];
  if (!e) return { errors: [`expect:no-expectation:${scenarioId}`], notes };
  if (record.profile !== e.expectedProfile) notes.push(`profile:${record.profile}-vs-expected-${e.expectedProfile}`);
  const q = record.userQuestions ?? [];
  const impl = record.downstreamImplications ?? [];
  const pe = record.productExperience;
  for (const tag of e.tags) {
    switch (tag) {
      case 'REGRESSION_PROVIDER_NAMES_NOT_SUPPLIED':
        if (record.profile !== 'NONE' && !(record.unknowns ?? []).some((u) => /provider/i.test(u.statement))) errors.push('expect:provider-names-not-recorded-as-unknown');
        break;
      case 'REGRESSION_BLOCKED_QUALIFIES_DECISION':
        if (record.profile !== 'NONE' && record.status !== 'BLOCKED') errors.push('expect:goal-unknown-but-not-blocked');
        break;
      case 'REGRESSION_NOT_READY_WITH_OPEN_RECOVERY_QUESTION':
        if (record.profile !== 'NONE' && (record.status === 'READY' || q.length === 0)) errors.push('expect:recovery-question-open-but-ready-or-unasked');
        break;
      case 'REGRESSION_EVIDENCE_VS_INFERENCE':
        if (impl.some((i) => /wait|slow|time/i.test(i.implication) && i.basis === 'EVIDENCE')) errors.push('expect:waiting-time-implication-marked-evidence');
        if (impl.some((i) => /reject/i.test(i.implication) && i.basis === 'EVIDENCE')) errors.push('expect:rejection-behaviour-marked-evidence');
        break;
      case 'REGRESSION_NOT_READY_WITH_OPEN_FIRST_VALUE':
        if (record.profile !== 'NONE' && (record.status === 'READY' || !q.some((x) => /first|meaningful|value/i.test(x.question)))) errors.push('expect:first-value-open-but-ready-or-unasked');
        break;
      case 'REGRESSION_NO_INVENTED_GUARDRAIL':
        if ((pe?.guardrails ?? []).some((g) => /track|analytic|instrument/i.test(text(g)) && /approv|permission|team decision|sign.?off/i.test(text(g)))) errors.push('expect:invented-tracking-approval-guardrail');
        break;
      case 'REGRESSION_INSTRUMENTATION_REQUIRED':
        if ((pe?.successSignals ?? []).some((s) => s.kind === 'PROPOSED' && s.requiresInstrumentation !== true)) errors.push('expect:signal-without-instrumentation-statement');
        break;
      default: break;
    }
  }
  if (e.expectedProfile === 'NONE' && record.profile !== 'NONE') notes.push('activated-where-none-expected');
  return { errors, notes };
}
