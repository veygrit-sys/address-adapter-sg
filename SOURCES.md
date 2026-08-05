# Source register

This package does not redistribute provider records. The following official
documentation was used only to shape the opt-in response contract.

| Source | Intended use | Data copied | Review status |
| --- | --- | --- | --- |
| [Singapore OneMap API documentation](https://www.onemap.gov.sg/apidocs/) | Confirms authoritative address search and token authentication | None | Interface reviewed on 2026-08-05; a production caller must review current terms, registration, role access, limits, retention, and attribution |
| [OneMap token guidance](https://www.onemap.gov.sg/apidocs/authentication) | Caller-managed authentication boundary | None | No token is accepted or stored by this package |

## Explicit exclusions

- No OneMap result, coordinate, base map, or other map data is bundled.
- No API token, recipient, phone number, e-mail address, or unit is accepted by
  the request builder.
- No AFMT or other third-party address profile is copied into this package.

## Refresh policy

Re-check the official documentation and current usage conditions before each
production release. If permission, source terms, privacy controls, or rate
limits cannot be verified, leave the connector disabled.
