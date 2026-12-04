#!/usr/bin/env python3
"""Regenerates prototype/fixtures from one base bundle plus one targeted mutation per negative case.
Fictional product only. Run from this directory: python3 make-fixtures.py"""
import copy, json, os

def effect(i, purpose, family, target):
    return {"id": f"FX-{i}", "purpose": purpose, "family": family, "target": target,
            "treatment": "Single matte layer with a 1px inner border at low opacity",
            "intensity": "Low; one layer, no blur",
            "combination": "Used alone on this target; not combined with another surface effect",
            "contrastImpact": "Text on the surface keeps at least the base contrast ratio",
            "performanceCost": "Static, no repaint on scroll",
            "staticFallback": "Flat fill with the same border color",
            "reducedMotion": "NOT_APPLICABLE: no motion in this effect"}

def icon(i, kind="INTERFACE_ICON", role="SEMANTIC", name="Calendar", encodes=None):
    return {"id": f"IC-{i}", "kind": kind, "role": role, "family": "outline-24",
            "strokeFill": "STROKE" if kind == "INTERFACE_ICON" else "NOT_APPLICABLE",
            "sizing": "24px on a 4px grid, optical center aligned",
            "accessibleName": name if role == "SEMANTIC" else None, "encodes": encodes,
            "rtlBehavior": "Mirrors only when the glyph implies direction", "assetRef": None}

def section(i, pattern, idea, source, assets=None, **kw):
    s = {"id": f"SEC-{i}", "materiality": "MATERIAL",
         "materialityReason": "Carries a decision the visitor must make or understand",
         "sourceRefs": [source], "purpose": f"Purpose of the {i} section for the visitor's task",
         "dominantIdea": idea, "compositionPattern": pattern,
         "focalAnchor": f"Primary visual in the {i} section",
         "readingPath": "Headline, then the primary visual, then the supporting copy",
         "textVisualBalance": "Visual leads, copy supports",
         "assetRefs": assets or [], "effects": [], "iconography": [],
         "interactionRefs": [], "motionRefs": [],
         "responsive": "Recomposes into a single column with the visual first, not a shrunken desktop layout",
         "accessibility": "Visual has a text alternative; focus order follows the reading path",
         "performance": "Primary visual under the page weight budget",
         "acceptance": [{"id": f"ACC-{i}-1", "criterion": f"The {i} section shows its dominant idea at 375px and 1440px",
                         "status": "PLANNED", "evidenceRef": None}]}
    s.update(kw)
    return s

