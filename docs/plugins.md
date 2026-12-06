# Write a theme plugin

A plugin bundles one or more themes that you can register in any Kireix app. The simplest way to make one is to extend a preset and change a few [tokens](./design-tokens.md).

```js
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
        tokens: { accent: '#2457d6', accentHover: '#1944b2', onAccent: '#fff' },
      },
      dark: {
        tokens: { accent: '#8faaff', accentHover: '#aec0ff', onAccent: '#10182e' },
      },
    },
  ],
})
```

Register the preset plugin before this one so Kireix can find the parent.

```js
import { createThemeRegistry } from '@blcklab/kireix/core'
import { premiumThemePlugin } from '@blcklab/kireix/presets'
import brandPlugin from './brand-plugin.js'

const registry = createThemeRegistry()
registry.register(premiumThemePlugin)
registry.register(brandPlugin)
```

## Plugin and theme rules

- Use `apiVersion: 1` with Kireix 1.x. Give your plugin a lowercase npm-style ID and a semantic version.
- Theme IDs start with a lowercase letter or digit. The rest can also contain hyphens. Keep published IDs stable so saved preferences keep working.
- A theme can inherit from another theme in the same plugin, in any declaration order. A standalone theme needs every token and a three-color `navigationGradient` in both appearances.
- A variant can carry serializable `extensions` such as a chart palette. Kireix merges inherited extension fields and leaves their interpretation to the app.

`defineThemePlugin()` preserves TypeScript inference. The registry validates the whole plugin at registration time, including parent IDs, cycles, and conflicts with other plugins.

For optional themes, see [lazy loading](./lazy-loading.md). Plugins run as JavaScript, so use trusted modules and follow the [security guide](./security.md).
