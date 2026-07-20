# Persistence

Kireix provides a small local-storage adapter for persisting a theme ID and mode. It is optional and imported from a dedicated entry point.

## Create an adapter

```ts
import {
  createLocalStoragePreferenceAdapter,
  DEFAULT_KIREIX_STORAGE_KEY,
} from '@blcklab/kireix/persistence'

const preferences = createLocalStoragePreferenceAdapter()
```

The default key is `kireix.preferences`.

## Restore preferences

```ts
const saved = preferences.read()

const kireix = createKireix({
  registry,
  theme: saved.theme || 'kireix',
  mode: saved.mode || 'system',
})

kireix.apply()
```

Unknown but syntactically valid theme IDs are allowed in storage and will resolve through the registry fallback unless a matching lazy loader is used by `setTheme()`.

## Persist changes

```ts
const stop = kireix.subscribe(({ theme, mode }) => {
  preferences.write({
    theme: theme.id,
    mode,
  })
})
```

## Clear preferences

```ts
preferences.clear()
```

## Custom key

```ts
const preferences = createLocalStoragePreferenceAdapter({
  key: 'acme.theme-preferences',
})
```

Use the same key in the SSR bootstrap helper when it should restore the saved mode before hydration.

## Custom storage

```ts
const memoryStorage = new Map<string, string>()

const preferences = createLocalStoragePreferenceAdapter({
  storage: {
    getItem: (key) => memoryStorage.get(key) ?? null,
    setItem: (key, value) => memoryStorage.set(key, value),
    removeItem: (key) => memoryStorage.delete(key),
  },
})
```

## Failure behavior

The adapter fails softly when storage is absent, blocked, malformed, full, or unavailable during SSR. `read()` returns an empty object and write/clear operations become safe no-ops.
