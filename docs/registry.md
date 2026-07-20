# Registry

The registry is the source of truth for themes and plugins. It validates input, resolves inheritance, protects ownership, and provides safe fallback behavior.

## Create and populate a registry

```ts
import { createThemeRegistry } from '@blcklab/kireix/core'
import { premiumThemePlugin } from '@blcklab/kireix/presets'

const registry = createThemeRegistry()
registry.register(premiumThemePlugin)
```

A registry starts empty. Register the plugin that owns its fallback theme before calling `resolve()`, creating an active controller, or rendering SSR styles.

## Custom fallback

```ts
const registry = createThemeRegistry({
  fallbackTheme: 'acme-brand',
})

registry.register(acmeThemePlugin)
```

## Read themes

```ts
registry.has('kireix-aurora')
registry.get('kireix-aurora')
registry.list()
```

`get()` returns `undefined` when the ID is not registered. `list()` returns all resolved themes.

## Resolve with fallback

```ts
const theme = registry.resolve('unknown-theme')
```

`resolve()` returns the fallback theme when the requested ID is missing. Use detailed resolution when the application needs diagnostics:

```ts
const result = registry.resolveDetailed('unknown-theme')

result.requestedId   // 'unknown-theme'
result.resolvedId    // 'kireix'
result.fallbackUsed  // true
result.reason        // 'missing'
result.theme         // resolved fallback theme
```

Possible reasons are `requested`, `default`, and `missing`.

## Inspect ownership

```ts
registry.getThemeSource('kireix-aurora')
// { pluginId: '@blcklab/kireix-presets', pluginVersion: '1.0.0' }

registry.listPlugins()
```

Ownership prevents one plugin from replacing theme IDs owned by another plugin.

## Replace a plugin

Trusted development tools or host applications may replace a plugin with the same plugin ID:

```ts
registry.register(updatedPlugin, { replace: true })
```

The registry recomputes descendants from their original definitions. If the replacement creates an invalid graph or removes a required parent, the operation fails and the previous registry remains unchanged.

## Unregister a plugin

```ts
const removed = registry.unregister('@acme/kireix-theme-brand')
```

Unregistration fails when:

- The plugin owns the configured fallback theme.
- Removing it would leave another theme with an unknown parent.

## Subscribe to changes

```ts
const stop = registry.subscribe(() => {
  console.log(registry.list())
})

stop()
```

Listener failures are isolated. Provide `onListenerError` to centralize reporting:

```ts
const registry = createThemeRegistry({
  onListenerError(error, context) {
    reportError(error, context)
  },
})
```
