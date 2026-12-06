# React

Create one Kireix controller in a component that stays mounted while your app is open. Use an effect to apply it in the browser and clean it up on unmount.

```tsx
import { useEffect, useRef, useState } from 'react'
import {
  createKireix,
  createThemeRegistry,
  premiumThemePlugin,
  type KireixController,
  type KireixMode,
} from '@blcklab/kireix'

const modes = ['system', 'light', 'dark'] as const

export function ThemeControls() {
  const controller = useRef<KireixController | null>(null)
  const [mode, setMode] = useState<KireixMode>()

  useEffect(() => {
    const registry = createThemeRegistry()
    registry.register(premiumThemePlugin)

    const kireix = createKireix({ registry, theme: 'kireix-aurora', clearOnDestroy: true })
    controller.current = kireix
    kireix.subscribe((snapshot) => setMode(snapshot.mode))
    kireix.apply()

    return () => {
      controller.current = null
      kireix.destroy()
    }
  }, [])

  return (
    <div role="group" aria-label="Color mode">
      {modes.map((value) => (
        <button
          key={value}
          type="button"
          disabled={mode === undefined}
          aria-pressed={mode === value}
          onClick={() => controller.current?.setMode(value)}
        >
          {value}
        </button>
      ))}
    </div>
  )
}
```

Style the rest of the app with the [CSS variables](../design-tokens.md). If you're rendering HTML on the server, use [the SSR helpers](../ssr.md) to set the initial theme before React mounts.
