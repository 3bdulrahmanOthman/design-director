# CP25 — Content and Entity Model Contracts

Status: PASS

## Evaluation Plan

Positive cases: a content-heavy publication with a lifecycle, localized text, a category hierarchy, and screen, journey, and pattern references; a small product catalog. Omitted case: a single-product candidate that supports no activation signal.

Negative cases (one targeted defect each): duplicate entity id; unknown relationship entity; orphan entity; no required attribute; unknown identity attribute; optional identity attribute; enum without values; reference attribute on the wrong relationship; duplicate attribute id; unknown initial lifecycle state; lifecycle without its signal; localization without its signal; collection without a detail view; detail view of another entity; hierarchy not backed by a self-relationship; duplicate view id; reference to an unknown entity; reference to an unknown screen; single-entity record claiming activation; implementation field; activation without signals.

All fixtures are evaluation-only and must never be loaded during normal design execution.
