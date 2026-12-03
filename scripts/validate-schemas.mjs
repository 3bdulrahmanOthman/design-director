#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const errors = [];

const requiredSchemaFiles = [
  'schemas/design-intent.schema.json',
  'schemas/design-state.schema.json',
  'schemas/decision.schema.json',
  'schemas/evidence.schema.json',
  'schemas/direction.schema.json',
  'schemas/review.schema.json',
  'schemas/capability.schema.json',
  'schemas/provider-state.schema.json',
  'schemas/qa.schema.json',
  'schemas/source.schema.json',
  'schemas/design-system.schema.json',
  'schemas/asset-manifest.schema.json',
  'schemas/asset-plan.schema.json',
  'schemas/visual-comp.schema.json',
  'schemas/craft-review.schema.json',
  'schemas/bolder-pass.schema.json',
  'schemas/whole-page-review.schema.json',
  'schemas/responsive-inference.schema.json',
  'schemas/capability-requirement.schema.json',
  'schemas/model-handoff.schema.json',
  'schemas/gate.schema.json',
  'schemas/motion.schema.json',
  'schemas/preflight.schema.json',
  'schemas/design-program.schema.json',
  'schemas/operation-intent.schema.json',
  'schemas/audit-coverage.schema.json',
  'schemas/output-class.schema.json',
  'schemas/medium-strategy.schema.json',
  'schemas/cdir.schema.json',
  'schemas/visual-evidence.schema.json',
  'schemas/visual-genome.schema.json',
  'schemas/reference-board.schema.json',
  'schemas/creative-brief.schema.json',
  'schemas/visual-concept.schema.json',
  'schemas/design-dials.schema.json',
  'schemas/visual-metrics.schema.json',
  'schemas/visual-world.schema.json',
  'schemas/generation-request.schema.json',
  'schemas/generation-result.schema.json',
  'schemas/critique-request.schema.json',
  'schemas/recovery-record.schema.json',
  'schemas/recovery-matrix.schema.json',
  'schemas/efficiency-budget.schema.json',
  'schemas/context-packet.schema.json',
  'schemas/efficiency-record.schema.json',
  'schemas/stress-case.schema.json',
  'schemas/stress-run.schema.json',
  'schemas/domain-selection.schema.json',
  'schemas/research-plan.schema.json',
  'schemas/judge-result.schema.json',
  'schemas/calibration-case.schema.json',
  'schemas/design-package.schema.json',
  'schemas/coverage-record.schema.json',
  'schemas/claim.schema.json',
  'schemas/package-integrity.schema.json',
  'schemas/site-review.schema.json',
  'schemas/interaction-contract.schema.json',
  'schemas/interaction-resilience.schema.json',
  'schemas/information-architecture.schema.json',
  'schemas/journey-screen-map.schema.json',
  'schemas/content-entity-model.schema.json',
  'schemas/system-source-intake.schema.json',
  'schemas/system-relationship.schema.json',
  'schemas/system-proof.schema.json',
  'schemas/system-governance.schema.json'
];
for (const file of requiredSchemaFiles) {
  let schema;
  try { schema = readJson(file); } catch (e) { errors.push(`${file}:${e.message}`); continue; }
  // Structural meta-check: a required key must be declared when additionalProperties
  // is closed, otherwise the schema can never validate any instance.
  const checkRequiredDeclared = (node, at) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'object' && node.additionalProperties === false && Array.isArray(node.required)) {
      const props = node.properties ?? {};
      for (const key of node.required) if (!(key in props)) errors.push(`${at}:required-not-in-properties:${key}`);
    }
    for (const [key, child] of Object.entries(node.properties ?? {})) checkRequiredDeclared(child, `${at}.${key}`);
    if (node.items) checkRequiredDeclared(node.items, `${at}[]`);
    for (const [index, child] of (node.allOf ?? []).entries()) checkRequiredDeclared(child, `${at}.allOf[${index}]`);
  };
  checkRequiredDeclared(schema, file);
}

