// Writes schemas/freeze-plan.v5.schema.json and schemas/run-set.v5.schema.json (additionalProperties: false throughout).
// The artifact schema is embedded under partARuns.items so one validation covers the whole run set.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const S = path.join(here, '..', 'schemas');
const hex = { type: 'string', pattern: '^[0-9a-f]{64}$' };
const dt = { type: 'string', format: 'date-time' };
const arm = { enum: ['BASELINE', 'CANDIDATE'] };
const obj = (required, properties) => ({ type: 'object', additionalProperties: false, required, properties });
const session = obj(['agentId', 'spawnedAt', 'receivedAt', 'model'], { agentId: { type: 'string', minLength: 1 }, spawnedAt: dt, receivedAt: dt, model: { type: 'string', minLength: 1 }, host: { type: 'string' } });
const decision = { type: 'object' };

const plannedRun = obj(['scenarioId', 'arm', 'runIndex', 'frozen'], { scenarioId: { type: 'string', pattern: '^OS5-[0-9]{2}$|^FX-[0-9]{2}$' }, arm, runIndex: { type: 'integer', minimum: 1, maximum: 2 }, frozen: { type: 'boolean' } });
const freezePlan = {
  ...obj(['schemaVersion', 'kind', 'scenarioId', 'rule', 'recordedAt', 'files', 'sourcePaths', 'plannedRuns', 'frozenRun'], {
    schemaVersion: { const: 5 }, kind: { const: 'FREEZE_PLAN' }, scenarioId: { type: 'string', pattern: '^OS5-[0-9]{2}$|^FX-[0-9]{2}$' }, rule: { const: 'CANDIDATE_RUN_1' }, recordedAt: dt,
    files: obj(['input', 'partAPrompt', 'passBPrompt', 'passBSchema'], { input: hex, partAPrompt: hex, passBPrompt: hex, passBSchema: hex }),
    // Repo-relative paths the declared hashes are bound to, resolved at the plan commit (never the working tree). Further path checks are in lib/plan-commit.mjs.
    sourcePaths: obj(['input', 'partAPrompt', 'passBPrompt', 'passBSchema'], Object.fromEntries(['input', 'partAPrompt', 'passBPrompt', 'passBSchema'].map((k) => [k, { type: 'string', minLength: 1, maxLength: 200, pattern: '^[A-Za-z0-9_][A-Za-z0-9._/-]*$' }]))),
    plannedRuns: { type: 'array', minItems: 4, maxItems: 4, items: plannedRun },
    frozenRun: obj(['arm', 'runIndex'], { arm: { const: 'CANDIDATE' }, runIndex: { const: 1 } })
  }),
  $schema: 'http://json-schema.org/draft-07/schema#', title: 'Freeze plan (v5): written and committed before the first Part A session'
};
const artifact = JSON.parse(fs.readFileSync(path.join(S, 'part-a-artifact.v5.schema.json'), 'utf8'));
delete artifact.$schema; delete artifact.title;
const runSet = {
  $schema: 'http://json-schema.org/draft-07/schema#', title: 'RunSet (v5): all Part A runs of one scenario, freeze plan, Pass B, apply and snapshot',
  ...obj(['schemaVersion', 'kind', 'scenarioId', 'freezePlan', 'freezePlanSha256', 'partARuns'], {
    schemaVersion: { const: 5 }, kind: { const: 'RUN_SET' }, scenarioId: { type: 'string', pattern: '^OS5-[0-9]{2}$|^FX-[0-9]{2}$' },
    freezePlan: (({ $schema, title, ...rest }) => rest)(freezePlan),
    freezePlanSha256: hex,
    freezePlanCommit: obj(['commit', 'path'], { commit: { type: 'string', pattern: '^[0-9a-f]{40}$' }, path: { type: 'string', minLength: 1 } }),
    partARuns: { type: 'array', minItems: 4, maxItems: 4, items: artifact },
    passB: obj(['runId', 'partARunIndex', 'partAOutputHash', 'inputHash', 'session', 'record'], { runId: { type: 'string', minLength: 1 }, partARunIndex: { type: 'integer', minimum: 1 }, partAOutputHash: hex, inputHash: hex, session, record: { type: 'object' } }),
    apply: obj(['appliedFromPartAHash', 'finalHash'], { appliedFromPartAHash: hex, finalHash: hex, final: { type: 'array', items: decision } }),
    frozenPartAAfterPassB: { type: 'array', minItems: 1, items: decision }
  })
};
fs.writeFileSync(path.join(S, 'freeze-plan.v5.schema.json'), JSON.stringify(freezePlan, null, 2) + '\n');
fs.writeFileSync(path.join(S, 'run-set.v5.schema.json'), JSON.stringify(runSet, null, 2) + '\n');
console.log('schemas written');
