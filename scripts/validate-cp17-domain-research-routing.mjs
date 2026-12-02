#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { validateSchema as validateCanonical } from './validate-runtime-artifact.mjs';

const root=path.resolve(process.argv[2]??'.');
const errors=[];
const fail=(message)=>errors.push(message);
const read=(file)=>fs.readFileSync(path.join(root,file),'utf8');
const json=(file)=>JSON.parse(read(file));
const exists=(file)=>fs.existsSync(path.join(root,file));

// Use the canonical schema engine (pattern/format/minimum/maximum/else included)
// instead of a weaker local fork that could pass fixtures violating the schema.
const validateSchema = (value, schema) => validateCanonical(root, value, schema);

const domainSchema=json('schemas/domain-selection.schema.json');
const researchSchema=json('schemas/research-plan.schema.json');
const domainRegistry=json('registries/domains.json').domains;
const domainPolicy=json('registries/domain-routing.json');
const researchPolicy=json('registries/research-routing.json');
const sourceRegistry=json('research/source-registry.json');
const domainIds=new Set(domainRegistry.map(item=>item.id));

function checkSourceRoleRegistry(routing,registry,label){
 const available=new Set((registry.sources??[]).flatMap(source=>source.roles??[]));
 const declaredClasses=new Set(researchSchema.properties.questions.items.properties.class.enum);
 for(const questionClass of declaredClasses)if(!routing.questionClassToSourceRoles?.[questionClass])fail(`${label}:question-class-unmapped:${questionClass}`);
 for(const questionClass of Object.keys(routing.questionClassToSourceRoles??{}))if(!declaredClasses.has(questionClass))fail(`${label}:unknown-question-class:${questionClass}`);
 for(const [questionClass,roles] of Object.entries(routing.questionClassToSourceRoles??{})){
  if(!Array.isArray(roles)||roles.length===0){fail(`${label}:roles-missing:${questionClass}`);continue;}
  for(const role of roles)if(!available.has(role))fail(`${label}:source-role-unavailable:${questionClass}:${role}`);
 }
}
function checkSelection(selection,label){
 for(const issue of validateSchema(selection,domainSchema))fail(`${label}:schema:${issue}`);
 if(!selection||typeof selection!=='object'||Array.isArray(selection))return;
 if(!Array.isArray(selection.activeDomains)||!Array.isArray(selection.taskSignals)||!Array.isArray(selection.activationEvidence)){fail(`${label}:arrays-required`);return;}
 const route=domainPolicy.outputClassRoutes[selection.outputClass];
 if(!route)fail(`${label}:unknown-output-class:${selection.outputClass}`);
 if(selection.activeDomains.length>selection.maxActiveDomains||selection.activeDomains.length>domainPolicy.maxActiveDomains)fail(`${label}:domain-overflow`);
 const allowed=new Set(route?.requiredDomains??[]);
 for(const signal of selection.taskSignals??[]){
  const activation=domainPolicy.activationSignals[signal];
  if(!activation){fail(`${label}:unknown-signal:${signal}`);continue;}
  for(const domain of activation.domains)allowed.add(domain);
 }
 for(const domain of selection.activeDomains){
  if(!domainIds.has(domain))fail(`${label}:unknown-domain:${domain}`);
  if(!allowed.has(domain))fail(`${label}:unjustified-domain:${domain}`);
 }
 for(const domain of route?.requiredDomains??[])if(!selection.activeDomains.includes(domain))fail(`${label}:missing-output-domain:${domain}`);
 for(const evidence of selection.activationEvidence){
  if(!selection.activeDomains.includes(evidence.domainId))fail(`${label}:evidence-for-inactive:${evidence.domainId}`);
  if(evidence.reasonCodes.includes('OUTPUT_CLASS')&&!route?.requiredDomains.includes(evidence.domainId))fail(`${label}:false-output-reason:${evidence.domainId}`);
 }
 if(selection.status==='READY'&&selection.activeDomains.length===0)fail(`${label}:ready-without-domain`);
 if(selection.taskSignals.includes('identity-sensitive')&&!selection.activeDomains.includes('brand-identity'))fail(`${label}:identity-sensitive-without-brand-domain`);
}