def base():
    plan = {
     "schemaVersion": 1, "id": "VEP-fieldnote-launch", "designProgramId": "DP-fieldnote", "status": "DRAFT",
     "activation": {"status": "PLANNED", "reason": "Public launch page where visual identity affects the decision"},
     "basis": {"visualWorldId": "VW-fieldnote", "creativeBriefId": "CB-fieldnote", "visualConceptId": "VC-fieldnote-b",
               "assetPlanId": "AP-fieldnote", "screenMapRef": "JSM-fieldnote"},
     "ambition": {"class": "EXPRESSIVE", "rationale": "Public launch page for a new product; the first impression decides trial sign-ups"},
     "page": {"narrative": "From the scheduling problem, to the product answering it, to proof and the next step",
              "focalSequence": "Hero product view, then the route diagram, then the integration map, then the plan comparison",
              "rhythm": {"repeatedGrammar": False, "justification": None},
              "antiGenericMoves": ["No uniform feature card grid", "Hero shows the real scheduling view, not an abstract gradient"]},
     "sections": [
       section("hero", "layered product showcase", "The day's route is the product: a live schedule layered over a map", "SCR-home", ["ASSET-hero-ui"],
               effects=[effect("hero-depth", "DEPTH", "DEPTH", "Schedule panel over the map")],
               iconography=[icon("hero-1", name="Open schedule"), icon("hero-2", name="Add job")],
               motionRefs=["route-draw"], interactionRefs=["IX-schedule-drag"]),
       section("how", "narrative sequence", "Three steps shown as one continuous route line", "SCR-how", ["ASSET-route-line"]),
       section("integrations", "architecture diagram", "Fieldnote sits between the dispatcher and the tools the crew already uses", "SCR-integrations", ["ASSET-integration-map"],
               iconography=[icon("int-1", kind="DIAGRAM", name="Integration map", encodes="Data flow between the scheduler, accounting and messaging tools")]),
       section("pricing", "comparison table", "Plans compared on the one question that separates them: crew size", "SCR-pricing", [])],
     "ledger": [{"id": "DEC-hero-composition", "sectionId": "SEC-hero", "selected": "Layered product showcase",
                 "rejected": [{"option": "Full-bleed lifestyle photo", "reason": "Hides the product and reads as generic field-service stock imagery"}],
                 "rationale": "The product view is the strongest proof available and no photography is licensed", "evidenceRefs": ["EV-styleframe-hero"]}],
     "board": {"status": "INTERNAL", "userChoice": {"asked": False, "answer": "NONE", "source": None},
               "artifactRefs": ["ART-board-1"], "inspectionRefs": ["UNIT-hero-1440"], "limitation": None},
     "limitations": ["Rendered evidence is not attached; all acceptance items are PLANNED"]}
    ctx = {"records": {"visualWorldIds": ["VW-fieldnote"], "creativeBriefIds": ["CB-fieldnote"], "visualConceptIds": ["VC-fieldnote-b"],
                       "referenceAnalysisIds": [], "systemRelationshipIds": ["SR-fieldnote"], "screenMapIds": ["JSM-fieldnote"], "assetPlanIds": ["AP-fieldnote"], "mediumStrategyIds": []},
           "sourceIds": ["SCR-home", "SCR-how", "SCR-integrations", "SCR-pricing"],
           "assetIds": ["ASSET-hero-ui", "ASSET-route-line", "ASSET-integration-map"],
           "interactionIds": ["IX-schedule-drag"], "motionRefNames": ["route-draw"],
           "evidenceIds": ["EV-styleframe-hero", "EV-render-hero-1440"], "inspectionUnitIds": ["UNIT-hero-1440"],
           "artifacts": [{"id": "ART-board-1", "retrieved": True}],
           "taskComplexity": "COMPLEX", "explicitBoardRequest": False, "priorBoardQuestions": 0}
    return {"plan": plan, "context": ctx}

def mk(f):
    b = base(); f(b); return b

def sec(b, i): return b["plan"]["sections"][i]

valid, invalid, expect = {}, {}, {}

# ---- valid
valid["expressive-launch-page"] = base()
def skipped(b):
    p = b["plan"]
    p["activation"] = {"status": "SKIPPED", "reason": "One-section landing page; the concept already decides the composition"}
    p["sections"] = []; p["ledger"] = []
    p["board"] = {"status": "NOT_USED", "userChoice": {"asked": False, "answer": "NONE", "source": None}, "artifactRefs": [], "inspectionRefs": [], "limitation": None}
    p["page"]["antiGenericMoves"] = []
    b["context"]["taskComplexity"] = "SIMPLE"
valid["skipped-simple-task"] = mk(skipped)
def functional(b):
    p = b["plan"]
    p["ambition"] = {"class": "FUNCTIONAL", "rationale": "Operational dispatch dashboard; task speed and legibility outrank atmosphere"}
    p["page"]["rhythm"] = {"repeatedGrammar": True, "justification": "Dense tabular regions repeat on purpose so the dispatcher scans one grammar"}
    p["sections"] = [section(n, "data table", f"Dense scannable table for {n}", "SCR-home") for n in ("jobs", "crews", "invoices")]
    p["ledger"] = []; p["board"]["artifactRefs"] = []; p["board"]["inspectionRefs"] = []
    p["board"]["status"] = "NOT_USED"
