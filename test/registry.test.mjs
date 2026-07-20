import test from 'node:test'
import assert from 'node:assert/strict'
import {
  KIREIX_PREMIUM_THEME_IDS,
  createThemeRegistry,
  premiumThemePlugin,
} from '../dist/index.js'

function childPlugin(version = '1.0.0') {
  return {
    apiVersion: 1,
    id: '@example/themes',
    version,
    themes: [
      {
        id: 'child-before-parent',
        label: 'Child',
        extends: 'local-parent',
        light: { tokens: { accent: '#2255aa' } },
        dark: { tokens: { accent: '#99bbff' } },
      },
      {
        id: 'local-parent',
        label: 'Parent',
        extends: 'kireix',
      },
    ],
  }
}

test('registers and resolves all premium themes with source metadata', () => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)

  assert.equal(registry.list().length, KIREIX_PREMIUM_THEME_IDS.length)
  assert.deepEqual(registry.listPlugins(), [{
    id: '@blcklab/kireix',
    version: '1.0.0',
    themeIds: [...KIREIX_PREMIUM_THEME_IDS],
  }])

  for (const id of KIREIX_PREMIUM_THEME_IDS) {
    const theme = registry.get(id)
    assert.equal(theme?.id, id)
    assert.ok(theme?.light.tokens.canvas)
    assert.ok(theme?.dark.tokens.canvas)
    assert.equal(theme?.light.navigationGradient.length, 3)
    assert.deepEqual(registry.getThemeSource(id), {
      pluginId: '@blcklab/kireix',
      pluginVersion: '1.0.0',
    })
  }
})

test('resolves inheritance independently of declaration order', () => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)
  registry.register(childPlugin())

  const child = registry.resolve('child-before-parent')
  assert.equal(child.light.tokens.accent, '#2255aa')
  assert.equal(child.light.tokens.canvas, registry.resolve('kireix').light.tokens.canvas)
})

test('rejects inheritance cycles transactionally', () => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)
  const before = registry.list().length

  assert.throws(() => registry.register({
    apiVersion: 1,
    id: '@example/cycle',
    version: '1.0.0',
    themes: [
      { id: 'cycle-a', label: 'A', extends: 'cycle-b' },
      { id: 'cycle-b', label: 'B', extends: 'cycle-a' },
    ],
  }), /inheritance cycle detected/)

  assert.equal(registry.list().length, before)
  assert.equal(registry.get('cycle-a'), undefined)
})

test('plugin replacement recomputes descendants and preserves ownership', () => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)
  registry.register(childPlugin())
  const originalCanvas = registry.resolve('child-before-parent').light.tokens.canvas

  registry.register({
    ...premiumThemePlugin,
    version: '1.1.0',
    themes: premiumThemePlugin.themes.map((theme) => theme.id === 'kireix'
      ? {
          ...theme,
          light: {
            ...theme.light,
            tokens: { ...theme.light?.tokens, canvas: '#ffffff' },
          },
        }
      : theme),
  }, { replace: true })

  assert.notEqual(originalCanvas, '#ffffff')
  assert.equal(registry.resolve('child-before-parent').light.tokens.canvas, '#ffffff')
  assert.deepEqual(registry.getThemeSource('kireix'), {
    pluginId: '@blcklab/kireix',
    pluginVersion: '1.1.0',
  })

  assert.throws(() => registry.register({
    apiVersion: 1,
    id: '@other/plugin',
    version: '1.0.0',
    themes: [{ id: 'kireix', label: 'Hijack', extends: 'local-parent' }],
  }, { replace: true }), /owned by plugin/)
})

test('registration and listener notification remain transactionally separate', () => {
  const errors = []
  const registry = createThemeRegistry({
    onListenerError(error, context) {
      errors.push([error.message, context.source, context.operation])
    },
  })
  registry.subscribe(() => {
    throw new Error('listener failed')
  })

  registry.register(premiumThemePlugin)

  assert.equal(registry.has('kireix'), true)
  assert.deepEqual(errors, [['listener failed', 'registry-listener', 'register']])
})

test('deduplicates concurrent lazy loads and verifies every promised id', async () => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)
  let calls = 0
  registry.registerLoader(['lazy-theme'], async () => {
    calls += 1
    return {
      apiVersion: 1,
      id: 'lazy-plugin',
      version: '1.0.0',
      themes: [{ id: 'lazy-theme', label: 'Lazy', extends: 'kireix' }],
    }
  })

  const [first, second] = await Promise.all([
    registry.ensure('lazy-theme'),
    registry.ensure('lazy-theme'),
  ])

  assert.equal(calls, 1)
  assert.equal(first?.id, 'lazy-theme')
  assert.equal(second?.id, 'lazy-theme')

  const broken = createThemeRegistry()
  broken.register(premiumThemePlugin)
  broken.registerLoader(['promised-a', 'promised-b'], async () => ({
    apiVersion: 1,
    id: 'incomplete-loader',
    version: '1.0.0',
    themes: [{ id: 'promised-a', label: 'A', extends: 'kireix' }],
  }))

  await assert.rejects(broken.ensure('promised-a'), /did not declare promised theme.*promised-b/)
  assert.equal(broken.get('promised-a'), undefined)
})

test('provides detailed fallback diagnostics', () => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)

  assert.deepEqual(registry.resolveDetailed('kireix-aurora'), {
    requestedId: 'kireix-aurora',
    resolvedId: 'kireix-aurora',
    theme: registry.get('kireix-aurora'),
    fallbackUsed: false,
    reason: 'requested',
  })

  const missing = registry.resolveDetailed('missing-theme')
  assert.equal(missing.resolvedId, 'kireix')
  assert.equal(missing.fallbackUsed, true)
  assert.equal(missing.reason, 'missing')
})

test('unregister is transactional and protects the fallback theme', () => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)
  registry.register(childPlugin())

  assert.throws(() => registry.unregister('@blcklab/kireix'), /owns fallback theme/)
  assert.equal(registry.unregister('@example/themes'), true)
  assert.equal(registry.has('local-parent'), false)
  assert.equal(registry.unregister('@example/themes'), false)
})