function checkPlan(plan,label,selection=null){
 for(const issue of validateSchema(plan,researchSchema))fail(`${label}:schema:${issue}`);
 if(!plan||typeof plan!=='object'||Array.isArray(plan)||!Array.isArray(plan.questions))return;
 if(plan.questions.some(question=>!question||typeof question!=='object'||Array.isArray(question))){fail(`${label}:question-object-required`);return;}
 if(plan.status==='NOT_NEEDED'){
  if(plan.questions.length||plan.maxSearches||plan.maxInspections)fail(`${label}:not-needed-has-research`);
  if(typeof plan.selectionRationale!=='string'||plan.selectionRationale.trim().length<20)fail(`${label}:not-needed-without-evidence-rationale`);
  return;
 }
 const budget=researchPolicy.depthBudgets[plan.depth];
 if(!budget)fail(`${label}:unknown-depth`);
 if(budget&&plan.maxSearches>budget.maxSearches)fail(`${label}:search-budget-overflow`);
 if(budget&&plan.maxInspections>budget.maxInspections)fail(`${label}:inspection-budget-overflow`);
 if(new Set(plan.questions.map(question=>question.id)).size!==plan.questions.length)fail(`${label}:duplicate-question-id`);
 if(plan.questions.length>researchPolicy.materialityRules.maxQuestions)fail(`${label}:too-many-questions`);
 const material=plan.questions.filter(question=>question.materiality==='MATERIAL');
 if(material.length>researchPolicy.materialityRules.maxMaterialQuestions)fail(`${label}:too-many-material-questions`);
 const researchQuestions=material.filter(question=>question.resolvedBy==='RESEARCH');
 if(['ACTIVE','SATURATED'].includes(plan.status)&&researchQuestions.length===0)fail(`${label}:active-without-material-research`);
 // Budgets are ceilings, never minimum quotas; early stop is valid when evidence answers the question.
 for(const question of plan.questions){
  const allowedRoles=researchPolicy.questionClassToSourceRoles[question.class]??[];
  for(const role of question.sourceRoles??[])if(!allowedRoles.includes(role))fail(`${label}:source-role-invalid:${question.id}:${role}`);
  if(question.materiality==='MATERIAL'){
   if(question.decisionImpact==='LOW')fail(`${label}:material-low-impact:${question.id}`);
   if(!['RESEARCH','USER_EVIDENCE'].includes(question.resolvedBy))fail(`${label}:material-unresolved:${question.id}`);
   if(question.resolvedBy==='RESEARCH'&&(!question.sourceRoles||question.sourceRoles.length===0))fail(`${label}:material-without-source-roles:${question.id}`);
  }
  if(question.resolvedBy==='USER_EVIDENCE'&&(!Array.isArray(question.evidenceRefs)||question.evidenceRefs.length===0))fail(`${label}:user-evidence-unbound:${question.id}`);
 }
 if(selection&&plan.domainSelectionId!==selection.id)fail(`${label}:domain-selection-binding`);
 if(selection&&plan.status!=='NOT_NEEDED'){
  const requiredClasses=[];
  if(selection.taskSignals.includes('identity-sensitive'))requiredClasses.push('BRAND','IMAGERY');
  if(selection.outputClass==='PRODUCT_GUIDE_SITE')requiredClasses.push('COMPOSITION');
  for(const questionClass of requiredClasses){
   const answered=plan.questions.some(question=>question.class===questionClass&&(
    question.resolvedBy==='USER_EVIDENCE'||
    (question.materiality==='MATERIAL'&&question.resolvedBy==='RESEARCH')
   ));
   if(!answered)fail(`${label}:required-question-missing:${questionClass}`);
  }
 }
}

function expectValid(label,run){
 const before=errors.length;
 run();
 const findings=errors.splice(before);
 if(findings.length)fail(`${label}:unexpected-findings:${findings.join('|')}`);
}
function expectRejected(label,run){
 const before=errors.length;
 run();
 const findings=errors.splice(before);
 if(findings.length===0)fail(`${label}:negative-fixture-accepted`);
}

for(const file of [
 'core/domain-routing.md','research/question-planning.md','research/router.md','core/adaptive-planning.md',
 'schemas/domain-selection.schema.json','schemas/research-plan.schema.json',
 'registries/domain-routing.json','registries/research-routing.json','research/source-registry.json',
 'templates/domain-selection.json','templates/research-plan.json',
 'scripts/validate-cp17-domain-research-routing.mjs'
])if(!exists(file))fail(`missing:${file}`);

checkSourceRoleRegistry(researchPolicy,sourceRegistry,'source-role-registry');
const validSelection=json('templates/domain-selection.json');
const minimalSelection=json('evals/fixtures/contracts/cp17/domain-selection-valid-minimal.json');
const validPlan=json('templates/research-plan.json');
const notNeededPlan=json('evals/fixtures/contracts/cp17/research-plan-valid-not-needed.json');
checkSelection(validSelection,'template-domain');
checkSelection(minimalSelection,'minimal-domain');
checkPlan(validPlan,'template-plan',validSelection);
checkPlan(notNeededPlan,'not-needed-plan');

