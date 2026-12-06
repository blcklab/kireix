# Save user preferences

Use the local storage adapter to remember a theme ID and mode between visits. Start with a registry that already has your themes registered.

```js
import { createKireix } from '@blcklab/kireix/core'
import { createLocalStoragePreferenceAdapter } from '@blcklab/kireix/persistence'

const preferences = createLocalStoragePreferenceAdapter()
const saved = preferences.read()

const kireix = createKireix({
  registry,
  theme: saved.theme,
  mode: saved.mode ?? 'system',
})

kireix.apply()

const stop = kireix.subscribe(({ theme, mode }) => {
  preferences.write({ theme: theme.id, mode })
})
```

For a saved theme that loads on demand, register its loader and use `await kireix.setTheme(saved.theme)` when a saved ID exists. Do this before subscribing so you save the resolved selection.

The default key is `kireix.preferences`. Set `key` to use a different name and pass the same key as `storageKey` to the [SSR bootstrap](./ssr.md). To use another storage backend, pass a `storage` object with `getItem`, `setItem`, and `removeItem` methods.

`read()` returns an empty object when no preferences can be read and skips invalid fields. `preferences.clear()` forgets the saved selection. Call `stop()` to stop saving changes, or destroy the controller when the owning app unmounts.