valid["functional-justified-repetition"] = mk(functional)
def explicit(b):
    p = b["plan"]; p["board"]["status"] = "DELIVERABLE"
    p["board"]["userChoice"] = {"asked": False, "answer": "EXPLICIT_REQUEST", "source": "User message asking for an editable design file"}
    b["context"]["explicitBoardRequest"] = True
valid["explicit-board-request-no-question"] = mk(explicit)
def asked_internal(b):
    p = b["plan"]; p["board"]["userChoice"] = {"asked": True, "answer": "INTERNAL", "source": "User reply to the one-time board question"}
valid["question-asked-once-internal"] = mk(asked_internal)
def asked_deliver(b):
    p = b["plan"]; p["board"]["status"] = "DELIVERABLE"
    p["board"]["userChoice"] = {"asked": True, "answer": "DELIVER", "source": "User reply to the one-time board question"}
valid["question-asked-once-deliver"] = mk(asked_deliver)
def blocked(b):
    p = b["plan"]
    p["board"] = {"status": "BLOCKED", "userChoice": {"asked": False, "answer": "NONE", "source": None}, "artifactRefs": [], "inspectionRefs": [],
                  "limitation": "No workbench provider with create-or-edit-artifact and retrieve-artifact is available; no editable board exists"}
    p["limitations"].append("Board not created; direction explored through specification only")
valid["board-blocked-no-provider"] = mk(blocked)
def observed(b):
    a = sec(b, 0)["acceptance"][0]; a["status"] = "OBSERVED"; a["evidenceRef"] = "EV-render-hero-1440"
valid["acceptance-observed-with-evidence"] = mk(observed)

# ---- invalid (one targeted defect each)
def add(name, code, f): invalid[name] = mk(f); expect[name + ".json"] = code
def missing_idea(b): del sec(b, 1)["dominantIdea"]
add("missing-dominant-idea", "section:missing-expression", missing_idea)
def no_acc(b): sec(b, 1)["acceptance"] = []
add("no-acceptance", "section:no-acceptance", no_acc)
def no_source(b): sec(b, 1)["sourceRefs"] = []
add("no-source", "section:no-source", no_source)
def obs_noev(b): a = sec(b, 0)["acceptance"][0]; a["status"] = "OBSERVED"
add("observed-without-evidence", "acceptance:observed-without-evidence", obs_noev)
def obs_badev(b): a = sec(b, 0)["acceptance"][0]; a["status"] = "OBSERVED"; a["evidenceRef"] = "EV-missing"
add("observed-unresolved-evidence", "acceptance:unresolved-evidence", obs_badev)
def planned_ev(b): sec(b, 0)["acceptance"][0]["evidenceRef"] = "EV-render-hero-1440"
add("planned-with-evidence", "acceptance:planned-with-evidence", planned_ev)
def bad_asset(b): sec(b, 1)["assetRefs"] = ["ASSET-missing"]
add("unresolved-asset-ref", "ref:unresolved-asset", bad_asset)
def bad_src(b): sec(b, 1)["sourceRefs"] = ["SCR-missing"]
add("unresolved-source-ref", "ref:unresolved-source", bad_src)
def bad_motion(b): sec(b, 0)["motionRefs"] = ["spin-everything"]
add("unresolved-motion-ref", "ref:unresolved-motion", bad_motion)
def dup_ref(b): sec(b, 0)["assetRefs"] = ["ASSET-hero-ui", "ASSET-hero-ui"]
add("duplicate-ref", "ref:duplicate", dup_ref)
def dup_sec(b): sec(b, 1)["id"] = "SEC-hero"
add("duplicate-section-id", "section:duplicate-id", dup_sec)
def basis_bad(b): b["plan"]["basis"]["visualConceptId"] = "VC-missing"
add("basis-unresolved", "basis:unresolved", basis_bad)
def repeat(b):
    for s in b["plan"]["sections"][:3]: s["compositionPattern"] = "feature card grid"
