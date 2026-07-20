# Vue 3 Integration

Kireix does not require a Vue adapter. A small composable keeps integration explicit and tree-shakable.

```ts
// src/composables/useKireix.ts
import { onScopeDispose, readonly, shallowRef } from 'vue'
import {
  createKireix,
  createThemeRegistry,
  type KireixMode,
  type KireixSnapshot,
} from '@blcklab/kireix/core'
import { premiumThemePlugin } from '@blcklab/kireix/presets'
import { createLocalStoragePreferenceAdapter } from '@blcklab/kireix/persistence'

const registry = createThemeRegistry()
registry.register(premiumThemePlugin)

const preferences = createLocalStoragePreferenceAdapter({
  key: 'my-app.theme',
})

let shared:
  | ReturnType<typeof createKireix>
  | undefined

export function useKireix() {
  const saved = preferences.read()

  shared ||= createKireix({
    registry,
    theme: saved.theme || 'kireix',
    mode: saved.mode || 'system',
  })

  const snapshot = shallowRef<KireixSnapshot>(shared.getSnapshot())

  const stop = shared.subscribe((value) => {
    snapshot.value = value
    preferences.write({
      theme: value.theme.id,
      mode: value.mode,
    })
  })

  onScopeDispose(stop)

  return {
    snapshot: readonly(snapshot),
    setTheme: (id: string) => shared!.setTheme(id),
    setMode: (mode: KireixMode) => shared!.setMode(mode),
  }
}
```

Use it from a component:

```vue
<script setup lang="ts">
import { KIREIX_PREMIUM_THEME_IDS } from '@blcklab/kireix/catalog'
import { useKireix } from '@/composables/useKireix'

const { snapshot, setTheme, setMode } = useKireix()
</script>

<template>
  <select
    :value="snapshot.theme.id"
    @change="setTheme(($event.target as HTMLSelectElement).value)"
  >
    <option v-for="id in KIREIX_PREMIUM_THEME_IDS" :key="id" :value="id">
      {{ id }}
    </option>
  </select>

  <select
    :value="snapshot.mode"
    @change="setMode(($event.target as HTMLSelectElement).value as 'system' | 'light' | 'dark')"
  >
    <option value="system">System</option>
    <option value="light">Light</option>
    <option value="dark">Dark</option>
  </select>
</template>
```

## Application lifetime

For a single global controller, create it in an application service or plugin and destroy it when the application is unmounted. Component subscriptions should be disposed independently as shown above.

## SSR

Do not depend on `document` during server setup. Use the SSR helpers to render initial variables, then create or apply the controller on the client. See [Server rendering](../ssr.md).
