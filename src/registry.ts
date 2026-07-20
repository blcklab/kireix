import { TOKEN_KEYS } from './token-map'
import type {
  KireixAppearance,
  KireixPlugin,
  KireixPluginInfo,
  KireixPluginLoader,
  KireixPluginModule,
  KireixRegisterOptions,
  KireixRegistryOptions,
  KireixResolution,
  KireixTheme,
  KireixThemeDefinition,
  KireixThemeSource,
  KireixThemeTokens,
  KireixThemeVariant,
} from './types'

export const KIREIX_PLUGIN_API_VERSION = 1
export const DEFAULT_KIREIX_THEME_ID = 'kireix'

const THEME_ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/
const PLUGIN_ID_PATTERN = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/
const VERSION_PATTERN = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/

const DEFAULT_PLUGIN_VERSION = '0.0.0'

type StoredDefinition = {
  definition: KireixThemeDefinition
  source: KireixThemeSource
}

type LoaderRecord = {
  themeIds: readonly string[]
  load: KireixPluginLoader
  promise: Promise<void> | undefined
}

function assertText(value: unknown, label: string): asserts value is string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${label} must be a non-empty string.`)
  }
}

function validateGradient(value: readonly string[], label: string): void {
  if (value.length !== 3 || value.some((color) => typeof color !== 'string' || !color.trim())) {
    throw new Error(`${label} must contain exactly three CSS colors.`)
  }
}

function validateTokens(tokens: KireixThemeTokens, label: string): void {
  for (const key of TOKEN_KEYS) assertText(tokens[key], `${label}.${key}`)
}

function normalizeTags(tags: readonly string[] | undefined, label: string): readonly string[] | undefined {
  if (tags === undefined) return undefined
  if (!Array.isArray(tags)) throw new Error(`${label} must be an array of strings.`)

  const normalized = tags.map((tag, index) => {
    assertText(tag, `${label}[${index}]`)
    return tag.trim()
  })

  if (new Set(normalized).size !== normalized.length) {
    throw new Error(`${label} contains duplicate tags.`)
  }

  return Object.freeze(normalized)
}

function normalizeDefinition(definition: KireixThemeDefinition): KireixThemeDefinition {
  if (!isKireixThemeId(definition.id)) throw new Error(`Invalid Kireix theme id "${definition.id}".`)
  assertText(definition.label, `Theme "${definition.id}" label`)
  if (definition.description !== undefined) assertText(definition.description, `Theme "${definition.id}" description`)
  if (definition.extends !== undefined && !isKireixThemeId(definition.extends)) {
    throw new Error(`Theme "${definition.id}" has invalid parent theme id "${definition.extends}".`)
  }

  const tags = normalizeTags(definition.tags, `Theme "${definition.id}" tags`)

  return Object.freeze({
    id: definition.id,
    label: definition.label.trim(),
    ...(definition.description !== undefined ? { description: definition.description.trim() } : {}),
    ...(definition.extends !== undefined ? { extends: definition.extends } : {}),
    ...(tags ? { tags } : {}),
    ...(definition.light
      ? {
          light: Object.freeze({
            ...(definition.light.tokens ? { tokens: Object.freeze({ ...definition.light.tokens }) } : {}),
            ...(definition.light.navigationGradient
              ? { navigationGradient: Object.freeze([...definition.light.navigationGradient]) as KireixThemeVariant['navigationGradient'] }
              : {}),
            ...(definition.light.syntaxTheme !== undefined ? { syntaxTheme: definition.light.syntaxTheme } : {}),
            ...(definition.light.extensions ? { extensions: Object.freeze({ ...definition.light.extensions }) } : {}),
          }),
        }
      : {}),
    ...(definition.dark
      ? {
          dark: Object.freeze({
            ...(definition.dark.tokens ? { tokens: Object.freeze({ ...definition.dark.tokens }) } : {}),
            ...(definition.dark.navigationGradient
              ? { navigationGradient: Object.freeze([...definition.dark.navigationGradient]) as KireixThemeVariant['navigationGradient'] }
              : {}),
            ...(definition.dark.syntaxTheme !== undefined ? { syntaxTheme: definition.dark.syntaxTheme } : {}),
            ...(definition.dark.extensions ? { extensions: Object.freeze({ ...definition.dark.extensions }) } : {}),
          }),
        }
      : {}),
  })
}

function normalizePlugin(plugin: KireixPlugin): KireixPlugin {
  if (plugin.apiVersion !== KIREIX_PLUGIN_API_VERSION) {
    throw new Error(
      `Kireix plugin "${plugin.id}" targets API ${plugin.apiVersion}; supported API is ${KIREIX_PLUGIN_API_VERSION}.`,
    )
  }
  if (!PLUGIN_ID_PATTERN.test(plugin.id)) throw new Error(`Invalid Kireix plugin id "${plugin.id}".`)
  if (plugin.version !== undefined && !VERSION_PATTERN.test(plugin.version)) {
    throw new Error(`Kireix plugin "${plugin.id}" has invalid semantic version "${plugin.version}".`)
  }
  if (!Array.isArray(plugin.themes) || plugin.themes.length === 0) {
    throw new Error(`Kireix plugin "${plugin.id}" must contain at least one theme.`)
  }

  const seen = new Set<string>()
  const definitions = plugin.themes.map((definition) => {
    const normalized = normalizeDefinition(definition)
    if (seen.has(normalized.id)) {
      throw new Error(`Kireix plugin "${plugin.id}" contains duplicate theme "${normalized.id}".`)
    }
    seen.add(normalized.id)
    return normalized
  })

  return Object.freeze({
    apiVersion: KIREIX_PLUGIN_API_VERSION,
    id: plugin.id,
    version: plugin.version || DEFAULT_PLUGIN_VERSION,
    themes: Object.freeze(definitions),
  })
}

function mergeVariant(
  definition: KireixThemeDefinition,
  appearance: KireixAppearance,
  base?: KireixThemeVariant,
): KireixThemeVariant {
  const input = definition[appearance]
  const tokens = {
    ...(base?.tokens || {}),
    ...(input?.tokens || {}),
  } as KireixThemeTokens

  validateTokens(tokens, `Theme "${definition.id}" ${appearance} tokens`)

  const navigationGradient = input?.navigationGradient || base?.navigationGradient
  if (!navigationGradient) {
    throw new Error(`Theme "${definition.id}" requires a ${appearance} navigation gradient.`)
  }
  validateGradient(navigationGradient, `Theme "${definition.id}" ${appearance} navigationGradient`)

  const syntaxTheme = input?.syntaxTheme ?? base?.syntaxTheme
  if (syntaxTheme !== undefined) assertText(syntaxTheme, `Theme "${definition.id}" ${appearance} syntaxTheme`)

  return Object.freeze({
    tokens: Object.freeze({ ...tokens }),
    navigationGradient: Object.freeze([...navigationGradient]) as KireixThemeVariant['navigationGradient'],
    ...(syntaxTheme ? { syntaxTheme: syntaxTheme.trim() } : {}),
    ...(input?.extensions || base?.extensions
      ? { extensions: Object.freeze({ ...(base?.extensions || {}), ...(input?.extensions || {}) }) }
      : {}),
  })
}

function resolveAllDefinitions(definitions: Map<string, StoredDefinition>): Map<string, KireixTheme> {
  const resolved = new Map<string, KireixTheme>()
  const resolving = new Set<string>()
  const stack: string[] = []

  const resolve = (id: string): KireixTheme => {
    const cached = resolved.get(id)
    if (cached) return cached

    const stored = definitions.get(id)
    if (!stored) throw new Error(`Unknown Kireix theme "${id}".`)

    if (resolving.has(id)) {
      const cycleStart = stack.indexOf(id)
      const cycle = [...stack.slice(Math.max(0, cycleStart)), id].join(' -> ')
      throw new Error(`Kireix theme inheritance cycle detected: ${cycle}.`)
    }

    resolving.add(id)
    stack.push(id)

    const definition = stored.definition
    const base = definition.extends
      ? definitions.has(definition.extends)
        ? resolve(definition.extends)
        : undefined
      : undefined

    if (definition.extends && !base) {
      throw new Error(`Theme "${definition.id}" extends unknown theme "${definition.extends}".`)
    }

    const theme = Object.freeze({
      id: definition.id,
      label: definition.label.trim(),
      description: definition.description?.trim() || base?.description || '',
      tags: Object.freeze([...(definition.tags || base?.tags || [])]),
      light: mergeVariant(definition, 'light', base?.light),
      dark: mergeVariant(definition, 'dark', base?.dark),
    })

    stack.pop()
    resolving.delete(id)
    resolved.set(id, theme)
    return theme
  }

  for (const id of definitions.keys()) resolve(id)
  return resolved
}

function unwrapPlugin(module: KireixPluginModule): KireixPlugin {
  return 'default' in module ? module.default : module
}

export function isKireixThemeId(value: unknown): value is string {
  return typeof value === 'string' && THEME_ID_PATTERN.test(value)
}

export function defineTheme<T extends KireixThemeDefinition>(theme: T): T {
  return theme
}

export function defineThemePlugin<T extends KireixPlugin>(plugin: T): T {
  return plugin
}

export class KireixRegistry {
  readonly fallbackTheme: string

  #definitions = new Map<string, StoredDefinition>()
  #themes = new Map<string, KireixTheme>()
  #plugins = new Map<string, KireixPluginInfo>()
  #loaders = new Map<string, LoaderRecord>()
  #listeners = new Set<() => void>()
  #onListenerError?: KireixRegistryOptions['onListenerError']

  constructor(options: KireixRegistryOptions = {}) {
    const fallbackTheme = options.fallbackTheme || DEFAULT_KIREIX_THEME_ID
    if (!isKireixThemeId(fallbackTheme)) throw new Error(`Invalid fallback theme id "${fallbackTheme}".`)
    this.fallbackTheme = fallbackTheme
    this.#onListenerError = options.onListenerError
  }

  register(pluginInput: KireixPlugin, options: KireixRegisterOptions = {}): void {
    const plugin = normalizePlugin(pluginInput)
    const existingPlugin = this.#plugins.get(plugin.id)

    if (existingPlugin && !options.replace) {
      throw new Error(`Kireix plugin "${plugin.id}" is already registered.`)
    }

    const nextDefinitions = new Map(this.#definitions)
    const nextPlugins = new Map(this.#plugins)

    if (existingPlugin) {
      for (const themeId of existingPlugin.themeIds) nextDefinitions.delete(themeId)
      nextPlugins.delete(plugin.id)
    }

    for (const definition of plugin.themes) {
      const existing = nextDefinitions.get(definition.id)
      if (existing && existing.source.pluginId !== plugin.id) {
        throw new Error(
          `Kireix theme "${definition.id}" is owned by plugin "${existing.source.pluginId}" and cannot be replaced by "${plugin.id}".`,
        )
      }

      nextDefinitions.set(definition.id, {
        definition,
        source: Object.freeze({
          pluginId: plugin.id,
          pluginVersion: plugin.version || DEFAULT_PLUGIN_VERSION,
        }),
      })
    }

    const nextThemes = resolveAllDefinitions(nextDefinitions)
    nextPlugins.set(plugin.id, Object.freeze({
      id: plugin.id,
      version: plugin.version || DEFAULT_PLUGIN_VERSION,
      themeIds: Object.freeze(plugin.themes.map((theme) => theme.id)),
    }))

    this.#definitions = nextDefinitions
    this.#themes = nextThemes
    this.#plugins = nextPlugins
    this.#emit('register')
  }

  unregister(pluginId: string): boolean {
    const plugin = this.#plugins.get(pluginId)
    if (!plugin) return false

    if (plugin.themeIds.includes(this.fallbackTheme)) {
      throw new Error(`Cannot unregister plugin "${pluginId}" because it owns fallback theme "${this.fallbackTheme}".`)
    }

    const nextDefinitions = new Map(this.#definitions)
    for (const themeId of plugin.themeIds) nextDefinitions.delete(themeId)

    const nextThemes = resolveAllDefinitions(nextDefinitions)
    const nextPlugins = new Map(this.#plugins)
    nextPlugins.delete(pluginId)

    this.#definitions = nextDefinitions
    this.#themes = nextThemes
    this.#plugins = nextPlugins
    this.#emit('unregister')
    return true
  }

  registerLoader(themeIds: readonly string[], load: KireixPluginLoader): void {
    if (!Array.isArray(themeIds) || !themeIds.length) {
      throw new Error('A Kireix loader requires at least one theme id.')
    }
    if (typeof load !== 'function') throw new Error('A Kireix loader must be a function.')

    const unique = new Set(themeIds)
    if (unique.size !== themeIds.length) throw new Error('A Kireix loader contains duplicate theme ids.')

    for (const id of themeIds) {
      if (!isKireixThemeId(id)) throw new Error(`Invalid lazy Kireix theme id "${id}".`)
      if (this.#themes.has(id) || this.#loaders.has(id)) {
        throw new Error(`Kireix theme or loader "${id}" is already registered.`)
      }
    }

    const record: LoaderRecord = {
      themeIds: Object.freeze([...themeIds]),
      load,
      promise: undefined,
    }
    for (const id of themeIds) this.#loaders.set(id, record)
  }

  async ensure(id: string): Promise<KireixTheme | undefined> {
    if (!isKireixThemeId(id)) return undefined

    const existing = this.#themes.get(id)
    if (existing) return existing

    const record = this.#loaders.get(id)
    if (!record) return undefined

    record.promise ||= record.load()
      .then((module) => {
        const plugin = unwrapPlugin(module)
        const provided = new Set(plugin.themes.map((theme) => theme.id))
        const missing = record.themeIds.filter((themeId) => !provided.has(themeId))
        if (missing.length) {
          throw new Error(
            `Lazy Kireix plugin did not declare promised theme${missing.length === 1 ? '' : 's'}: ${missing.join(', ')}.`,
          )
        }

        this.register(plugin)
        for (const themeId of record.themeIds) this.#loaders.delete(themeId)
      })
      .catch((error: unknown) => {
        record.promise = undefined
        throw error
      })

    await record.promise
    return this.#themes.get(id)
  }

  get(id: string): KireixTheme | undefined {
    return this.#themes.get(id)
  }

  getThemeSource(id: string): KireixThemeSource | undefined {
    return this.#definitions.get(id)?.source
  }

  has(id: string): boolean {
    return this.#themes.has(id)
  }

  list(): KireixTheme[] {
    return [...this.#themes.values()]
  }

  listPlugins(): KireixPluginInfo[] {
    return [...this.#plugins.values()]
  }

  resolveDetailed(id?: string): KireixResolution {
    if (id) {
      const requested = this.#themes.get(id)
      if (requested) {
        return Object.freeze({
          requestedId: id,
          resolvedId: requested.id,
          theme: requested,
          fallbackUsed: false,
          reason: 'requested',
        })
      }
    }

    const fallback = this.#themes.get(this.fallbackTheme)
    if (!fallback) throw new Error(`Kireix fallback theme "${this.fallbackTheme}" is not registered.`)

    return Object.freeze({
      ...(id ? { requestedId: id } : {}),
      resolvedId: fallback.id,
      theme: fallback,
      fallbackUsed: Boolean(id),
      reason: id ? 'missing' : 'default',
    })
  }

  resolve(id?: string): KireixTheme {
    return this.resolveDetailed(id).theme
  }

  subscribe(listener: () => void): () => void {
    if (typeof listener !== 'function') throw new Error('A Kireix registry listener must be a function.')
    this.#listeners.add(listener)
    return () => this.#listeners.delete(listener)
  }

  #emit(operation: string): void {
    for (const listener of this.#listeners) {
      try {
        listener()
      } catch (error) {
        this.#onListenerError?.(error, { source: 'registry-listener', operation })
      }
    }
  }
}

export function createThemeRegistry(options?: KireixRegistryOptions): KireixRegistry {
  return new KireixRegistry(options)
}
