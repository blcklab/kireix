# Troubleshooting

## `Kireix fallback theme "kireix" is not registered`

The registry is empty or the plugin that owns the fallback was not registered.

```ts
const registry = createThemeRegistry()
registry.register(premiumThemePlugin)
```

For a custom fallback, register the owning plugin before resolving themes.

## The page does not change appearance

Confirm that:

- `kireix.apply()` has been called.
- The target supports `style.setProperty()`.
- Application CSS uses the same variable prefix.
- A more specific hard-coded style is not overriding token-based CSS.

Inspect `<html>` for `data-kireix-theme`, `data-kireix-appearance`, and generated CSS variables.

## Dark mode does not follow the operating system

Use mode `system` and leave `observeSystem` enabled:

```ts
createKireix({ registry, mode: 'system', observeSystem: true })
```

A custom `matchMedia` implementation must support a `matches` value and change listeners to react after initialization.

## The `dark` class conflicts with another system

Change or disable it:

```ts
createKireix({
  registry,
  applyOptions: { darkClass: 'kireix-dark' },
})

createKireix({
  registry,
  applyOptions: { darkClass: false },
})
```

## A lazy theme falls back instead of loading

Use `await kireix.setTheme(id)` or `await registry.ensure(id)`. Calling `registry.resolve(id)` alone never starts a lazy loader.

Also verify that the promised ID exactly matches a theme declared by the imported plugin.

## Plugin registration fails after replacement

Replacement recomputes the entire inheritance graph. Check whether the replacement:

- Removed a parent used by another plugin.
- Created an inheritance cycle.
- Tried to claim an ID owned by another plugin.
- Omitted required tokens or a navigation gradient from a standalone theme.

The old registry remains active after a failed replacement.

## Preferences are not restored

Verify that read and write operations use the same storage key. Storage may also be blocked in private browsing, sandboxed frames, or restricted environments; the adapter intentionally fails softly.

## The initial page flashes the wrong appearance

Use `createThemeStyle()` and `createThemeBootstrapScript()` in the document head, then match their configuration on the client. The bootstrap restores mode for one known theme; it does not dynamically import a stored theme.

## TypeScript cannot resolve a subpath

Use a modern module-resolution mode suitable for packages with `exports`, such as `NodeNext`, `Node16`, or `Bundler`. Ensure the installed Kireix version is current and avoid importing files from `dist` directly.

## CommonJS usage

Use the public package export:

```js
const { createThemeRegistry } = require('@blcklab/kireix/core')
```

Do not require an internal `.js` file from `dist`.
