# Vanilla JavaScript Integration

```ts
import {
  createKireix,
  createThemeRegistry,
} from '@blcklab/kireix/core'
import { premiumThemePlugin } from '@blcklab/kireix/presets'
import { createLocalStoragePreferenceAdapter } from '@blcklab/kireix/persistence'

const registry = createThemeRegistry()
registry.register(premiumThemePlugin)

const preferences = createLocalStoragePreferenceAdapter({
  key: 'my-app.theme',
})
const saved = preferences.read()

const kireix = createKireix({
  registry,
  target: document.documentElement,
  theme: saved.theme || 'kireix',
  mode: saved.mode || 'system',
  clearOnDestroy: true,
})

kireix.apply()

const themeSelect = document.querySelector('#theme')
const modeSelect = document.querySelector('#mode')

themeSelect?.addEventListener('change', async (event) => {
  const select = event.currentTarget as HTMLSelectElement
  await kireix.setTheme(select.value)
})

modeSelect?.addEventListener('change', (event) => {
  const select = event.currentTarget as HTMLSelectElement
  kireix.setMode(select.value as 'system' | 'light' | 'dark')
})

const stopPersistence = kireix.subscribe(({ theme, mode }) => {
  preferences.write({ theme: theme.id, mode })
})

window.addEventListener('pagehide', () => {
  stopPersistence()
  kireix.destroy()
}, { once: true })
```

