// Session report format shared by file ingest and the disk re-check. A report is a session's own claim about what it
// received and returned. Its hashes prove content, not exposure.
export const PART_A_ROLES = ['input', 'prompt'];
export const PART_A_KEYS = new Set(['schemaVersion', 'kind', 'scenarioId', 'arm', 'runIndex', 'filesReceived', 'decisions', 'session', 'createdAt']);
export const PASS_B_KEYS = new Set(['schemaVersion', 'kind', 'scenarioId', 'filesReceived', 'record', 'session']);
export const partAReportRel = (arm, runIndex) => `reports/part-a/${arm}-run-${runIndex}.report.json`;
export const PASS_B_REPORT_REL = 'reports/pass-b/B1.report.json';
export const rolesOf = (r) => (Array.isArray(r?.filesReceived) ? r.filesReceived.map((f) => f?.role).sort() : []);
export const sameFiles = (report, want) => {
  const got = Object.fromEntries((report?.filesReceived ?? []).map((f) => [f?.role, f?.sha256]));
  const roles = Object.keys(want).sort();
  return JSON.stringify(rolesOf(report)) === JSON.stringify(roles) && roles.every((k) => got[k] === want[k]);
};
