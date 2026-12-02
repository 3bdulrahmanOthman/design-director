# Security Boundary

Never store secrets in design state or evidence.

Allowed state:
- provider id
- capability state
- permission status
- auth status
- quota metadata
- credential reference, never credential value

Never bypass authentication, exfiltrate credentials, purchase access, or perform destructive external actions without authorization.