add("repeated-composition-undeclared", "rhythm:repeat-undeclared", repeat)
def repeat_nojust(b): b["plan"]["page"]["rhythm"] = {"repeatedGrammar": True, "justification": None}
add("repeat-without-justification", "rhythm:repeat-without-justification", repeat_nojust)
def dec_diag(b): sec(b, 2)["iconography"][0]["role"] = "DECORATIVE"
add("decorative-diagram", "iconography:decorative-diagram", dec_diag)
def diag_nothing(b): sec(b, 2)["iconography"][0]["encodes"] = None
add("diagram-encodes-nothing", "iconography:diagram-encodes-nothing", diag_nothing)
def sem_noname(b): sec(b, 0)["iconography"][0]["accessibleName"] = None
add("semantic-icon-without-name", "iconography:semantic-without-name", sem_noname)
def fam(b): sec(b, 0)["iconography"][1]["family"] = "filled-rounded-20"; sec(b, 0)["iconography"][1]["strokeFill"] = "FILL"
add("inconsistent-icon-family", "iconography:inconsistent-interface-family", fam)
def deco_fx(b): sec(b, 0)["effects"][0]["purpose"] = "DECORATION"
add("decorative-effect-purpose", "schema.sections[0].effects[0].purpose:enum", deco_fx)
def fx_nofallback(b): del sec(b, 0)["effects"][0]["staticFallback"]
add("effect-without-fallback", "schema.sections[0].effects[0]:missing:staticFallback", fx_nofallback)
def unknown(b): b["plan"]["sections"][0]["componentLibrary"] = "full"
add("unknown-field", "schema.sections[0]:unknown:componentLibrary", unknown)
def ledger_bad(b): b["plan"]["ledger"][0]["sectionId"] = "SEC-missing"
add("ledger-unknown-section", "ledger:unknown-section", ledger_bad)
def skip_sec(b): b["plan"]["activation"]["status"] = "SKIPPED"
add("skipped-with-sections", "activation:skipped-with-sections", skip_sec)
def planned_empty(b): b["plan"]["sections"] = []; b["plan"]["ledger"] = []
add("planned-without-sections", "activation:planned-without-sections", planned_empty)
def simple_board(b): b["context"]["taskComplexity"] = "SIMPLE"
add("simple-task-board", "board:simple-task-board", simple_board)
def unretrieved(b): b["context"]["artifacts"] = [{"id": "ART-board-1", "retrieved": False}]
add("board-artifact-unretrieved", "board:artifact-unretrieved", unretrieved)
def claimed(b): b["plan"]["board"]["artifactRefs"] = []
add("board-claimed-without-artifact", "board:claimed-without-artifact", claimed)
def not_used_art(b): b["plan"]["board"]["status"] = "NOT_USED"
add("board-artifacts-on-unbuilt-board", "board:artifacts-on-unbuilt-board", not_used_art)
def blocked_nolim(b):
    p = b["plan"]; p["board"] = {"status": "BLOCKED", "userChoice": {"asked": False, "answer": "NONE", "source": None}, "artifactRefs": [], "inspectionRefs": [], "limitation": None}
add("board-blocked-without-limitation", "board:blocked-without-limitation", blocked_nolim)
def q_after_explicit(b):
    explicit(b); b["plan"]["board"]["userChoice"] = {"asked": True, "answer": "DELIVER", "source": "Repeated question"}
add("question-after-explicit-request", "board:question-after-explicit-request", q_after_explicit)
def q_repeated(b): asked_internal(b); b["context"]["priorBoardQuestions"] = 1
add("question-repeated", "board:question-repeated", q_repeated)
def deliver_nochoice(b): b["plan"]["board"]["status"] = "DELIVERABLE"
add("deliverable-without-choice", "board:deliverable-without-choice", deliver_nochoice)
def explicit_unsupported(b):
    b["plan"]["board"]["userChoice"] = {"asked": False, "answer": "EXPLICIT_REQUEST", "source": "Claimed request"}; b["plan"]["board"]["status"] = "DELIVERABLE"
