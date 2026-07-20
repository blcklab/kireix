# Controller

The controller manages one active theme selection and mode, then applies the resolved appearance to a target.

## Create a controller

```ts
import { createKireix } from '@blcklab/kireix/core'

const kireix = createKireix({
  registry,
  target: document.documentElement,
  theme: 'kireix',
  mode: 'system',
})

kireix.apply()
```

When `target` is omitted in a browser, Kireix uses `document.documentElement`. During SSR, the default target is absent and controller state can still be resolved without touching the DOM.

## Read state

```ts
const snapshot = kireix.getSnapshot()

snapshot.theme
snapshot.mode
snapshot.appearance
```

Snapshots are immutable.

## Change theme

```ts
await kireix.setTheme('kireix-verdant')
```

`setTheme()` calls `registry.ensure()`, so it supports both registered themes and allowlisted lazy themes. Concurrent requests are race-safe: the latest requested theme wins even when an older loader finishes later.

Unknown IDs resolve to the registry fallback.

## Change mode

```ts
kireix.setMode('light')
kireix.setMode('dark')
kireix.setMode('system')
```

Invalid mode values throw an error.

## Subscribe

```ts
const stop = kireix.subscribe((snapshot) => {
  console.log(snapshot.theme.id, snapshot.mode, snapshot.appearance)
})

stop()
```

## Application options

```ts
const kireix = createKireix({
  registry,
  prefix: 'acme',
  observeSystem: true,
  clearOnDestroy: true,
  applyOptions: {
    attributes: true,
    darkClass: 'theme-dark',
    colorScheme: true,
  },
})
```

- `prefix` changes the CSS variable prefix.
- `observeSystem` controls whether system-mode changes are observed. It defaults to `true`.
- `clearOnDestroy` removes applied theme state during cleanup. It defaults to `false`.
- `applyOptions.attributes` controls the data attributes.
- `applyOptions.darkClass` changes the class used for dark appearance. Use `false` to disable it.
- `applyOptions.colorScheme` controls native `color-scheme` synchronization.

## Cleanup

```ts
kireix.destroy()
```

Destroying removes media-query and registry subscriptions and clears controller subscribers. Further mutating calls throw because the controller is no longer active.