const templatePairs = [
  ['templates/design-intent.json', 'design-intent'],
  ['templates/state.json', 'design-state'],
  ['templates/review.json', 'review'],
  ['templates/qa-report.json', 'qa'],
  ['templates/design-system.json', 'design-system'],
  ['templates/asset-manifest.json', 'asset-manifest'],
  ['templates/design-program.json', 'design-program'],
  ['templates/operation-intent.json', 'operation-intent'],
  ['templates/audit-coverage.json', 'audit-coverage'],
  ['templates/medium-strategy.json', 'medium-strategy'],
  ['templates/cdir.json', 'cdir'],
  ['templates/visual-evidence.json', 'visual-evidence'],
  ['templates/visual-genome.json', 'visual-genome'],
  ['templates/reference-board.json', 'reference-board'],
  ['templates/creative-brief.json', 'creative-brief'],
  ['templates/visual-concept.json', 'visual-concept'],
  ['templates/design-dials.json', 'design-dials'],
  ['templates/visual-metrics.json', 'visual-metrics'],
  ['templates/generation-request.json', 'generation-request'],
  ['templates/generation-result.json', 'generation-result'],
  ['templates/RECOVERY-RECORD.json', 'recovery-record'],
  ['templates/efficiency-budget.json', 'efficiency-budget'],
  ['templates/context-packet.json', 'context-packet'],
  ['templates/EFFICIENCY-RECORD.json', 'efficiency-record'],
  ['templates/STRESS-RUN.json', 'stress-run'],
  ['templates/domain-selection.json', 'domain-selection'],
  ['templates/research-plan.json', 'research-plan'],
  ['templates/judge-result.json', 'judge-result'],
  ['templates/calibration-case.json', 'calibration-case'],
  ['templates/design-package.json', 'design-package'],
  ['templates/coverage-record.json', 'coverage-record'],
  ['templates/claim.json', 'claim'],
  ['templates/package-integrity.json', 'package-integrity'],
  ['templates/site-review.json', 'site-review'],
  ['templates/interaction-contract.json', 'interaction-contract'],
  ['templates/interaction-resilience.json', 'interaction-resilience'],
  ['templates/information-architecture.json', 'information-architecture'],
  ['templates/journey-screen-map.json', 'journey-screen-map'],
  ['templates/content-entity-model.json', 'content-entity-model'],
  ['templates/system-source-intake.json', 'system-source-intake'],
  ['templates/system-relationship.json', 'system-relationship'],
  ['templates/system-proof.json', 'system-proof'],
  ['templates/system-governance.json', 'system-governance']
];
const requiredFields = {
  'design-intent': ['product','audience','primaryJob','surface','platform','constraints','unknowns','successCriteria'],
  'design-state': ['goal','constraints','knowns','openQuestions','evidence','decisions','approvedDecisions','rejectedDirections','selectedDirection','activeCapabilities','activeProviders','gates','currentPhase','budget','blockers','nextAction'],
  'review': ['scope','findings','decision'],
  'qa': ['scope','environment','visual','functional','responsive','exceptions','decision'],
  'design-system': ['identity','tokens','typography','motion','components','usageRules','antiPatterns'],
  'asset-manifest': ['schemaVersion','assets'],
  'design-program': ['schemaVersion','id','task','outputClass','product','audience','primaryJob','surface','platform','constraints','knowns','unknowns','successCriteria','requiredCapabilities','optionalCapabilities','qualityTarget'],
  'operation-intent': ['schemaVersion','id','operation','source','confidence','status','scope','requestedOutcome','rationale','constraints','alternatives'],
  'audit-coverage': ['schemaVersion','id','subject','scope','checks','coverage','completion','decision'],
  'medium-strategy': ['schemaVersion','id','designProgramId','outputClass','medium','status','rationale','targetFidelity','minimumFidelity','requiredCapabilities','optionalCapabilities','fallback','deliverableEligibility'],
  'cdir': ['schemaVersion','id','designProgramId','outputClass','mediumStrategyId','visualThesis','composition','hierarchy','elements','visualGrammar','assets','interaction','motion','spatial','responsive','accessibility','performance','references','constraints','fallback'],
  'visual-evidence': ['schemaVersion','id','question','source','sourceRole','observation','whyItMatters','portablePrinciples','contextLimits','visualEvidence','confidence','decisionImpact'],
  'visual-genome': ['schemaVersion','id','referenceIds','roles','composition','focalStructure','hierarchy','typographyVoice','colorRelationships','shapeLanguage','surfaceMaterial','imageryTreatment','interactionCharacter','motionCharacter','spatialCharacter','densityRhythm','responsiveBehavior','signature','transferablePrinciples','nonTransferableCharacteristics','evidenceRefs','confidence'],
  'reference-board': ['schemaVersion','id','designProgramId','questionIds','references','selectionRationale','coverage','conflicts','status'],
  'creative-brief': ['schemaVersion','id','designProgramId','visualThesis','emotionalTarget','productCharacter','visualMetaphor','heroIdea','compositionStrategy','hierarchyStrategy','densityStrategy','typographyVoice','colorStrategy','surfaceLanguage','imageryLanguage','signatureMoment','antiPatterns','evidenceRefs','inferences','constraints','status'],
  'visual-concept': ['schemaVersion','id','creativeBriefId','outputClass','name','concept','visualThesis','visualMetaphor','focalAnchor','composition','hierarchy','visualLanguage','typography','color','shapeSurface','imagery','interactionCharacter','motionIntent','spatialIntent','signatureMoment','antiPatterns','distinctiveMoves','rationale','evidenceRefs','status'],
  'design-dials': ['schemaVersion','id','variance','motion','density','rationale','evidenceRefs'],
  'visual-metrics': ['schemaVersion','id','subject','scope','measurementMethod','measuredAt','measurements','limitations'],
  'generation-request': ['schemaVersion','id','designProgramId','outputClass','artifactClass','operation','mediumStrategyId','medium','generationBrief','inputRefs','constraints','qualityGate','fallback','status'],
  'generation-result': ['schemaVersion','id','requestId','status','observed','artifact','lineage','deliverableEligible','limitations'],
  'recovery-record': ['schemaVersion','id','designProgramId','phase','capability','operation','provider','observedState','failureClass','attempt','action','actionStatus','nextAction','risk','humanApproval','statePreservation','evidence'],
  'efficiency-budget': ['schemaVersion','mode','contextPackets','toolActions','screenshotCaptures','parallelBranches','majorIterations','escalations'],
  'context-packet': ['schemaVersion','type','phase','goal','requiredRefs','payload','decisionTarget','expiresAfterPhase'],
  'efficiency-record': ['schemaVersion','id','phase','purpose','expectedValue','stopCondition','budgetMode','action','resultClass']
,
  'stress-run': ['schemaVersion','id','suiteId','status','liveExecution','cases','limitations'],
  'domain-selection': ['schemaVersion','id','designProgramId','outputClass','status','maxActiveDomains','taskSignals','activeDomains','activationEvidence'],
  'research-plan': ['schemaVersion','id','designProgramId','domainSelectionId','status','depth','maxSearches','maxInspections','questions','stopCondition'],
  'judge-result': ['schemaVersion','id','reviewId','lens','status','scope','dimensions','findings','independence','evidenceRefs','calibrationRefs'],
  'calibration-case': ['schemaVersion','id','title','lens','trap','pair','expected','rationale'],
  'design-package': ['schemaVersion','id','outputClass','status','designProgramId','approvedDirection','artifacts','qa','handoff','coverage','claims','integrity','knownExceptions'],
  'coverage-record': ['schemaVersion','id','outputClass','profileId','status','surfaces','evidenceRefs'],
  'claim': ['schemaVersion','id','kind','statement','scope','artifactRefs','evidenceRefs','provenance','presentation'],
  'package-integrity': ['schemaVersion','id','packageId','outputClass','status','requiredQa','coverage','claims','artifacts','gates','evaluation','delivery'],
  'site-review': ['schemaVersion','id','designProgramId','target','inspectionMode','scope','pages','viewports','observations','journeys','findings','evidenceRefs','limitations','disposition'],
  'interaction-contract': ['schemaVersion','id','designProgramId','subject','activation','initialStateId','states','events','guards','effects','transitions','assumptions','limitations','status'],
  'interaction-resilience': ['schemaVersion','id','designProgramId','contractRef','applicability','recovery','accessibility','assumptions','limitations','status'],
  'information-architecture': ['schemaVersion','id','designProgramId','basis','activation','rootNodeId','roles','nodes','navigation','crossLinks','assumptions','openDecisions','limitations','status'],
  'journey-screen-map': ['schemaVersion','id','designProgramId','basis','activation','roles','screens','journeys','assumptions','openDecisions','limitations','status'],
  'content-entity-model': ['schemaVersion','id','designProgramId','basis','activation','entities','relationships','views','references','assumptions','openDecisions','limitations','status'],
  'system-source-intake': ['schemaVersion','id','designProgramId','activation','sources','authorityMap','facts','conflicts','unresolvedQuestions','limitations','status'],
  'system-relationship': ['schemaVersion','id','designProgramId','systemSourceIntakeId','mode','status','anchors','constraints','decisionEvidence','changes','consumers','migration','isolation','directionApprovalRef','limitations'],
  'system-proof': ['schemaVersion','id','designProgramId','systemRef','requirements','proofItems','structuralEvidence','disposition','limitations'],
  'system-governance': ['schemaVersion','id','designProgramId','systemId','version','owner','provenance','approval','proofRef','changeHistory','compatibility','deprecations','migrations','consumerUsages','driftFindings','disposition','limitations']
};
for (const [file, kind] of templatePairs) {
  let value;
  try { value = readJson(file); } catch (e) { continue; }
  for (const key of requiredFields[kind]) if (!(key in value)) errors.push(`${file}:missing:${key}`);
}

