# Web Retrieval Provider Card

Role: approved web retrieval engine for research-tier capabilities.

Examples of provider families:

- SearXNG for local/private discovery
- Firecrawl/Exa/Tavily or equivalent hosted retrieval when approved
- browser inspection for direct source access

Capability: `research`, `typography_research`, `motion_research` (retrieval tier).

Operations: search/query, retrieve page or structured content, return compact evidence-ready output.

Requirements: at least one configured retrieval path; hosted providers require explicit approval.

Auth: none for local SearXNG; provider-dependent for hosted services (missing auth → `AUTH_REQUIRED`, human flow).

Permissions: read-only.

Quota/cost: hosted retrieval may be quota-limited — check known state before repeated calls; prefer one provider capable of answering the current question.

Failure modes: endpoint down, not installed, auth required, rate limited.

Fallback: alternate retrieval family, then `agent-browser` direct inspection; if research cannot proceed at all, mark the related claims unresearched rather than fabricated.

Recovery: SearXNG follows its dedicated card (health check → policy-approved start → fallback); hosted providers follow the generic recovery ladder.

Side effects: read-only.

Do not fan out across providers unless evidence quality or availability justifies it.
