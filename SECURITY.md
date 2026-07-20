# Security Policy

## Trust model

Kireix theme plugins are executable JavaScript and must be installed or allowlisted by the trusted application host.

Untrusted configuration may select an already registered theme ID. It must never provide:

- A JavaScript URL
- A package name to import dynamically
- Arbitrary CSS or HTML
- A loader function

Kireix does not turn theme IDs into import paths.

## Reporting

Report security issues privately through the repository security advisory feature rather than opening a public issue.

## Scope

Kireix validates plugin structure and controls registry mutation. It does not sanitize arbitrary values stored in host-specific `extensions`; hosts must treat extension data according to their own trust boundary.
