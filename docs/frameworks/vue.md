# Vue

Put the theme controls in your app shell so one controller owns the page theme. Create it in `onMounted()` to apply it in the browser.

```vue
<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import {
  createKireix,
  createThemeRegistry,
  premiumThemePlugin,
  type KireixController,
  type KireixMode,
} from '@blcklab/kireix'

const modes = ['system', 'light', 'dark'] as const
const mode = ref<KireixMode>()
let controller: KireixController | undefined

onMounted(() => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)

  controller = createKireix({ registry, theme: 'kireix-aurora', clearOnDestroy: true })
  controller.subscribe((snapshot) => {
    mode.value = snapshot.mode
  })
  controller.apply()
})

onUnmounted(() => controller?.destroy())

function changeMode(value: KireixMode) {
  controller?.setMode(value)
}
</script>

<template>
  <div role="group" aria-label="Color mode">
    <button
      v-for="value in modes"
      :key="value"
      type="button"
      :disabled="mode === undefined"
      :aria-pressed="mode === value"
      @click="changeMode(value)"
    >
      {{ value }}
    </button>
  </div>
</template>
```

Use the [CSS variables](../design-tokens.md) in global or scoped styles. To apply the theme before Vue mounts on a server-rendered page, use the [SSR helpers](../ssr.md).
