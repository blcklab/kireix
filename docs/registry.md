# Registry

The registry holds resolved themes and knows which plugin owns each one. Register a plugin that provides the fallback before applying themes. `premiumThemePlugin` provides the default fallback, `kireix`.

```js
import { createThemeRegistry } from '@blcklab/kireix/core'
import { premiumThemePlugin } from '@blcklab/kireix/presets'

const registry = createThemeRegistry()
registry.register(premiumThemePlugin)
```

To choose a different default, pass `{ fallbackTheme: 'acme-brand' }` to `createThemeRegistry()` and register a plugin that provides that ID.

## Look up themes

| Call | Result |
| --- | --- |
| `get(id)` | The exact registered theme or `undefined` |
| `has(id)` | Whether the ID is registered |
| `list()` | All registered themes |
| `resolve(id)` | The requested theme or the fallback |
| `resolveDetailed(id)` | The resolved theme, requested and resolved IDs, `fallbackUsed`, and a reason |
| `ensure(id)` | The registered theme, a theme loaded on demand, or `undefined` |

Resolution reasons are `requested`, `default` (no ID supplied), and `missing`. Use [lazy loading](./lazy-loading.md) when themes should be added on demand.

## Manage plugins

`listPlugins()` lists each plugin's ID, version, and theme IDs. `getThemeSource(id)` returns the ID and version of the plugin that owns a theme.

Use `register(updatedPlugin, { replace: true })` to replace a plugin with the same ID. The registry rebuilds inherited themes and only applies the replacement if the resulting set is valid. `unregister(pluginId)` can remove a plugin if the fallback and any parent themes still needed by other plugins remain available.

Call `subscribe(listener)` to hear about successful registry changes. It returns an unsubscribe function. Pass `onListenerError` when creating a registry to report errors from listeners.
