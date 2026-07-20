# Themes and Presets

## Included presets

Kireix ships twelve coordinated themes, each with independently designed light and dark variants:

| Theme ID | Character |
| --- | --- |
| `kireix` | Neutral premium base |
| `kireix-obsidian` | Graphite and cool gray |
| `kireix-pearl` | Soft neutral and restrained contrast |
| `kireix-aurora` | Indigo, cyan, and green |
| `kireix-oceanic` | Marine blue and teal |
| `kireix-verdant` | Botanical green and moss |
| `kireix-rosewood` | Berry, wine, and warm neutral |
| `kireix-ember` | Copper, amber, and charcoal |
| `kireix-midnight` | Ink blue and moonlit indigo |
| `kireix-nordic` | Cool Scandinavian neutral |
| `kireix-sandstone` | Warm stone and desert tones |
| `kireix-sakura` | Soft pink and spring neutral |

Register all definitions:

```ts
import { createThemeRegistry } from '@blcklab/kireix/core'
import { premiumThemePlugin } from '@blcklab/kireix/presets'

const registry = createThemeRegistry()
registry.register(premiumThemePlugin)
```

Import only the stable ID catalog when definitions are not needed:

```ts
import {
  KIREIX_PREMIUM_THEME_IDS,
  type KireixPremiumThemeId,
} from '@blcklab/kireix/catalog'
```

## Create an inherited theme

Extending the base theme is the recommended approach. Override only intentional brand decisions while inheriting the complete semantic system.

```ts
import { defineThemePlugin } from '@blcklab/kireix/core'

export const acmeThemePlugin = defineThemePlugin({
  apiVersion: 1,
  id: '@acme/kireix-theme-brand',
  version: '1.0.0',
  themes: [
    {
      id: 'acme-brand',
      label: 'Acme Brand',
      description: 'Acme product surfaces and brand colors.',
      extends: 'kireix',
      tags: ['brand', 'product'],
      light: {
        tokens: {
          accent: '#2457d6',
          accentHover: '#1944b2',
          accentSoft: 'rgb(36 87 214 / 0.12)',
          focus: '#2457d6',
        },
        navigationGradient: ['#2457d6', '#6655d8', '#148aa0'],
      },
      dark: {
        tokens: {
          accent: '#8faaff',
          accentHover: '#aec0ff',
          accentSoft: 'rgb(143 170 255 / 0.16)',
          focus: '#8faaff',
        },
        navigationGradient: ['#8faaff', '#c1a3ff', '#7ee1e8'],
      },
    },
  ],
})
```

The parent may appear later in the same plugin. Declaration order does not affect inheritance.

## Create a standalone theme

A theme without `extends` must provide every token, both appearances, and both navigation gradients. Standalone themes are useful when no relationship to the Kireix design language is desired, but they carry a larger maintenance responsibility.

## Host extensions

A variant can carry serializable metadata that Kireix preserves but does not interpret:

```ts
{
  dark: {
    extensions: {
      chartPalette: ['#8faaff', '#7ee1e8'],
      editorTheme: 'acme-dark',
    },
  },
}
```

Extensions must not contain secrets, functions, DOM nodes, or class instances.

## Theme identity rules

Theme IDs must:

- Start with a lowercase letter or number.
- Contain only lowercase letters, numbers, and hyphens.
- Remain stable after publication.

Use a new ID for a materially different identity rather than silently repurposing an existing theme.
