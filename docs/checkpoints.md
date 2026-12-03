# Implementation Checkpoints

Every checkpoint is a four-file review pack: `SPEC.md`, `EVAL.md`, `RESULT.md`, `DECISIONS.md`.

CP0 — Architecture

CP1 — Core

CP2 — Capability Layer (v2)

CP3 — Research / Visual Knowledge

CP4 — Art Direction

CP5 — Generation

CP6 — Critique

CP7 — Recovery

CP8 — Efficiency

CP9 — Handoff/QA

CP10 — Benchmark

CP11 — Stress Test

CP12 — Release

CP13 — Contract Enforcement Foundation

CP14 — Medium Strategy + Output Class

A checkpoint is closed only when its pack is complete and the validation script passes.


CP7 recovery records are validated against `schemas/recovery-record.schema.json`; provider-specific recovery routes remain host-specific and are never represented as universal dependencies.


## CP15 — Reference Intelligence + Fidelity

Reference mode, identity anchors, evidence-backed fidelity, and negative enforcement.

CP16 — Creative Search + Diversity

CP17 — Domain + Research Routing

CP18 — Multi-Lens Evaluation + Calibration

CP19 — Coverage + Truth + Package Integrity

## CP20 — Site Review + Browser Evidence

Optional evidence-bound review of existing websites across declared pages, desktop/mobile viewports, and safe user journeys. See `research/site-review.md` and `schemas/site-review.schema.json`. Deterministic contract validation and a local live browser fixture review pass at this head (live, screenshot-only, and static-source records with hash-verified evidence); production/target-host live review remains external and is not claimed.

## CP21 — Interaction State, Event, and Transition Contracts

Optional behavioral model of a component or flow: states, typed events, guards, effects, and transitions, kept separate from the visual Motion Contract. See `creative/interaction-contracts.md` and `schemas/interaction-contract.schema.json`. Deterministic contract validation and fixtures pass at this head; no built-interface behavior is claimed.

## CP22 — Interaction Resilience Contracts

Optional recovery, keyboard, focus, and accessibility subcontract that references Interaction Contract ids and links to, but does not replace, the Motion Contract. See `creative/interaction-contracts.md` and `schemas/interaction-resilience.schema.json`. Deterministic contract validation and fixtures pass at this head; no built-interface behavior is claimed.

## CP23 — Information Architecture and Navigation Contracts

Optional authored pre-design model of product structure and navigation, with stable ids, roles, and per-role reachability validation. See `creative/experience-architecture.md` and `schemas/information-architecture.schema.json`. Deterministic contract validation and fixtures pass at this head; no built-interface behavior is claimed.

## CP24 — User Journey, Task Flow, and Screen Map Contracts

Optional authored model of roles, jobs, journeys, failure and recovery paths, and screens, with traceability validation. See `creative/experience-architecture.md` and `schemas/journey-screen-map.schema.json`. Deterministic contract validation and fixtures pass at this head; no built-interface behavior is claimed.

## CP25 — Content and Entity Model Contracts

Optional semantic model of content entities, relationships, views, and references from screens, journeys, and patterns. See `creative/experience-architecture.md` and `schemas/content-entity-model.schema.json`. Deterministic contract validation and fixtures pass at this head; no built-interface behavior is claimed.

## CP26 — System Source Intake Contracts

Optional record of the sources of an existing design system, with inspection status, stance, freshness, per-category authority, and conflicts. See `research/system-source-intake.md` and `schemas/system-source-intake.schema.json`. Deterministic contract validation and fixtures pass at this head; no real system is inspected.

## CP27 — System Relationship Modes and Contract Strengthening

Optional relationship modes for an existing system, plus strengthened token, component, pattern, and compatibility contracts in the existing design-system record. See `creative/design-system.md` and `schemas/system-relationship.schema.json`. Deterministic contract validation and fixtures pass at this head; no real system is evaluated.

## CP28 — System Proof and Governance Contracts

Optional evidence-linked system proof and lifecycle governance records. See `qa/design-system.md`, `qa/drift.md`, `schemas/system-proof.schema.json`, and `schemas/system-governance.schema.json`. Deterministic contract validation and fixtures pass at this head; no real render or system is evaluated.

## CP29 — Package System Binding

Optional system version, proof, and governance references in the Design Package, validated against the proof and governance records. See `qa/final-design-package.md` and `handoff/implementation.md`. Deterministic contract validation and fixtures pass at this head; the CP19 package-integrity gate is unchanged.
