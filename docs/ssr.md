# Server Rendering and No-Flash Setup

Kireix's SSR helpers generate deterministic CSS and a small pre-hydration script for one known theme.

## Render initial CSS

```ts
import { createThemeRegistry } from '@blcklab/kireix/core'
import { premiumThemePlugin } from '@blcklab/kireix/presets'
import { createThemeStyle } from '@blcklab/kireix/ssr'

const registry = createThemeRegistry()
registry.register(premiumThemePlugin)

const theme = registry.resolve('kireix-aurora')
const css = createThemeStyle(theme, 'light')
```

Render the result inside a `<style>` element in the document head:

```html
<style id="kireix-initial-theme">:root{...}</style>
```

Custom options are supported:

```ts
createThemeStyle(theme, 'dark', {
  selector: ':root',
  prefix: 'acme',
  colorScheme: true,
})
```

## Apply the correct appearance before hydration

```ts
import { createThemeBootstrapScript } from '@blcklab/kireix/ssr'

const bootstrap = createThemeBootstrapScript({
  theme,
  mode: 'system',
  storageKey: 'acme.theme-preferences',
})
```

Place the generated script in the document head before application styles or the hydration bundle whenever possible:

```html
<script nonce="YOUR_CSP_NONCE">/* generated bootstrap */</script>
```

The script:

- Reads a raw stored mode or JSON containing `{ mode }`.
- Resolves `system` through `prefers-color-scheme`.
- Applies the known theme's variables directly to `<html>`.
- Synchronizes `color-scheme`, data attributes, and the dark class.
- Fails silently if browser storage or DOM operations are unavailable.

## Important theme-selection behavior

The bootstrap helper receives one resolved theme. It restores appearance mode, not an arbitrary stored theme definition. For a user-selected theme with a no-flash guarantee, the server must know and resolve that theme before rendering, or the application must preload the selected theme and generate an equivalent trusted bootstrap strategy.

Do not turn a cookie, URL parameter, or storage value into a dynamic module path. Resolve user choices only against an application-controlled registry or loader allowlist.

## Hydration

Create the client controller with the same initial theme, prefix, storage key behavior, attributes, dark class, and mode. Matching configuration prevents hydration-time visual changes.

```ts
const saved = preferences.read()

const kireix = createKireix({
  registry,
  theme: theme.id,
  mode: saved.mode || 'system',
})

kireix.apply()
```

## Content Security Policy

The bootstrap is inline JavaScript. Applications with a strict CSP should authorize it with a per-request nonce or an approved hash. Do not weaken `script-src` broadly to accommodate the helper.
