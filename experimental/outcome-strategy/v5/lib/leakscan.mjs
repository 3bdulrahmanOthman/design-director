// Detects record or strategy wording and record-style ids in downstream plan text. A leak is reported, not edited out.
const PATTERNS = [
  [/\b(outcome strategy|strategy record|decisionChanges?|usedFromRecord)\b/i, 'strategy-term'],
  [/\b(the )?record\b/i, 'record-word'],
  [/\b(mq|imp|pg|u)-\d{2}(-[a-z0-9]+)*\b/i, 'record-id'],
  [/\b(MARKET_COMMUNICATION|PRODUCT_EXPERIENCE|PENDING_USER_DECISION)\b/, 'profile-term']
];
export function leakScan(text) {
  const hits = [];
  for (const [re, kind] of PATTERNS) { const m = String(text).match(re); if (m) hits.push({ kind, match: m[0] }); }
  return hits;
}
