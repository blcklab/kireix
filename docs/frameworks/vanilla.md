# Plain JavaScript

Create the controller in your browser entry point. The default target is `<html>`. Use the [CSS variables](../design-tokens.md) in your styles.

```html
<button type="button" id="dark-mode">Dark</button>
<button type="button" id="system-mode">System</button>
```

```js
import { createKireix, createThemeRegistry, premiumThemePlugin } from '@blcklab/kireix'

const registry = createThemeRegistry()
registry.register(premiumThemePlugin)

const kireix = createKireix({ registry, theme: 'kireix-aurora', mode: 'system' })
kireix.apply()

document.getElementById('dark-mode').addEventListener('click', () => {
  kireix.setMode('dark')
})

document.getElementById('system-mode').addEventListener('click', () => {
  kireix.setMode('system')
})
```

If the controller belongs to a view that your app later removes, clean up its event handlers and call `kireix.destroy()` when the view is removed. To keep the selected mode between visits, see [persistence](../persistence.md).

For a full HTML page using the local build, see the [vanilla example](../../examples/vanilla/index.html).
