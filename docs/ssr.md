# Server rendering

Generate CSS on the server to show a theme before your browser app starts. The optional bootstrap script can apply the user's light or dark preference before hydration.

```js
import { createThemeRegistry } from '@blcklab/kireix/core'
import { premiumThemePlugin } from '@blcklab/kireix/presets'
import { createThemeStyle, createThemeBootstrapScript } from '@blcklab/kireix/ssr'

const registry = createThemeRegistry()
registry.register(premiumThemePlugin)

const theme = registry.resolve('kireix-aurora')
const css = createThemeStyle(theme, 'light')
const bootstrap = createThemeBootstrapScript({
  theme,
  mode: 'system',
  storageKey: 'kireix.preferences',
})
```

Render `css` inside a `<style>` element in the document head. Render `bootstrap` in a `<script>` in the head before your application starts. If your site uses a Content Security Policy, authorize the script with a nonce or an approved hash.

## Match the first render on the client

The bootstrap applies the supplied theme. It can read a saved mode from storage and resolve `system` using the browser preference. To apply a different saved theme on the first paint, resolve that theme on the server from an app-controlled registry.

Start the browser controller with the same theme and mode settings. If you change the variable prefix, dark class, data attributes, or `color-scheme` behavior, use the same settings in the bootstrap and controller. Use the same storage key for the bootstrap and the [persistence adapter](./persistence.md).
