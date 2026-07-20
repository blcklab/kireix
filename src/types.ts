export type KireixAppearance = 'light' | 'dark'
export type KireixMode = 'system' | 'light' | 'dark'
export type KireixGradient = readonly [string, string, string]

export type KireixThemeTokens = {
  fontSans: string
  fontMono: string
  radiusControl: string
  radiusPanel: string
  radiusOverlay: string

  canvas: string
  surface: string
  surfaceSubtle: string
  surfaceMuted: string
  surfaceElevated: string

  text: string
  textSecondary: string
  textMuted: string
  textSubtle: string

  border: string
  borderStrong: string
  focus: string

  accent: string
  accentHover: string
  accentSoft: string
  onAccent: string

  brandStart: string
  brandMiddle: string
  brandEnd: string

  success: string
  successSoft: string
  warning: string
  warningSoft: string
  danger: string
  dangerSoft: string
  info: string
  infoSoft: string

  codeBackground: string
  codeToolbar: string
  codeBorder: string
  codeCaret: string
  codeSelection: string

  overlay: string
  shadowSoft: string
  shadowOverlay: string
  headerShadow: string
  tableShadow: string
}

export type KireixThemeVariant = {
  tokens: KireixThemeTokens
  navigationGradient: KireixGradient
  /** Optional host-specific syntax theme identifier. */
  syntaxTheme?: string
  /** Serializable host extensions ignored by Kireix core. */
  extensions?: Readonly<Record<string, unknown>>
}

export type KireixThemeVariantInput = {
  tokens?: Partial<KireixThemeTokens>
  navigationGradient?: KireixGradient
  syntaxTheme?: string
  extensions?: Readonly<Record<string, unknown>>
}

export type KireixThemeDefinition = {
  id: string
  label: string
  description?: string
  extends?: string
  tags?: readonly string[]
  light?: KireixThemeVariantInput
  dark?: KireixThemeVariantInput
}

export type KireixTheme = {
  id: string
  label: string
  description: string
  tags: readonly string[]
  light: KireixThemeVariant
  dark: KireixThemeVariant
}

export type KireixPlugin = {
  apiVersion: 1
  id: string
  version?: string
  themes: readonly KireixThemeDefinition[]
}

export type KireixPluginModule = KireixPlugin | { default: KireixPlugin }
export type KireixPluginLoader = () => Promise<KireixPluginModule>

export type KireixPluginInfo = {
  id: string
  version: string
  themeIds: readonly string[]
}

export type KireixThemeSource = {
  pluginId: string
  pluginVersion: string
}

export type KireixResolutionReason = 'requested' | 'default' | 'missing'

export type KireixResolution = {
  requestedId?: string
  resolvedId: string
  theme: KireixTheme
  fallbackUsed: boolean
  reason: KireixResolutionReason
}

export type KireixErrorContext = {
  source: 'registry-listener' | 'controller-listener' | 'system-listener'
  operation?: string
}

export type KireixErrorHandler = (error: unknown, context: KireixErrorContext) => void

export type KireixRegistryOptions = {
  fallbackTheme?: string
  onListenerError?: KireixErrorHandler
}

export type KireixRegisterOptions = {
  /** Replace a plugin previously registered with the same plugin id. */
  replace?: boolean
}

export type KireixStyleTarget = {
  style: {
    setProperty(name: string, value: string): void
    removeProperty?(name: string): void
  }
  dataset?: Record<string, string | undefined>
  classList?: {
    toggle(name: string, force?: boolean): boolean
  }
}

export type ApplyThemeOptions = {
  prefix?: string
  attributes?: boolean
  darkClass?: string | false
  /** Keep native controls and scrollbars aligned with the resolved appearance. */
  colorScheme?: boolean
}

export type ClearThemeOptions = ApplyThemeOptions

export type KireixSnapshot = {
  theme: KireixTheme
  mode: KireixMode
  appearance: KireixAppearance
}

export type KireixMediaQueryChangeEvent = { matches: boolean }
export type KireixMediaQueryListener = (event: KireixMediaQueryChangeEvent) => void

export type KireixMediaQueryList = {
  matches: boolean
  addEventListener?(type: 'change', listener: KireixMediaQueryListener): void
  removeEventListener?(type: 'change', listener: KireixMediaQueryListener): void
  /** Legacy Safari support. */
  addListener?(listener: KireixMediaQueryListener): void
  removeListener?(listener: KireixMediaQueryListener): void
}

export type KireixMatchMedia = (query: string) => KireixMediaQueryList

export type KireixControllerOptions = {
  registry: import('./registry').KireixRegistry
  target?: KireixStyleTarget
  theme?: string
  mode?: KireixMode
  prefix?: string
  matchMedia?: KireixMatchMedia
  /** React to operating-system appearance changes while mode is system. Defaults to true. */
  observeSystem?: boolean
  /** Remove Kireix variables and attributes when destroy() is called. Defaults to false. */
  clearOnDestroy?: boolean
  onListenerError?: KireixErrorHandler
  applyOptions?: Omit<ApplyThemeOptions, 'prefix'>
}

export type KireixController = Readonly<{
  apply(): KireixSnapshot
  getSnapshot(): KireixSnapshot
  setTheme(id: string): Promise<KireixSnapshot>
  setMode(mode: KireixMode): KireixSnapshot
  subscribe(listener: (snapshot: KireixSnapshot) => void): () => void
  destroy(): void
}>

export type KireixPreferences = {
  theme?: string
  mode?: KireixMode
}

export type KireixPreferenceAdapter = {
  read(): KireixPreferences
  write(preferences: KireixPreferences): void
  clear(): void
}

export type KireixStorageLike = {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export type KireixLocalStorageOptions = {
  key?: string
  storage?: KireixStorageLike
}

export type CreateThemeStyleOptions = {
  selector?: string
  prefix?: string
  colorScheme?: boolean
}

export type CreateThemeBootstrapScriptOptions = {
  theme: KireixTheme
  mode?: KireixMode
  /** Optional storage key containing either a mode string or JSON with a mode property. */
  storageKey?: string
  prefix?: string
  attributes?: boolean
  darkClass?: string | false
  colorScheme?: boolean
}
