# Provider State

Probe the exact capability needed, not merely whether a provider exists.

Allowed states:

```text
AVAILABLE
READ_ONLY
UNAVAILABLE
MISCONFIGURED
AUTH_REQUIRED
PERMISSION_REQUIRED
QUOTA_LIMITED
INSTALLABLE
STARTABLE
PAID_REQUIRED
UNSUPPORTED
TEMPORARILY_FAILED
```

Example:

```yaml
provider: figma
state: READ_ONLY
checkedAt: "2026-09-29T10:00:00Z"
capabilities:
  read: true
  write: false
permissions:
  write: false
auth:
  connected: true
quota:
  status: ok
reason: write_permission_or_plan_missing
```

The example record is canonical in `schemas/provider-state.schema.json`; it must satisfy every required field of that schema.

A provider can be available for one operation and unavailable for another.
