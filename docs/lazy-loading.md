# Lazy Loading

Lazy loading keeps optional theme definitions outside the initial application bundle while preserving an explicit trust boundary.

## Register a loader

```ts
registry.registerLoader(
  ['acme-brand', 'acme-brand-soft'],
  () => import('@acme/kireix-theme-brand'),
)
```

The array is an allowlist of theme IDs that the loader promises to provide.

## Load a theme

```ts
const theme = await registry.ensure('acme-brand')
```

A controller calls `ensure()` automatically from `setTheme()`:

```ts
await kireix.setTheme('acme-brand')
```

## Loader contract

The imported module may be either:

```ts
export default plugin
```

or a plugin object returned directly by a custom loader.

The loaded plugin must declare every promised theme ID. Missing promised IDs reject the load, leave the loader available for a later retry, and do not partially register the plugin.

## Concurrency

Requests for IDs served by the same loader share one in-flight promise. The plugin is not downloaded or registered multiple times.

The controller also protects user intent. When two theme changes overlap, the most recent call controls the final state.

## Safe patterns

Prefer a static loader map:

```ts
const loaders = {
  'acme-brand': () => import('@acme/kireix-theme-brand'),
  'partner-theme': () => import('@partner/kireix-theme'),
}

registry.registerLoader(['acme-brand'], loaders['acme-brand'])
registry.registerLoader(['partner-theme'], loaders['partner-theme'])
```

Do not do this:

```ts
// Unsafe: package name originates from untrusted input.
registry.registerLoader([themeId], () => import(userProvidedPackage))
```

Theme selection may come from user preferences. Module selection must remain controlled by the application.
