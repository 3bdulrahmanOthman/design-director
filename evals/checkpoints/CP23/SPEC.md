# CP23 — Information Architecture and Navigation Contracts

Status: PASS

## Specification

The canonical record is `schemas/information-architecture.schema.json`; guidance is `creative/experience-architecture.md`; the deterministic gate is `scripts/validate-cp23-information-architecture.mjs`.

Required semantic invariants:
1. Node, role, navigation, and route ids are unique, and ids are never display labels.
2. Exactly one root exists and `rootNodeId` names it.
3. Every other node has an existing parent, the parent chain reaches the root without a cycle, pages have no children, areas sit under the root, and sections sit under areas or sections.
4. Sibling labels are unique, and every page has a route id.
5. Navigation scope nodes and items name existing nodes. A global model is scoped to the root and lists top-level areas or pages. A local model is scoped to a non-root node and lists its children. Global and local models declare an active-location treatment.
6. Role references are known. A child is never visible to a role its parent hides, and a navigation item is never visible to a role its node hides.
7. Every page and area is reachable from the root for each role that can see it, over navigation models and cross links. Every role reaches at least one destination.
8. Each declared activation signal is supported by the declared structure.
9. The validator checks declared records only and carries no observed findings.
