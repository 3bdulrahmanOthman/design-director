# CP28 — System Proof and Governance Contracts

Status: PASS

## Evaluation Plan

Positive cases: a proven and approved system, an honest partial proof, a deprecation with approved migration, and classified drift.

Negative cases (one targeted defect each): proof from schema validation only; structural evidence recorded as rendered; uncovered requirement; sha mismatch; invalid attestation; unproven state; unexercised token; blocked review; missing review; stale version; component, theme, or target without requirement or trace; viewport mismatch; approval without proof, without a proven system, or with stale proof; breaking without major bump or approval; history and current mismatch; deprecation without migration, without consumer coverage, ending before removal, unapproved at high impact, or unresolved replacement; due removal still present; migration target not newer; breaking change without migration; unmanaged, removed, and stale consumer use; approved drift without approval; evolution without history; defect with approval; governed with open drift.

All fixtures are evaluation-only and must never be loaded during normal design execution.
