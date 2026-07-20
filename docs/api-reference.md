# API Reference

## Constants

### `KIREIX_PLUGIN_API_VERSION`

Current plugin contract version. The value is `1`.

### `DEFAULT_KIREIX_THEME_ID`

Default registry fallback ID. The value is `kireix`.

### `DEFAULT_KIREIX_STORAGE_KEY`

Default persistence key. The value is `kireix.preferences`.

### `KIREIX_PREMIUM_THEME_IDS`

Readonly tuple containing every built-in preset ID.

## Definition helpers

### `defineTheme(theme)`

Identity helper for preserving exact TypeScript inference on a theme definition.

### `defineThemePlugin(plugin)`

Identity helper for preserving exact TypeScript inference on a plugin.

### `isKireixThemeId(value)`

Returns `true` when the value is a valid lowercase Kireix theme ID.

## Registry

### `createThemeRegistry(options?)`

Creates a `KireixRegistry`.

```ts
const registry = createThemeRegistry({
  fallbackTheme: 'kireix',
  onListenerError(error, context) {},
})
```

### `registry.register(plugin, options?)`

Validates and registers a plugin transactionally. Use `{ replace: true }` only to replace a plugin with the same plugin ID.

### `registry.unregister(pluginId)`

Removes a plugin when doing so preserves a valid inheritance graph and does not remove the fallback. Returns whether a plugin was removed.

### `registry.registerLoader(themeIds, load)`

Registers one allowlisted lazy loader for one or more promised theme IDs.

### `registry.ensure(id)`

Returns a registered theme, loads its registered lazy plugin, or returns `undefined` when no valid theme or loader exists.

### `registry.get(id)` / `registry.has(id)`

Reads exact registration state without fallback.

### `registry.list()`

Returns all resolved themes.

### `registry.listPlugins()`

Returns plugin IDs, versions, and owned theme IDs.

### `registry.getThemeSource(id)`

Returns the plugin ID and version that owns a theme.

### `registry.resolve(id?)`

Returns the requested theme or the configured fallback.

### `registry.resolveDetailed(id?)`

Returns the theme plus fallback diagnostics.

### `registry.subscribe(listener)`

Subscribes to successful registry mutations and returns an unsubscribe function.

## Controller

### `createKireix(options)`

Creates a controller with these primary options:

| Option | Type | Default |
| --- | --- | --- |
| `registry` | `KireixRegistry` | Required |
| `target` | `KireixStyleTarget` | Browser document root |
| `theme` | `string` | Registry fallback ID |
| `mode` | `system \| light \| dark` | `system` |
| `prefix` | `string` | `kireix` |
| `observeSystem` | `boolean` | `true` |
| `clearOnDestroy` | `boolean` | `false` |
| `applyOptions` | `ApplyThemeOptions` | Defaults |
| `onListenerError` | `KireixErrorHandler` | None |

Controller methods:

- `apply()` resolves and applies current state.
- `getSnapshot()` returns current state, applying it on first browser read.
- `setTheme(id)` ensures and applies a theme asynchronously.
- `setMode(mode)` applies a mode synchronously.
- `subscribe(listener)` returns an unsubscribe function.
- `destroy()` releases listeners and optionally clears the target.

## DOM helpers

### `normalizeThemePrefix(prefix)`

Trims a prefix, removes a leading `--`, replaces unsupported characters with hyphens, and falls back to `kireix`.

### `resolveAppearance(mode, matchMedia?)`

Resolves `system` to `light` or `dark`.

### `serializeThemeVariables(theme, appearance, prefix?)`

Returns compact CSS declarations without a selector.

### `applyTheme(target, theme, appearance, options?)`

Applies variables and optional state metadata to a style target.

```ts
applyTheme(document.documentElement, theme, 'dark', {
  prefix: 'kireix',
  attributes: true,
  darkClass: 'dark',
  colorScheme: true,
})
```

### `clearTheme(target, options?)`

Removes the variables and metadata controlled by `applyTheme()`.

## SSR

### `createThemeStyle(theme, appearance, options?)`

Returns a complete CSS rule for a selected theme and appearance.

### `createThemeBootstrapScript(options)`

Returns an inline pre-hydration script for one resolved theme. It can restore mode from storage and apply the corresponding appearance.

## Persistence

### `createLocalStoragePreferenceAdapter(options?)`

Returns `{ read, write, clear }`. The adapter validates stored theme IDs and modes and fails softly when storage is unavailable.

## Presets

### `premiumThemePlugin`

Ready-to-register plugin containing all built-in themes.

### `premiumThemes`

Readonly list of built-in theme definitions.

## Principal public types

- `KireixTheme`
- `KireixThemeDefinition`
- `KireixThemeTokens`
- `KireixThemeVariant`
- `KireixPlugin`
- `KireixRegistryOptions`
- `KireixController`
- `KireixControllerOptions`
- `KireixSnapshot`
- `KireixMode`
- `KireixAppearance`
- `KireixPreferences`
- `KireixPreferenceAdapter`