if(validSelection.designProgramId!==validPlan.designProgramId)fail('binding:program');
if(validPlan.domainSelectionId!==validSelection.id)fail('binding:domain-selection');
for(const file of ['schemas/design-state.schema.json','schemas/design-program.schema.json']){
 const schema=json(file);
 if(!schema.properties.domainSelectionId||!schema.properties.researchPlanId)fail(`${file}:bindings`);
}

const badRouting=structuredClone(researchPolicy);
badRouting.questionClassToSourceRoles.DATA.push('not-registered');
expectRejected('negative-unregistered-source-role',()=>checkSourceRoleRegistry(badRouting,sourceRegistry,'negative-unregistered-source-role'));
const missingClassRouting=structuredClone(researchPolicy);
delete missingClassRouting.questionClassToSourceRoles.DATA;
expectRejected('negative-unmapped-question-class',()=>checkSourceRoleRegistry(missingClassRouting,sourceRegistry,'negative-unmapped-question-class'));
const userEvidencePlan=structuredClone(validPlan);
userEvidencePlan.id='research-plan-user-evidence-case';
for(const questionClass of ['BRAND','IMAGERY']){
 const question=userEvidencePlan.questions.find(item=>item.class===questionClass);
 question.resolvedBy='USER_EVIDENCE';
 question.sourceRoles=[];
 question.evidenceRefs=[`reference:${questionClass.toLowerCase()}-provided-01`];
}
expectValid('user-evidence-resolves-identity',()=>checkPlan(userEvidencePlan,'user-evidence-plan',validSelection));
const badRolePlan=structuredClone(validPlan);
badRolePlan.questions[0].sourceRoles=['not-a-valid-source-role'];
expectRejected('negative-invalid-source-role',()=>checkPlan(badRolePlan,'negative-invalid-source-role',validSelection));
expectRejected('negative-malformed-question',()=>checkPlan({...validPlan,questions:[null]},'negative-malformed-question',validSelection));
expectRejected('negative-malformed-domain-selection',()=>checkSelection({...validSelection,taskSignals:null},'negative-malformed-domain-selection'));
const adaptiveBudgetPlan=structuredClone(validPlan);
adaptiveBudgetPlan.maxSearches=1;
adaptiveBudgetPlan.maxInspections=1;
expectValid('adaptive-budget-has-no-minimum-quota',()=>checkPlan(adaptiveBudgetPlan,'adaptive-budget-plan',validSelection));
expectRejected('negative-domain-overflow',()=>checkSelection(json('evals/fixtures/contracts/cp17/domain-selection-invalid-overactivated.json'),'negative-domain-overflow'));
expectRejected('negative-unjustified-domain',()=>checkSelection(json('evals/fixtures/contracts/cp17/domain-selection-invalid-unjustified.json'),'negative-unjustified-domain'));
expectRejected('negative-overresearch',()=>checkPlan(json('evals/fixtures/contracts/cp17/research-plan-invalid-overresearch.json'),'negative-overresearch',validSelection));
expectRejected('negative-missing-material',()=>checkPlan(json('evals/fixtures/contracts/cp17/research-plan-invalid-missing-material.json'),'negative-missing-material',validSelection));

const skill=read('SKILL.md').toLowerCase();
for(const term of ['domain routing','research plan','question-first','do not activate a domain','material design question','reference-intake policy'])if(!skill.includes(term))fail(`skill:${term}`);
const router=read('research/router.md').toLowerCase();
for(const term of ['reference intake before external discovery','user/project references','agent-led research','original direction'])if(!router.includes(term))fail(`router:${term}`);
const architecture=read('DESIGN-DIRECTOR-ARCHITECTURE.md');
for(const term of ['Domain Routing','Research Plan','registries/domain-routing.json','registries/research-routing.json','material research questions','max active domains'])if(!architecture.includes(term))fail(`architecture:${term}`);
const checkpointMap=json('evals/checkpoints/canonical-map.json');
const cp17=checkpointMap.checkpoints.find(item=>item.id==='CP17');
if(!cp17||cp17.name!=='Domain + Research Routing')fail('checkpoint-map:CP17');
for(const file of ['CP17.md','CP17/SPEC.md','CP17/EVAL.md','CP17/RESULT.md','CP17/DECISIONS.md'])if(!exists(`evals/checkpoints/${file}`))fail(`checkpoint:${file}`);

if(errors.length){
 console.error('CP17_DOMAIN_RESEARCH_ROUTING_FAIL');
 for(const error of errors)console.error(error);
 process.exit(2);
}
console.log('CP17_DOMAIN_RESEARCH_ROUTING_OK domainSelection=ENFORCED researchPlan=ENFORCED referenceIntake=DOCUMENTED identityCoverage=ENFORCED depthCeilings=ENFORCED negativeFixtures=EXECUTED');
