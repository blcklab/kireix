# Getting started

Install Kireix with npm. The package requires Node.js 20.11 or later.

```bash
npm install @blcklab/kireix
```

## Apply a theme

Run this in your browser entry point. Registering the built-in themes also adds the default fallback, `kireix`.

```js
import { createKireix, createThemeRegistry, premiumThemePlugin } from '@blcklab/kireix'

const registry = createThemeRegistry()
registry.register(premiumThemePlugin)

const kireix = createKireix({ registry, theme: 'kireix-aurora', mode: 'system' })
kireix.apply()
```

Kireix sets CSS variables, `data-kireix-theme`, and `data-kireix-appearance` on `<html>`. It also sets the browser's `color-scheme` and toggles the `dark` class.

## Style your page

```css
body {
  color: var(--kireix-text);
  background: var(--kireix-canvas);
  font-family: var(--kireix-font-sans);
}

.button {
  color: var(--kireix-on-accent);
  background: var(--kireix-accent);
  border-radius: var(--kireix-radius-control);
}

.button:hover {
  background: var(--kireix-accent-hover);
}
```

## Switch themes or modes

```js
await kireix.setTheme('kireix-oceanic')
kireix.setMode('dark')
kireix.setMode('system')
```

Use `system` to follow the user's device preference. Call `kireix.destroy()` when the app or layout that owns it unmounts.

See the [token list](./design-tokens.md) or follow a guide for [plain JavaScript](./frameworks/vanilla.md), [Vue](./frameworks/vue.md), or [React](./frameworks/react.md).
