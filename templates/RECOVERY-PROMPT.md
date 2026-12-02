# Recovery Prompt

Use this compact structure for a materially blocked capability:

> **Capability blocked:** `<capability>`
>
> **Current state:** `<provider state>`
>
> **Impact:** `<what cannot be done as intended>`
>
> **Available paths:**
> 1. Agent performs a policy-approved local repair/install.
> 2. Human connects/authenticates/installs it manually.
> 3. Use an approved equivalent provider/interface.
> 4. Continue with an explicitly reduced-capability path.

Never silently skip a material capability. Never present a paid or auth-gated path as if it were already available. The agent should recommend the least-risk option when an equivalent path is sufficient.
