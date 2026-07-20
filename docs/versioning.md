# Versioning and Compatibility

Kireix follows semantic versioning.

## Package versions

- Patch releases fix defects without intentionally changing the public contract.
- Minor releases add backward-compatible APIs, presets, or capabilities.
- Major releases may change public APIs, behavior, package exports, or support requirements.

## Plugin API version

Kireix 1.x uses plugin API version `1`:

```ts
{
  apiVersion: 1,
  id: '@acme/kireix-theme-brand',
  version: '1.0.0',
  themes: [],
}
```

The plugin API version is separate from the npm package version. A future Kireix release can support more than one plugin API version during a migration period, but plugins must always declare the contract they implement.

## Theme-ID stability

Published theme IDs are part of a plugin's public contract. Renaming or removing one can invalidate saved preferences and remote configuration. Prefer deprecation and migration aliases before removal in a future major version.

## Plugin release guidance

- Add themes in a minor release.
- Fix accidental color or metadata defects in a patch release.
- Treat removed IDs, changed inheritance assumptions, and incompatible extension schemas as breaking changes.
- Use a new theme ID for a substantially different visual identity.

## Application upgrades

Before upgrading:

1. Review the Kireix changelog.
2. Run the application's type checks and browser tests.
3. Verify both appearances for every supported theme.
4. Confirm SSR and stored-preference behavior.
5. Test lazy plugin packages against the target Kireix version.

## Runtime baseline

Kireix package tooling requires Node.js 20.11 or newer. Published browser output targets ES2018. Applications may transpile further when supporting older browsers.
