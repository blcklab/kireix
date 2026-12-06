# Package entry points

Use the root package when you're getting started. Use a subpath when you only need one part of Kireix.

| Import | Includes |
| --- | --- |
| `@blcklab/kireix` | All public APIs |
| `@blcklab/kireix/core` | Registry, controller, DOM helpers, and types |
| `@blcklab/kireix/catalog` | Preset IDs and their TypeScript type |
| `@blcklab/kireix/presets` | The preset plugin and individual theme definitions |
| `@blcklab/kireix/ssr` | Server-rendered CSS and the pre-hydration script |
| `@blcklab/kireix/persistence` | The local storage adapter and its default key |

For example, you can use the registry and presets on their own.

```js
import { createThemeRegistry } from '@blcklab/kireix/core'
import { premiumThemePlugin } from '@blcklab/kireix/presets'

const registry = createThemeRegistry()
registry.register(premiumThemePlugin)
```

All six entry points support ESM, CommonJS, and TypeScript. See the [API reference](./api-reference.md) for individual exports.
