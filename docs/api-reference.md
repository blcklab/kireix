# API reference

All functions below are available from `@blcklab/kireix`. The [entry points page](./package-exports.md) lists the matching subpath imports.

## Constants and definitions

| Export | Purpose |
| --- | --- |
| `KIREIX_PLUGIN_API_VERSION` | The current plugin API version (`1`). |
| `DEFAULT_KIREIX_THEME_ID` | The default fallback ID (`kireix`). |
| `DEFAULT_KIREIX_STORAGE_KEY` | The default preferences key (`kireix.preferences`). |
| `KIREIX_PREMIUM_THEME_IDS` | A readonly tuple of the built-in theme IDs. |
| `defineTheme(theme)` | Returns a theme definition while preserving its TypeScript type. |
| `defineThemePlugin(plugin)` | Returns a plugin definition while preserving its TypeScript type. |
| `isKireixThemeId(value)` | Checks whether a value has valid theme ID syntax. |
| `premiumThemePlugin` | The ready-to-register plugin for the built-in themes. |
| `premiumThemes` | The readonly list of built-in theme definitions. |

## Registry

`createThemeRegistry(options?)` returns a `KireixRegistry`. Pass `fallbackTheme` to choose the fallback ID or `onListenerError` to receive errors from subscribers.

| Method | Behavior |
| --- | --- |
| `register(plugin, options?)` | Validates and adds the plugin as a single operation. Use `{ replace: true }` to update an existing plugin with the same ID. |
| `unregister(pluginId)` | Removes the plugin if the remaining themes and fallback are still valid. Returns whether a plugin was removed. |
| `registerLoader(themeIds, load)` | Registers a loader for a list of theme IDs. |
| `ensure(id)` | Looks up or loads a theme. Returns `undefined` if there is no matching theme or loader. |
| `get(id)` / `has(id)` | Checks for an exact registered ID. |
| `list()` | Lists resolved themes. |
| `listPlugins()` | Lists plugin IDs, versions, and the theme IDs they own. |
| `getThemeSource(id)` | Returns the ID and version of the plugin that owns the theme. |
| `resolve(id?)` | Returns the requested theme or the fallback. |
| `resolveDetailed(id?)` | Returns the resolution result with fallback details. |
| `subscribe(listener)` | Watches successful registry changes. Returns an unsubscribe function. |

## Controller

`createKireix(options)` takes a `registry` and the following optional settings.

| Option | Default |
| --- | --- |
| `target` | Browser document root when available |
| `theme` | Registry fallback ID |
| `mode` | `system` |
| `prefix` | `kireix` |
| `matchMedia` | Browser `window.matchMedia` when available |
| `observeSystem` | `true` |
| `clearOnDestroy` | `false` |
| `applyOptions` | Data attributes enabled, `dark` class, and native `color-scheme` enabled |
| `onListenerError` | No callback |

| Method | Behavior |
| --- | --- |
| `apply()` | Resolves, applies, and returns the current snapshot. |
| `getSnapshot()` | Returns the current snapshot, applying it on the first read if needed. |
| `setTheme(id)` | Loads the theme if needed, applies it, and returns a promise for the snapshot. |
| `setMode(mode)` | Applies `light`, `dark`, or `system` and returns the snapshot. |
| `subscribe(listener)` | Sends snapshots to a listener and returns an unsubscribe function. |
| `destroy()` | Removes listeners and clears the target if requested. |

## DOM, SSR, and persistence

| Helper | Behavior |
| --- | --- |
| `normalizeThemePrefix(prefix)` | Trims a CSS variable prefix, removes a leading `--`, replaces unsupported characters, and falls back to `kireix`. |
| `resolveAppearance(mode, matchMedia?)` | Resolves a mode to `light` or `dark`. |
| `serializeThemeVariables(theme, appearance, prefix?)` | Returns CSS declarations for a theme without a selector. |
| `applyTheme(target, theme, appearance, options?)` | Writes CSS variables and optional theme metadata to a target. |
| `clearTheme(target, options?)` | Removes applied variables and metadata. |
| `createThemeStyle(theme, appearance, options?)` | Returns a complete CSS rule for use in a style element. |
| `createThemeBootstrapScript(options)` | Returns an inline script that applies one resolved theme and can restore a saved mode. |
| `createLocalStoragePreferenceAdapter(options?)` | Returns `read`, `write`, and `clear` methods for validated theme preferences. |

The main types are `KireixTheme`, `KireixThemeDefinition`, `KireixThemeTokens`, `KireixThemeVariant`, `KireixPlugin`, `KireixRegistryOptions`, `KireixController`, `KireixControllerOptions`, `KireixSnapshot`, `KireixMode`, `KireixAppearance`, `KireixPreferences`, and `KireixPreferenceAdapter`.