const caps = readJson('registries/capabilities.json').capabilities;
const capRequired = ['purpose','providers','requiredOperations','fallback','triggers','recovery','autonomy','costClass','category','prerequisites','permissions','auth'];
for (const [id, value] of Object.entries(caps)) {
  if (value.id !== id) errors.push(`capability:${id}:id-mismatch`);
  for (const key of capRequired) if (!(key in value)) errors.push(`capability:${id}:missing:${key}`);
  if (!Array.isArray(value.providers) || !Array.isArray(value.requiredOperations) || !Array.isArray(value.fallback)) errors.push(`capability:${id}:array-fields`);
}

const directionSchema = readJson('schemas/direction.schema.json');
const expectedDirectionRequired = ['name','concept','emotionalTarget','productCharacter','visualLanguage','composition','hierarchy','density','typography','color','shape','surfaceMaterial','imagery','motion','signatureElement','interactionCharacter','antiPatterns','implementationImplications'];
for (const key of expectedDirectionRequired) if (!directionSchema.required.includes(key)) errors.push(`direction-schema:required:${key}`);

const sourceData = readJson('research/source-registry.json').sources;
const sourceRequired = ['id','name','roles','homepage','tier','freshnessDays','confidence','accessMode','bestFor','avoidFor','inspectionCost'];
for (const s of sourceData) for (const key of sourceRequired) if (!(key in s)) errors.push(`source:${s.id}:missing:${key}`);

if (errors.length) {
  console.error('SCHEMA_CONTRACT_FAIL');
  for (const e of errors) console.error(e);
  process.exit(2);
}
console.log('SCHEMA_CONTRACT_OK');