add("explicit-request-unsupported", "board:explicit-request-unsupported", explicit_unsupported)
def explicit_unrecorded(b): b["context"]["explicitBoardRequest"] = True
add("explicit-request-not-recorded", "board:explicit-request-not-recorded", explicit_unrecorded)
def insp_bad(b): b["plan"]["board"]["inspectionRefs"] = ["UNIT-missing"]
add("inspection-unresolved", "board:inspection-unresolved", insp_bad)

def skipped_ledger(b):
    b["plan"]["activation"]["status"] = "SKIPPED"; b["plan"]["sections"] = []
add("skipped-with-ledger", "activation:skipped-with-ledger", skipped_ledger)
def skipped_board(b):
    p = b["plan"]; p["activation"]["status"] = "SKIPPED"; p["sections"] = []; p["ledger"] = []
add("skipped-with-board", "activation:skipped-with-board", skipped_board)
def dup_acc(b): sec(b, 1)["acceptance"][0]["id"] = "ACC-hero-1"
add("duplicate-acceptance-id", "acceptance:duplicate-id", dup_acc)
def dup_fx(b): sec(b, 0)["effects"].append(dict(sec(b, 0)["effects"][0]))
add("duplicate-effect-id", "effect:duplicate-id", dup_fx)
def dup_icon(b): sec(b, 0)["iconography"][1]["id"] = "IC-hero-1"
add("duplicate-iconography-id", "iconography:duplicate-id", dup_icon)
def dup_ledger(b): b["plan"]["ledger"].append(dict(b["plan"]["ledger"][0]))
add("duplicate-ledger-id", "ledger:duplicate-id", dup_ledger)
def bad_ix(b): sec(b, 1)["interactionRefs"] = ["IX-missing"]
add("unresolved-interaction-ref", "ref:unresolved-interaction", bad_ix)
def just_norepeat(b): b["plan"]["page"]["rhythm"] = {"repeatedGrammar": False, "justification": "Claimed rhythm that does not exist"}
add("justification-without-repeat", "rhythm:justification-without-repeat", just_norepeat)
def ledger_badev(b): b["plan"]["ledger"][0]["evidenceRefs"] = ["EV-missing"]
add("ledger-unresolved-evidence", "ledger:unresolved-evidence", ledger_badev)
def q_badanswer(b): asked_internal(b); b["plan"]["board"]["userChoice"]["answer"] = "NONE"
add("question-answer-invalid", "board:question-answer-invalid", q_badanswer)
def q_noboard(b):
    asked_internal(b); p = b["plan"]["board"]; p["status"] = "NOT_USED"; p["artifactRefs"] = []; p["inspectionRefs"] = []
add("question-without-board", "board:question-without-board", q_noboard)
def no_source_choice(b): asked_internal(b); b["plan"]["board"]["userChoice"]["source"] = None
add("choice-without-source", "board:choice-without-source", no_source_choice)
def answer_noq(b): b["plan"]["board"]["userChoice"] = {"asked": False, "answer": "INTERNAL", "source": "Unasked"}
add("answer-without-question", "board:answer-without-question", answer_noq)
def internal_contradicts(b): asked_deliver(b); b["plan"]["board"]["status"] = "INTERNAL"
add("internal-contradicts-choice", "board:internal-contradicts-choice", internal_contradicts)
def art_missing(b): b["plan"]["board"]["artifactRefs"] = ["ART-missing"]
add("board-artifact-unresolved", "board:artifact-unresolved", art_missing)
def insp_unbuilt(b):
    p = b["plan"]["board"]; p["status"] = "NOT_USED"; p["artifactRefs"] = []
