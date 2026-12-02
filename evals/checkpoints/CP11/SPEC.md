# CP11 — Stress Test

Scope: stress the design lifecycle without mutating canonical design truth when providers fail, evidence becomes stale/conflicting, input is malformed, assets disappear, localization changes, sessions become long, branches race, or budgets exhaust.

Exit requires:
- all mandatory stress categories represented
- fail-closed malformed-input behavior
- stale/conflict evidence handling
- recovery-state preservation
- branch lineage safety
- explicit budget exhaustion behavior
- explicit offline/live separation
