# Load themes on demand

Register a loader when a theme is optional and you want to keep its definitions out of the initial bundle.

```js
registry.registerLoader(
  ['acme-brand', 'acme-brand-soft'],
  () => import('@acme/kireix-theme-brand'),
)

await kireix.setTheme('acme-brand')
```

`setTheme()` calls `registry.ensure(id)` to load and register the plugin before applying the theme. Use `ensure()` directly when you only need the resolved theme. `resolve()` only looks at themes already registered.

The loader can return a plugin object or a module that exports one as its default. The plugin must declare every theme ID in the list. Calls that need the same loader share one request, and a failed load can be retried.

Keep the import path in your app code. A user's saved preference can choose a listed theme ID. See [Plugin security](./security.md).
