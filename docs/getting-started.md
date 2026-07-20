# Getting Started

## Install

```bash
npm install @blcklab/kireix
```

## Apply a built-in theme

```ts
import {
  createKireix,
  createThemeRegistry,
  premiumThemePlugin,
} from '@blcklab/kireix'

const registry = createThemeRegistry()
registry.register(premiumThemePlugin)

const kireix = createKireix({
  registry,
  target: document.documentElement,
  theme: 'kireix-aurora',
  mode: 'system',
})

kireix.apply()
```

Kireix now applies semantic CSS variables to `<html>`, sets `data-kireix-theme` and `data-kireix-appearance`, synchronizes the native `color-scheme`, and toggles the `dark` class when the resolved appearance is dark.

## Use the variables

```css
:root {
  font-family: var(--kireix-font-sans);
  color: var(--kireix-text);
  background: var(--kireix-canvas);
}

.card {
  color: var(--kireix-text);
  background: var(--kireix-surface);
  border: 1px solid var(--kireix-border);
  border-radius: var(--kireix-radius-panel);
  box-shadow: var(--kireix-shadow-soft);
}

.button-primary {
  color: var(--kireix-on-accent);
  background: var(--kireix-accent);
  border-radius: var(--kireix-radius-control);
}

.button-primary:hover {
  background: var(--kireix-accent-hover);
}
```

## Change the theme or mode

```ts
await kireix.setTheme('kireix-oceanic')
kireix.setMode('dark')

// Return to the operating-system preference.
kireix.setMode('system')
```

## Clean up

Long-lived single-page applications should destroy a controller when its owning application or layout is removed.

```ts
kireix.destroy()
```

Set `clearOnDestroy: true` during controller creation when the controller should also remove Kireix variables, attributes, and the dark class from its target.

## Next steps

Read [Core concepts](./core-concepts.md), then choose the integration guide for [Vue](./frameworks/vue.md), [React](./frameworks/react.md), or [Vanilla JavaScript](./frameworks/vanilla.md).
