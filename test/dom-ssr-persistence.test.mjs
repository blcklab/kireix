import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {
  applyTheme,
  clearTheme,
  createLocalStoragePreferenceAdapter,
  createThemeBootstrapScript,
  createThemeRegistry,
  createThemeStyle,
  premiumThemePlugin,
  serializeThemeVariables,
} from '../dist/index.js'

function targetFixture() {
  const values = new Map()
  const classes = new Map()
  const target = {
    style: {
      cssText: '',
      setProperty: (name, value) => values.set(name, value),
      removeProperty: (name) => values.delete(name),
    },
    dataset: {},
    classList: { toggle: (name, force) => classes.set(name, force) },
  }
  return { target, values, classes }
}

test('applies and clears semantic variables without a framework', () => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)
  const theme = registry.resolve('kireix-aurora')
  const { target, values, classes } = targetFixture()

  applyTheme(target, theme, 'dark')

  assert.equal(values.get('--kireix-canvas'), theme.dark.tokens.canvas)
  assert.equal(values.get('color-scheme'), 'dark')
  assert.equal(target.dataset.kireixTheme, 'kireix-aurora')
  assert.equal(classes.get('dark'), true)
  assert.match(serializeThemeVariables(theme, 'light'), /--kireix-accent:/)

  clearTheme(target)
  assert.equal(values.has('--kireix-canvas'), false)
  assert.equal(target.dataset.kireixTheme, undefined)
  assert.equal(classes.get('dark'), false)
})

test('creates SSR styles and a no-flash bootstrap script', () => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)
  const theme = registry.resolve('kireix-oceanic')
  const style = createThemeStyle(theme, 'dark', { selector: 'html' })
  assert.match(style, /^html\{/)
  assert.match(style, /--kireix-accent:/)
  assert.match(style, /color-scheme:dark/)

  const { target, values, classes } = targetFixture()
  const storage = new Map([['preferences', JSON.stringify({ mode: 'dark' })]])
  const script = createThemeBootstrapScript({ theme, mode: 'light', storageKey: 'preferences' })

  vm.runInNewContext(script, {
    document: { documentElement: target },
    localStorage: { getItem: (key) => storage.get(key) || null },
    matchMedia: () => ({ matches: false }),
  })

  assert.match(target.style.cssText, /--kireix-accent:/)
  assert.equal(values.get('color-scheme'), 'dark')
  assert.equal(target.dataset.kireixTheme, 'kireix-oceanic')
  assert.equal(classes.get('dark'), true)
})

test('local-storage adapter is SSR-safe and validates stored preferences', () => {
  const map = new Map()
  const storage = {
    getItem: (key) => map.get(key) || null,
    setItem: (key, value) => map.set(key, value),
    removeItem: (key) => map.delete(key),
  }
  const adapter = createLocalStoragePreferenceAdapter({ key: 'theme', storage })

  adapter.write({ theme: 'kireix-sakura', mode: 'dark' })
  assert.deepEqual(adapter.read(), { theme: 'kireix-sakura', mode: 'dark' })

  map.set('theme', JSON.stringify({ theme: 'https://unsafe', mode: 'invalid' }))
  assert.deepEqual(adapter.read(), {})

  adapter.clear()
  assert.equal(map.has('theme'), false)
  assert.deepEqual(createLocalStoragePreferenceAdapter().read(), {})
})
