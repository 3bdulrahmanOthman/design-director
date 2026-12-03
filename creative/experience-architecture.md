# Experience Architecture

Experience Architecture is an optional, authored, pre-design model of a product's structure and flow. It exists so a complex, multi-screen product has a governing shape before individual screens are designed. It records intent. It is not a review and not an implementation plan.

It is split into small records that compose by stable id:

- **Information Architecture and Navigation**: `schemas/information-architecture.schema.json`, template `templates/information-architecture.json`, gate `scripts/validate-cp23-information-architecture.mjs`.
- **User Journeys, Task Flows, and Screen Map**: `schemas/journey-screen-map.schema.json`, template `templates/journey-screen-map.json`, gate `scripts/validate-cp24-journey-screen-map.mjs`.
- **Content and Entity Model**: `schemas/content-entity-model.schema.json`, template `templates/content-entity-model.json`, gate `scripts/validate-cp25-content-entity-model.mjs`.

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

## User Journeys, Task Flows, and Screen Map

One consolidated record, because journeys, steps, and screens only make sense together and the traceability chain crosses all of them. It is justified over three separate schemas because each link (job to journey, step to screen) must resolve inside one document.

A record holds:

- **Roles and jobs**: who the product serves and the job each role is trying to get done. Jobs are stated plainly. No persona exercise is required.
- **Screens** with a stable id, purpose, primary task, optional route id, optional parent and related screens, and a `critical` flag.
- **Journeys** of kind `CRITICAL`, `ALTERNATE`, or `RECOVERY`, each tied to one role and one of that role's jobs. A journey has an entry step, steps that each name a screen, transitions (`NEXT`, `BRANCH`, `FAILURE`, `RETURN`), and endings (`SUCCESS`, `ABANDON`, `FAILURE_EXIT`, `HANDOFF`). A step that can fail is marked `failureProne` and needs a `FAILURE` transition. A `RECOVERY` journey names the journey it recovers.
- **Link to Information Architecture**: when `informationArchitectureRef` is present, screen route ids must match page route ids in that record, every page needs a screen, and a journey step must not use a screen its role cannot see.

Activation is optional and checked against the declared model: `MULTI_SCREEN` needs two or more screens, `MULTIPLE_ROLES` needs two or more roles, and `RECOVERY_CRITICAL` needs a failure-prone step and a recovery journey. Single-screen and simple creative work does not activate it.

The gate (`scripts/validate-cp24-journey-screen-map.mjs`) rejects: unresolved step, entry, and ending references; orphan steps and screens; dead-end steps; failure-prone steps with no failure path; critical journeys with no reachable success; a job tied to the wrong role; jobs with no critical journey; critical screens no critical journey visits; missing recovery coverage; recovery journeys that name an unknown target; screen parent cycles; duplicate ids; and unsupported activation.

This is authored journey intent. What users actually did, or what a built site actually offers, is post-hoc evidence and stays with Site Review.

## Content and Entity Model

Optional and separate from the other two records. Use it only when content structure materially shapes the experience: several kinds of content that relate to each other, a lifecycle that changes what users see, or localized content. A single-product page or a brochure site with one kind of content does not activate it.

A record holds:

- **Entities** with a stable id, a purpose, an identity attribute, and attributes of semantic types (`TEXT`, `RICH_TEXT`, `NUMBER`, `DATE`, `BOOLEAN`, `ENUM`, `MEDIA`, `REFERENCE`). Each attribute says whether it is required. A lifecycle (a few named states and an initial one) and localization appear only when relevant.
- **Relationships** between entities with a cardinality and whether the link is required. A `REFERENCE` attribute names the relationship it follows.
- **Views**: a collection view that points to its detail view, and an optional hierarchy over a self-relationship.
- **References** from screens, journeys, and patterns to the entities they show. Screen and journey ids resolve against the journey and Screen Map record when one is supplied.

The gate (`scripts/validate-cp25-content-entity-model.mjs`) rejects: duplicate ids; relationships with unknown entities; orphan entities; entities with no required attribute or an unknown or optional identity attribute; enum attributes with no values; reference attributes that do not follow a relationship from their entity; invalid lifecycles; a lifecycle or localized attribute with no matching activation signal; collection views with no detail view or a mismatched one; hierarchy views not backed by a self-relationship; references to unknown entities or targets; and activation signals the model does not support.

This is a semantic model of content, not a database schema or CMS configuration. It has no table, column, key, index, or field-configuration vocabulary, and no visual presentation. Those stay downstream.

## Boundary with Site Review and UX Judge

This record is the authored intent. It carries no observed findings, scores, or severity. Site Review owns what an existing site actually does, and UX Judge owns post-hoc critique of navigation and information architecture in an artifact. Both may review an artifact against this record. Neither is rebuilt here.

## Limits

The validator reasons over the declared record. It does not prove that labels are clear, that the taxonomy fits users, or that a built interface matches the structure. Frontend implementation stays downstream of this skill.
