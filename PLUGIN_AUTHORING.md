# Kireix Plugin Authoring

Kireix 1.x uses plugin API version 1. This file contains the portable contract shipped with the npm package. The repository also includes the expanded guides in [`docs/plugins.md`](./docs/plugins.md), [`docs/themes.md`](./docs/themes.md), and [`docs/versioning.md`](./docs/versioning.md).

## Plugin contract

```ts
import { defineThemePlugin } from '@blcklab/kireix/core'

export default defineThemePlugin({
  apiVersion: 1,
  id: '@acme/kireix-theme-brand',
  version: '1.0.0',
  themes: [],
})
```

Plugin IDs use npm-style lowercase names. Versions use semantic versioning. Theme IDs use lowercase letters, numbers, and hyphens.

## Inheritance

A theme can extend any theme present in the final registry graph, including a parent declared later in the same plugin.

```ts
{
  themes: [
    { id: 'brand-soft', label: 'Brand Soft', extends: 'brand-base' },
    { id: 'brand-base', label: 'Brand Base', extends: 'kireix' },
  ],
}
```

Cycles, unknown parents, incomplete standalone themes, duplicate IDs, and ownership conflicts are rejected transactionally.

## Extensions

`light.extensions` and `dark.extensions` may contain serializable host metadata. Kireix preserves these values but does not interpret or sanitize them. Do not store functions, DOM nodes, class instances, or secrets.

## Lazy loading

```ts
registry.registerLoader(
  ['brand-base', 'brand-soft'],
  () => import('@acme/kireix-theme-brand'),
)
```

The plugin must declare every promised ID. Import paths must remain controlled by the trusted application host.

## Compatibility

Within plugin API version 1:

- Add themes in minor releases.
- Fix unintended color or metadata issues in patch releases.
- Avoid renaming or removing published theme IDs.
- Use a new theme ID for a materially different visual identity.
- Test both appearances, focus visibility, semantic states, and text contrast.