add("inspection-on-unbuilt-board", "board:inspection-on-unbuilt-board", insp_unbuilt)

# ---- scenario variants (VEP-4): valid bundles for the general scenarios that need their own shape
def ve02(b):
    p = b["plan"]
    p["page"]["narrative"] = "One continuous pass from the field problem to the launch moment"
    sec(b, 0)["iconography"].append(icon("hero-3", kind="THREE_D_OR_PROCEDURAL", role="DECORATIVE"))
    p["ledger"].append({"id": "DEC-hero-3d", "sectionId": "SEC-hero", "selected": "One procedural route object as the signature moment",
                        "rejected": [{"option": "Full 3D scene", "reason": "Adds load time without carrying the product value"}],
                        "rationale": "A single object carries the signature; static fallback is the same object as a still", "evidenceRefs": ["EV-styleframe-hero"]})
valid["ve-02-experiential-launch"] = mk(ve02)
def ve03(b):
    p = b["plan"]
    p["sections"] += [section("proof", "editorial narrative", "One customer route told as a short story with real numbers", "SCR-home"),
                      section("security", "ecosystem map", "Where data lives and who can see it, drawn as a map", "SCR-home")]
    b["context"]["sourceIds"].append("SCR-home")
valid["ve-03-feature-site-varied"] = mk(ve03)
def ve04(b):
    p = b["plan"]
    p["ambition"] = {"class": "FUNCTIONAL", "rationale": "Operational analytics dashboard; scan speed and accurate data outrank atmosphere"}
    p["sections"] = [section("kpis", "data-rich dashboard", "Four numbers a dispatcher checks first, ordered by urgency", "SCR-home",
                             effects=[effect("kpi-feedback", "FEEDBACK", "FEEDBACK", "Selected KPI tile")]),
                     section("jobs", "data table", "Dense jobs table with inline status and one primary action", "SCR-how")]
    p["ledger"] = []; p["board"] = {"status": "NOT_USED", "userChoice": {"asked": False, "answer": "NONE", "source": None}, "artifactRefs": [], "inspectionRefs": [], "limitation": None}
    b["context"]["taskComplexity"] = "STANDARD"
valid["ve-04-ops-dashboard-functional"] = mk(ve04)
def ve06(b):
    p = b["plan"]
    p["ambition"] = {"class": "EXPRESSIVE", "rationale": "Campaign story; typography and image lead, no product components"}
    p["sections"] = [section("opening", "editorial narrative", "A single large line of type over one photograph", "SCR-home", iconography=[icon("opening-1", kind="PHOTOGRAPHY", role="SEMANTIC", name="Crew loading a van at dawn")]),
                     section("story", "long-form sequence", "Three short chapters with one image each", "SCR-how")]
    p["ledger"] = []
valid["ve-06-editorial-campaign"] = mk(ve06)
def ve10(b):
    p = b["plan"]
    p["ledger"].append({"id": "DEC-system", "sectionId": "PAGE", "selected": "Keep the existing component set and change composition and imagery",
                        "rejected": [{"option": "Replace the component set", "reason": "The identity anchor in the brief requires the existing system"}],
                        "rationale": "New direction lives in composition and assets, not in new components", "evidenceRefs": []})
    p["basis"]["systemRelationshipId"] = "SR-fieldnote"
valid["ve-10-existing-system-new-direction"] = mk(ve10)
def ve11(b):
    ic = icon("hero-rtl", name="Next job"); ic["rtlBehavior"] = "Arrow mirrors in RTL; calendar glyph does not"
    sec(b, 0)["iconography"].append(ic)
    sec(b, 0)["responsive"] = "Recomposes into one column; reading path mirrors in RTL and the visual stays first"
