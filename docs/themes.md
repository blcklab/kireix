# Built-in themes

All 12 presets have light and dark versions. Register `premiumThemePlugin` to make them available.

| Theme ID | Palette |
| --- | --- |
| `kireix` | Neutral base |
| `kireix-obsidian` | Graphite and cool gray |
| `kireix-pearl` | Soft neutrals |
| `kireix-aurora` | Indigo, cyan, and green |
| `kireix-oceanic` | Marine blue and teal |
| `kireix-verdant` | Botanical greens |
| `kireix-rosewood` | Berry and wine |
| `kireix-ember` | Copper, amber, and charcoal |
| `kireix-midnight` | Ink blue and indigo |
| `kireix-nordic` | Cool neutrals |
| `kireix-sandstone` | Warm stone tones |
| `kireix-sakura` | Soft pink |

```js
import { createThemeRegistry } from '@blcklab/kireix/core'
import { premiumThemePlugin } from '@blcklab/kireix/presets'

const registry = createThemeRegistry()
registry.register(premiumThemePlugin)
```

For a picker that only needs the IDs, import `KIREIX_PREMIUM_THEME_IDS` from `@blcklab/kireix/catalog`. It comes with the `KireixPremiumThemeId` type.

To adapt a preset to your brand, [write a plugin](./plugins.md) that extends it and overrides the values you want to change.
