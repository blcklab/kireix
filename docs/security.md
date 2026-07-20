# Security Model

## Trusted code boundary

Kireix plugins are executable JavaScript modules. Installing or importing a plugin grants it the same code privileges as other application dependencies. Use only packages and local modules trusted by the application owner.

## Safe user-controlled input

User input may select a registered theme ID or mode after validation. It must not control:

- JavaScript URLs.
- Package names passed to `import()`.
- Loader functions.
- Arbitrary CSS or HTML.
- Unreviewed plugin modules.

Kireix intentionally does not convert theme IDs into import paths.

## Lazy-loading allowlist

Register lazy loaders from a static application-owned map. The plugin must declare every promised ID before registration succeeds.

## Theme values

Theme tokens are written as CSS custom-property values. Kireix validates that required values are non-empty strings, but it does not claim to sanitize arbitrary hostile CSS supplied by an untrusted plugin. Treat plugin definitions as trusted configuration.

## Extensions

`extensions` are preserved host metadata and are not interpreted or sanitized. Hosts must validate extension fields before using them in HTML, URLs, CSS, scripts, queries, or other sensitive contexts.

Do not place secrets in theme definitions or extensions. Client packages and rendered pages are observable by users.

## Storage

The persistence adapter accepts only valid theme-ID syntax and known mode values. A stored ID still resolves against the trusted registry; storage does not load code.

## Server-rendered script

The SSR bootstrap helper serializes trusted theme data and escapes `<` in embedded JSON. Applications with Content Security Policy should use a nonce or approved hash instead of weakening script restrictions.

## Reporting vulnerabilities

Report suspected vulnerabilities privately through the repository's security advisory feature. Avoid disclosing exploitable details in a public issue before a fix is available.
