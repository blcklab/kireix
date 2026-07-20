import { applyTheme, clearTheme, resolveAppearance } from './dom'
import type {
  ApplyThemeOptions,
  KireixAppearance,
  KireixController,
  KireixControllerOptions,
  KireixMatchMedia,
  KireixMediaQueryChangeEvent,
  KireixMediaQueryList,
  KireixMode,
  KireixSnapshot,
  KireixStyleTarget,
} from './types'

const SYSTEM_QUERY = '(prefers-color-scheme: dark)'

function defaultTarget(): KireixStyleTarget | undefined {
  if (typeof document === 'undefined') return undefined
  return document.documentElement
}

function defaultMatchMedia(query: string): KireixMediaQueryList {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return { matches: false }
  return window.matchMedia(query)
}

function isMode(value: string): value is KireixMode {
  return value === 'system' || value === 'light' || value === 'dark'
}

function addMediaListener(media: KireixMediaQueryList, listener: (event: KireixMediaQueryChangeEvent) => void): () => void {
  if (media.addEventListener && media.removeEventListener) {
    media.addEventListener('change', listener)
    return () => media.removeEventListener?.('change', listener)
  }

  if (media.addListener && media.removeListener) {
    media.addListener(listener)
    return () => media.removeListener?.(listener)
  }

  return () => undefined
}

function createApplyOptions(options: KireixControllerOptions): ApplyThemeOptions {
  return {
    ...(options.applyOptions || {}),
    ...(options.prefix ? { prefix: options.prefix } : {}),
  }
}

export function createKireix(options: KireixControllerOptions): KireixController {
  let themeId = options.theme || options.registry.fallbackTheme
  let mode: KireixMode = options.mode || 'system'
  const target = options.target || defaultTarget()
  const matchMedia: KireixMatchMedia = options.matchMedia || defaultMatchMedia
  const applyOptions = createApplyOptions(options)
  const listeners = new Set<(snapshot: KireixSnapshot) => void>()
  const media = matchMedia(SYSTEM_QUERY)
  let snapshot: KireixSnapshot | undefined
  let destroyed = false
  let themeRequestId = 0

  function assertActive(): void {
    if (destroyed) throw new Error('This Kireix controller has been destroyed.')
  }

  function compute(): KireixSnapshot {
    const theme = options.registry.resolve(themeId)
    const appearance: KireixAppearance = mode === 'system'
      ? media.matches ? 'dark' : 'light'
      : resolveAppearance(mode, matchMedia)
    return Object.freeze({ theme, mode, appearance })
  }

  function emit(value: KireixSnapshot): void {
    for (const listener of listeners) {
      try {
        listener(value)
      } catch (error) {
        options.onListenerError?.(error, { source: 'controller-listener', operation: 'commit' })
      }
    }
  }

  function commit(): KireixSnapshot {
    assertActive()
    snapshot = compute()
    if (target) applyTheme(target, snapshot.theme, snapshot.appearance, applyOptions)
    emit(snapshot)
    return snapshot
  }

  async function setTheme(id: string): Promise<KireixSnapshot> {
    assertActive()
    const requestId = ++themeRequestId

    try {
      const loaded = await options.registry.ensure(id)
      if (requestId !== themeRequestId || destroyed) return getSnapshot()
      themeId = loaded?.id || options.registry.resolve(id).id
      return commit()
    } catch (error) {
      if (requestId !== themeRequestId || destroyed) return getSnapshot()
      throw error
    }
  }

  function setMode(value: KireixMode): KireixSnapshot {
    assertActive()
    if (!isMode(value)) throw new Error(`Invalid Kireix mode "${value}".`)
    mode = value
    return commit()
  }

  function getSnapshot(): KireixSnapshot {
    if (snapshot) return snapshot
    if (destroyed) return compute()
    return commit()
  }

  function subscribe(listener: (value: KireixSnapshot) => void): () => void {
    assertActive()
    if (typeof listener !== 'function') throw new Error('A Kireix controller listener must be a function.')
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  const handleSystemChange = (): void => {
    if (destroyed || mode !== 'system') return
    try {
      commit()
    } catch (error) {
      options.onListenerError?.(error, { source: 'system-listener', operation: 'appearance-change' })
    }
  }

  const stopMedia = options.observeSystem === false
    ? () => undefined
    : addMediaListener(media, handleSystemChange)

  const stopRegistry = options.registry.subscribe(() => {
    if (destroyed || !snapshot) return
    commit()
  })

  function destroy(): void {
    if (destroyed) return
    destroyed = true
    themeRequestId += 1
    stopMedia()
    stopRegistry()
    listeners.clear()
    if (target && options.clearOnDestroy) clearTheme(target, applyOptions)
  }

  return Object.freeze({
    apply: commit,
    getSnapshot,
    setTheme,
    setMode,
    subscribe,
    destroy,
  })
}
