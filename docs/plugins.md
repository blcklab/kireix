# Plugins

Kireix plugin API version 1 is the stable contract for distributing themes.

## Plugin shape

```ts
import { defineThemePlugin } from '@blcklab/kireix/core'

export default defineThemePlugin({
  apiVersion: 1,
  id: '@acme/kireix-theme-brand',
  version: '1.0.0',
  themes: [],
})
```

`defineThemePlugin()` is an identity helper that preserves precise TypeScript inference. Runtime validation happens when the plugin is registered.

## Naming rules

Plugin IDs use npm-style lowercase names. Valid examples:

```text
acme-theme
@acme/kireix-theme-brand
```

Versions must be valid semantic versions such as `1.0.0`, `1.2.0-beta.1`, or `1.2.0+build.4`.

Theme IDs use lowercase letters, numbers, and hyphens.

## Author a theme package

```ts
// src/index.ts
import { defineThemePlugin } from '@blcklab/kireix/core'

export default defineThemePlugin({
  apiVersion: 1,
  id: '@acme/kireix-theme-brand',
  version: '1.0.0',
  themes: [
    {
      id: 'acme-brand',
      label: 'Acme Brand',
      extends: 'kireix',
      light: {
        tokens: {
          accent: '#2457d6',
          accentHover: '#1944b2',
        },
        navigationGradient: ['#2457d6', '#6655d8', '#148aa0'],
      },
      dark: {
        tokens: {
          accent: '#8faaff',
          accentHover: '#aec0ff',
        },
        navigationGradient: ['#8faaff', '#c1a3ff', '#7ee1e8'],
      },
    },
  ],
})
```

Consumers register the plugin after the parent plugin:

```ts
registry.register(premiumThemePlugin)
registry.register(acmeThemePlugin)
```

A plugin may declare a parent after its child within the same `themes` array. The complete graph is resolved transactionally.

## Compatibility policy for plugin authors

Within API version 1:

- Adding a new theme is normally a minor release.
- Fixing an unintended color or metadata issue is normally a patch release.
- Removing or renaming a published theme ID is a breaking change.
- Reusing an existing theme ID for a materially different identity is discouraged.
- Every release should verify light and dark appearances, state colors, focus visibility, and text contrast.

## Extensions

Use `extensions` for serializable host metadata:

```ts
extensions: {
  syntaxTheme: 'acme-code-dark',
  chartPalette: ['#8faaff', '#7ee1e8'],
}
```

Kireix merges inherited extension records and leaves interpretation to the host application.

## Trust boundary

Plugins are JavaScript modules and therefore executable code. Install or lazy-load only trusted packages. Never transform untrusted configuration into an import path.
