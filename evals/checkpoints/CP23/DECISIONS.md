# CP23 — Information Architecture and Navigation Contracts

Status: PASS

## Decisions

- Experience Architecture is a set of small records composed by stable id. This record owns structure and navigation. Journeys and the Screen Map (issue #13) and the content model (issue #14) reference its node and route ids and do not copy them.
- Activation is optional and checked against the declared structure. The thresholds are consistency checks on the record, not design judgments, so a single-screen record cannot claim activation.
- Reachability is computed per role over declared navigation models and cross links, so role-dependent structure is explicit and a role cannot be left with an unreachable destination.
- The record is authored intent only. It has no findings, scores, or severity fields, so it cannot duplicate Site Review or UX Judge output.
- Guidance lives in `creative/experience-architecture.md`, routed through one SKILL progressive-disclosure line for the whole Experience Architecture track.
