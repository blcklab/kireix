# Controller

A controller applies a theme and keeps its target in sync. The target defaults to `document.documentElement` in the browser. Pass an element to theme only part of a page.

```js
import { createKireix } from '@blcklab/kireix/core'

const kireix = createKireix({
  registry,
  target: document.documentElement,
  theme: 'kireix',
  mode: 'system',
})

kireix.apply()
```

## Read or change the current theme

```js
const stop = kireix.subscribe(({ theme, mode, appearance }) => {
  console.log(theme.id, mode, appearance)
})

await kireix.setTheme('kireix-verdant')
kireix.setMode('dark')

const snapshot = kireix.getSnapshot()
stop()
```

`getSnapshot()` returns an immutable snapshot and applies the theme on its first read if needed. `setTheme()` can load a theme asynchronously. When requests overlap, the latest request wins. An unknown ID uses the registry fallback.

`setMode()` accepts `light`, `dark`, or `system`. Use `observeSystem: false` to turn off automatic updates when the system preference changes.

## Customize the target

Set `prefix` to change the CSS variable names. The `applyOptions` object controls data attributes, the class used for dark mode, and native `color-scheme`.

```js
const preview = document.getElementById('preview')
if (preview) {
  const scoped = createKireix({
    registry,
    target: preview,
    prefix: 'preview',
    applyOptions: { darkClass: 'preview-dark' },
    clearOnDestroy: true,
  })
  scoped.apply()
}
```

Call `destroy()` when the owning view unmounts. It removes the controller's subscriptions. With `clearOnDestroy: true`, it also removes the variables, attributes, and class it applied.
