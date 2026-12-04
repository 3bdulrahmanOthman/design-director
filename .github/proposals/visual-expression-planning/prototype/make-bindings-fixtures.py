#!/usr/bin/env python3
"""Regenerates prototype/bindings/fixtures. Fictional product only. Run from this directory: python3 make-bindings-fixtures.py"""
import copy, json, os, shutil

def res(aid, locator, relation, base=None, ev=None):
    return {"artifact": {"artifactId": aid, "locator": locator}, "lineage": {"baseArtifactId": base, "relation": relation},
            "provenance": {"providerEvidenceRef": ev or f"PE-{aid}"}}

def lineage_base():
    # one workspace, two boards. Board 1 explores the hero direction, board 2 explores type and iconography.
    results = [
        res("ART-b1-root", "ws:fieldnote/b1/root", "base"),
        res("ART-b1-v1", "ws:fieldnote/b1/hero-v1", "variant", "ART-b1-root"),
        res("ART-b1-v2", "ws:fieldnote/b1/hero-v2", "variant", "ART-b1-root"),
        res("ART-b1-v2e", "ws:fieldnote/b1/hero-v2-edit", "edit", "ART-b1-v2"),
        res("ART-b2-root", "ws:fieldnote/b2/root", "base"),
        res("ART-b2-v1", "ws:fieldnote/b2/type-v1", "variant", "ART-b2-root"),
    ]
    return {"workspaceNote": "One workspace id is not a field. Both boards sit in the same workspace and differ by lineage root.",
            "results": results,
            "packageArtifacts": [{"id": "ART-b1-v1", "status": "SUPERSEDED"}, {"id": "ART-b1-v2", "status": "SELECTED"},
                                 {"id": "ART-b2-v1", "status": "CANDIDATE"}],
            "boards": [{"id": "BRD-1", "rootArtifactId": "ART-b1-root", "artifactRefs": ["ART-b1-root", "ART-b1-v1", "ART-b1-v2", "ART-b1-v2e"]},
                       {"id": "BRD-2", "rootArtifactId": "ART-b2-root", "artifactRefs": ["ART-b2-root", "ART-b2-v1"]}]}

root = "bindings/fixtures"
shutil.rmtree(root, ignore_errors=True)
for k in ("lineage", "review"):
    for d in ("valid", "invalid"): os.makedirs(f"{root}/{k}/{d}")
exp = {"lineage": {}, "review": {}}
def put(kind, valid, name, data, code=None):
    d = "valid" if valid else "invalid"
    json.dump(data, open(f"{root}/{kind}/{d}/{name}.json", "w"), indent=2); open(f"{root}/{kind}/{d}/{name}.json", "a").write("\n")
    if code: exp[kind][name + ".json"] = code

def L(name, code, f):
    b = copy.deepcopy(lineage_base()); f(b); put("lineage", False, name, b, code)
put("lineage", True, "two-boards-one-workspace-selected-vs-superseded", lineage_base())
def x(b): b["boards"][1]["artifactRefs"].append("ART-b1-v1")
L("board-artifact-crosses-boards", "board:artifact-outside-lineage", x)
def x(b): b["boards"][1]["artifactRefs"].append("ART-b1-v2"); b["boards"][1]["rootArtifactId"] = "ART-b1-root"
L("artifact-in-two-boards", "board:artifact-in-two-boards", x)
def x(b): b["packageArtifacts"][0]["status"] = "SELECTED"
L("two-selected-siblings", "selection:multiple-selected", x)
def x(b): b["results"][1]["lineage"]["baseArtifactId"] = "ART-missing"
L("unknown-base", "lineage:unknown-base", x)
def x(b): b["results"][0]["lineage"] = {"baseArtifactId": "ART-b1-v1", "relation": "variant"}
L("lineage-cycle", "lineage:cycle", x)
def x(b): b["results"][2]["artifact"]["locator"] = b["results"][1]["artifact"]["locator"]
L("ambiguous-locator", "lineage:ambiguous-locator", x)
def x(b): b["results"][0]["lineage"]["baseArtifactId"] = "ART-b2-root"
L("base-with-parent", "lineage:base-with-parent", x)
def x(b): b["results"][1]["lineage"]["baseArtifactId"] = None
L("variant-without-parent", "lineage:missing-parent", x)
def x(b): b["results"][0]["lineage"]["relation"] = "retrieval"
L("board-root-not-base", "board:root-not-base", x)
def x(b): b["boards"][0]["artifactRefs"].remove("ART-b1-v2")
L("selected-not-on-a-board", "selection:selected-not-on-a-board", x)
def x(b): b["packageArtifacts"].append({"id": "ART-nowhere", "status": "CANDIDATE"})
L("package-artifact-unknown", "selection:package-artifact-unknown", x)

def x(b): b["results"].append(copy.deepcopy(b["results"][1]))
L("duplicate-artifact", "lineage:duplicate-artifact", x)
def x(b): b["boards"][1]["rootArtifactId"] = "ART-missing"
L("board-unknown-root", "board:unknown-root", x)
def x(b): b["boards"][1]["artifactRefs"].append("ART-missing")
L("board-unknown-artifact", "board:unknown-artifact", x)

def review_base():
    return {"sectionIds": ["SEC-hero", "SEC-how", "SEC-integrations", "SEC-pricing"],
            "evidenceIds": ["EV-render-hero-1440", "EV-render-int-1440", "EV-render-page-1440"],
            "review": {"scales": [
                {"scale": "COMPONENT", "status": "PASS", "note": "Components hold their states with real content.", "evidenceRefs": ["EV-render-hero-1440"]},
                {"scale": "SECTION", "status": "REFINE", "note": "SEC-integrations: node labels collide at 375px. SEC-pricing passes.", "evidenceRefs": ["EV-render-int-1440"]},
                {"scale": "WHOLE_PAGE", "status": "PASS", "note": "Rhythm varies and the signature moment is visible.", "evidenceRefs": ["EV-render-page-1440"]}]}}
def R(name, code, f):
    b = copy.deepcopy(review_base()); f(b); put("review", False, name, b, code)
put("review", True, "section-ids-in-note", review_base())
def x(b): b["review"]["scales"][1]["note"] = "A section has a problem at narrow widths."
R("refine-note-without-section-id", "review:section-note-without-id", x)
def x(b): b["review"]["scales"][1]["note"] = "SEC-checkout: node labels collide at 375px."
R("note-names-unknown-section", "review:unknown-section-id", x)
def x(b): b["review"]["scales"][1]["evidenceRefs"] = ["SEC-integrations"]
R("section-id-stored-in-evidence", "review:section-id-in-evidence", x)
def x(b): b["review"]["scales"][1]["evidenceRefs"] = ["ACC-integrations-1"]
R("acceptance-id-stored-in-evidence", "review:section-id-in-evidence", x)
def x(b): b["review"]["scales"][1]["evidenceRefs"] = ["EV-not-recorded"]
R("evidence-not-a-real-reference", "review:evidence-unresolved", x)

json.dump(exp, open(f"{root}/expectations.json", "w"), indent=2); open(f"{root}/expectations.json", "a").write("\n")
print({k: len(v) for k, v in exp.items()})
