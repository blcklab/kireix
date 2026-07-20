# Production Guide

## Recommended initialization order

1. Create one registry for the application scope.
2. Register the plugin that owns the fallback theme.
3. Register trusted product or partner plugins.
4. Register explicit lazy-loader allowlists.
5. Restore validated preferences.
6. Create one controller per independently themed root.
7. Apply the controller before rendering theme-dependent UI.
8. Destroy controllers and subscriptions with their owning application scope.

```ts
const registry = createThemeRegistry()
registry.register(premiumThemePlugin)
registry.register(acmeThemePlugin)
registry.registerLoader(['partner-theme'], () => import('@partner/kireix-theme'))

const saved = preferences.read()
const kireix = createKireix({
  registry,
  theme: saved.theme || 'kireix',
  mode: saved.mode || 'system',
})

kireix.apply()
```

## Keep one source of truth

Use the controller snapshot as application state. Avoid maintaining a second unsynchronized `isDark` or active-theme state.

## Persist stable values only

Store theme IDs and mode values, not complete theme objects or CSS text. Resolve saved IDs against the trusted registry each time the application starts.

## Use fallback diagnostics

When a theme comes from a URL, account setting, or remote configuration, use `resolveDetailed()` and record fallback use. This makes stale or misspelled IDs observable without breaking the interface.

## Load code from allowlists

Theme IDs may come from user preferences. Import paths may not. Keep dynamic imports in an application-owned map and register them explicitly.

## Match SSR and client configuration

Use the same:

- Resolved initial theme.
- Mode behavior.
- CSS variable prefix.
- Data-attribute setting.
- Dark class.
- Native `color-scheme` setting.

A mismatch may cause a visible repaint during hydration.

## Accessibility checks

Kireix presets are designed around semantic contrast, but application composition still matters. Verify:

- Primary, secondary, muted, and subtle text on every surface used by the product.
- Accent and `onAccent` combinations.
- Focus indicators against surrounding backgrounds.
- Semantic state foregrounds and soft backgrounds.
- Disabled, selected, hover, and pressed states.
- Code syntax colors supplied by the host's highlighter.

## Error reporting

Listener errors are isolated so one integration cannot interrupt other subscribers. Connect `onListenerError` to the application's monitoring system:

```ts
const report = (error: unknown, context: KireixErrorContext) => {
  monitoring.captureException(error, { extra: context })
}

const registry = createThemeRegistry({ onListenerError: report })
const kireix = createKireix({ registry, onListenerError: report })
```

## Bundle discipline

Use subpath imports for narrow consumers:

```ts
import { createThemeRegistry } from '@blcklab/kireix/core'
import { premiumThemePlugin } from '@blcklab/kireix/presets'
```

Applications that do not use premium definitions should not import the root or presets entry.

## Release compatibility

Pin or range Kireix according to the application's dependency policy. Plugin API version 1 remains stable across compatible Kireix 1.x releases. Review the changelog before major upgrades.
