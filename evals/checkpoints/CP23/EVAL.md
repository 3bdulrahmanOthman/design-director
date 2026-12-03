# CP23 — Information Architecture and Navigation Contracts

Status: PASS

## Evaluation Plan

Positive cases: a simple multi-page site; a multi-screen dashboard with global and local navigation and a cross link; role-dependent navigation with admin-only structure.

Negative cases (one targeted defect each): duplicate node id; orphan node; hierarchy cycle; two roots; page with children; unreachable destination; navigation item naming an unknown node; global item not top-level; local item outside its scope; item visible beyond its node; missing active-location treatment; unknown role; child wider than parent; role that sees nothing; duplicate route id; duplicate sibling label; page without a route id; single-screen record that claims activation; unknown cross-link node; activation without signals; display label used as an id.

All fixtures are evaluation-only and must never be loaded during normal design execution.