valid["ve-11-rtl-page"] = mk(ve11)
def ve12(b):
    sec(b, 2)["compositionPattern"] = "data-rich section"
    sec(b, 2)["iconography"] = [icon("int-1", kind="DIAGRAM", name="Jobs per crew chart", encodes="Completed jobs per crew per week, with a label for the longest crew name")]
valid["ve-12-data-rich-section"] = mk(ve12)

# ---- scenario negatives that reuse existing codes on a different defect
def no_rm(b): del sec(b, 0)["effects"][0]["reducedMotion"]
add("effect-without-reduced-motion", "schema.sections[0].effects[0]:missing:reducedMotion", no_rm)
def empty_resp(b): sec(b, 1)["responsive"] = ""
add("empty-responsive", "schema.sections[1].responsive:minLength", empty_resp)
def empty_a11y(b): sec(b, 1)["accessibility"] = ""
add("empty-accessibility", "schema.sections[1].accessibility:minLength", empty_a11y)

# ---- maintainer-approved additions (Dec 4): system relationship reference and handoff acceptance prefix convention
def criteria(b):
    return [f"{s['id']} / {a['id']}: {a['criterion']}" for s in b["plan"]["sections"] for a in s["acceptance"]]
def handoff_ok(b): b["context"]["handoffCriteria"] = criteria(b)
valid["handoff-criteria-carried"] = mk(handoff_ok)
def bad_sr(b): b["plan"]["basis"]["systemRelationshipId"] = "SR-missing"
add("unresolved-system-relationship", "basis:unresolved:systemRelationshipId", bad_sr)
def h_missing(b): handoff_ok(b); b["context"]["handoffCriteria"].pop()
add("handoff-acceptance-not-carried", "handoff:acceptance-not-carried", h_missing)
def h_noprefix(b): handoff_ok(b); b["context"]["handoffCriteria"][0] = "The hero section shows its dominant idea at 375px and 1440px"
add("handoff-criterion-without-prefix", "handoff:criterion-without-prefix", h_noprefix)
def h_unknown(b): handoff_ok(b); b["context"]["handoffCriteria"].append("SEC-hero / ACC-hero-9: A criterion the plan never declared")
add("handoff-unknown-acceptance", "handoff:unknown-acceptance", h_unknown)
def h_mismatch(b): handoff_ok(b); b["context"]["handoffCriteria"][0] = b["context"]["handoffCriteria"][0].replace("SEC-hero /", "SEC-how /")
add("handoff-section-mismatch", "handoff:section-mismatch", h_mismatch)

root = "fixtures"
for d in ("valid", "invalid"):
    os.makedirs(f"{root}/{d}", exist_ok=True)
    for f in os.listdir(f"{root}/{d}"): os.remove(f"{root}/{d}/{f}")
for n, b in valid.items(): json.dump(b, open(f"{root}/valid/{n}.json", "w"), indent=2); open(f"{root}/valid/{n}.json", "a").write("\n")
for n, b in invalid.items(): json.dump(b, open(f"{root}/invalid/{n}.json", "w"), indent=2); open(f"{root}/invalid/{n}.json", "a").write("\n")
json.dump({"description": "Each negative bundle carries one targeted defect and must raise a finding starting with the listed code.",
           "requiredValid": ["expressive-launch-page.json", "skipped-simple-task.json", "explicit-board-request-no-question.json", "board-blocked-no-provider.json"],
           "invalid": dict(sorted(expect.items()))}, open(f"{root}/expectations.json", "w"), indent=2)
open(f"{root}/expectations.json", "a").write("\n")
print(len(valid), "valid", len(invalid), "invalid")

# Template: same shape as the base plan with every program-specific id replaced by a
# REPLACE-ME token, so the shape stays coherent while the ids stay obviously unfilled.
template = json.loads(json.dumps(base()["plan"]))
tpl_text = json.dumps(template, indent=2).replace("fieldnote", "replace-me")
with open("visual-expression-plan.template.json", "w") as f:
    f.write(tpl_text + "\n")
print("template written")
