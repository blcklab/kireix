# React Integration

Kireix can be exposed through React context and `useSyncExternalStore` without a runtime adapter.

```tsx
// KireixProvider.tsx
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import {
  createKireix,
  createThemeRegistry,
  type KireixController,
  type KireixMode,
} from '@blcklab/kireix/core'
import { premiumThemePlugin } from '@blcklab/kireix/presets'
import { createLocalStoragePreferenceAdapter } from '@blcklab/kireix/persistence'

const KireixContext = createContext<KireixController | null>(null)

export function KireixProvider({ children }: { children: ReactNode }) {
  const controller = useMemo(() => {
    const registry = createThemeRegistry()
    registry.register(premiumThemePlugin)

    const preferences = createLocalStoragePreferenceAdapter({
      key: 'my-app.theme',
    })
    const saved = preferences.read()

    const instance = createKireix({
      registry,
      theme: saved.theme || 'kireix',
      mode: saved.mode || 'system',
      clearOnDestroy: true,
    })

    instance.apply()
    return instance
  }, [])

  useEffect(() => {
    const preferences = createLocalStoragePreferenceAdapter({
      key: 'my-app.theme',
    })
    const stop = controller.subscribe(({ theme, mode }) => {
      preferences.write({ theme: theme.id, mode })
    })

    return () => {
      stop()
      controller.destroy()
    }
  }, [controller])

  return (
    <KireixContext.Provider value={controller}>
      {children}
    </KireixContext.Provider>
  )
}

export function useKireix() {
  const controller = useContext(KireixContext)
  if (!controller) throw new Error('useKireix must be used inside KireixProvider.')

  const snapshot = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot,
  )

  return {
    snapshot,
    setTheme: controller.setTheme,
    setMode: (mode: KireixMode) => controller.setMode(mode),
  }
}
```

The provider owns the controller. Individual components subscribe through React's external-store API and receive immutable snapshots.

For React server rendering, generate the initial style and bootstrap script outside the client provider. See [Server rendering](../ssr.md).
