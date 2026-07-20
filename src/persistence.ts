import { isKireixThemeId } from './registry'
import type {
  KireixLocalStorageOptions,
  KireixMode,
  KireixPreferenceAdapter,
  KireixPreferences,
  KireixStorageLike,
} from './types'

export const DEFAULT_KIREIX_STORAGE_KEY = 'kireix.preferences'

function defaultStorage(): KireixStorageLike | undefined {
  if (typeof localStorage === 'undefined') return undefined
  return localStorage
}

function isMode(value: unknown): value is KireixMode {
  return value === 'system' || value === 'light' || value === 'dark'
}

function normalizePreferences(value: unknown): KireixPreferences {
  if (!value || typeof value !== 'object') return {}
  const source = value as Record<string, unknown>
  return Object.freeze({
    ...(isKireixThemeId(source.theme) ? { theme: source.theme } : {}),
    ...(isMode(source.mode) ? { mode: source.mode } : {}),
  })
}

export function createLocalStoragePreferenceAdapter(
  options: KireixLocalStorageOptions = {},
): KireixPreferenceAdapter {
  const key = options.key?.trim() || DEFAULT_KIREIX_STORAGE_KEY
  const storage = options.storage || defaultStorage()

  return Object.freeze({
    read(): KireixPreferences {
      if (!storage) return {}
      try {
        const value = storage.getItem(key)
        if (!value) return {}
        return normalizePreferences(JSON.parse(value))
      } catch {
        return {}
      }
    },
    write(preferences: KireixPreferences): void {
      if (!storage) return
      const normalized = normalizePreferences(preferences)
      try {
        storage.setItem(key, JSON.stringify(normalized))
      } catch {
        // Storage can be unavailable in private mode, sandboxed frames, or SSR.
      }
    },
    clear(): void {
      if (!storage) return
      try {
        storage.removeItem(key)
      } catch {
        // Intentionally fail soft for unavailable browser storage.
      }
    },
  })
}
