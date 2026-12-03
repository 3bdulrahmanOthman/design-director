# Experience Architecture

Experience Architecture is an optional, authored, pre-design model of a product's structure and flow. It exists so a complex, multi-screen product has a governing shape before individual screens are designed. It records intent. It is not a review and not an implementation plan.

It is split into small records that compose by stable id:

- **Information Architecture and Navigation** (this section): `schemas/information-architecture.schema.json`, template `templates/information-architecture.json`, gate `scripts/validate-cp23-information-architecture.mjs`.

## When to activate

Activate only when the declared structure warrants it, and record the signals in `activation.signals`:

- `MULTI_SCREEN`: at least two page nodes share navigation.
- `MULTIPLE_ROLES`: at least two roles see different structure.
- `DEEP_HIERARCHY`: pages sit three or more levels below the root.
- `CONTENT_HEAVY`: at least two sections organize substantial content.

A single-screen task, a poster, a landing page with one view, or simple creative work does not activate the model. A record whose declared signals the structure does not support is invalid. Experience Architecture is never a mandatory lifecycle stage and never adds a persona exercise to a simple task.

## Information Architecture and Navigation

A record holds:

- **Nodes** with stable ids, a kind (`ROOT`, `AREA`, `SECTION`, `PAGE`), a parent, and an optional purpose. Ids are never display labels. A `PAGE` carries a `routeId`, the stable handle the later Screen Map traces to.
- **Roles** and per-node or per-item `visibleTo`, only when role or permission changes the structure. Without roles, structure is the same for everyone.
- **Navigation models** (`GLOBAL`, `LOCAL`, `CONTEXTUAL`, `UTILITY`) that reference nodes by id, with the active-location treatment for global and local models.
- **Cross links** for deliberate movement between areas.
- **Assumptions, open decisions, evidence references, and limitations.** Unresolved decisions stay visible. They are not guessed.

## Deterministic rules

The validator rejects: duplicate node, role, navigation, or route ids; zero or several roots; orphan nodes and cycles; pages with children; areas not under the root; navigation items that name unknown nodes; global items that are not top-level; local items outside their scope; missing active-location treatment; role references that are unknown; a node visible to a role its parent hides; a navigation item visible to a role the node hides; pages and areas that a declared role cannot reach from the root; a role that reaches nothing; duplicate sibling labels; pages with no route id; and activation signals the structure does not support.

Reachability is computed per role over navigation models and cross links starting at the root. A model only helps once its scope node is reachable.

## Boundary with Site Review and UX Judge

This record is the authored intent. It carries no observed findings, scores, or severity. Site Review owns what an existing site actually does, and UX Judge owns post-hoc critique of navigation and information architecture in an artifact. Both may review an artifact against this record. Neither is rebuilt here.

## Limits

The validator reasons over the declared record. It does not prove that labels are clear, that the taxonomy fits users, or that a built interface matches the structure. Frontend implementation stays downstream of this skill.
