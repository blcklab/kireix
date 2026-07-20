import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createKireix,
  createThemeRegistry,
  premiumThemePlugin,
} from '../dist/index.js'

function deferred() {
  let resolve
  let reject
  const promise = new Promise((yes, no) => {
    resolve = yes
    reject = no
  })
  return { promise, resolve, reject }
}

function createTarget() {
  const values = new Map()
  const classes = new Map()
  return {
    values,
    classes,
    target: {
      style: {
        setProperty: (name, value) => values.set(name, value),
        removeProperty: (name) => values.delete(name),
      },
      dataset: {},
      classList: { toggle: (name, force) => classes.set(name, force) },
    },
  }
}

function createMedia(initial = false) {
  let matches = initial
  const listeners = new Set()
  return {
    get matches() { return matches },
    addEventListener(type, listener) { if (type === 'change') listeners.add(listener) },
    removeEventListener(type, listener) { if (type === 'change') listeners.delete(listener) },
    change(value) {
      matches = value
      for (const listener of listeners) listener({ matches })
    },
    listenerCount() { return listeners.size },
  }
}

test('latest theme request wins when lazy loads resolve out of order', async () => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)
  const slow = deferred()
  const fast = deferred()

  registry.registerLoader(['slow-theme'], () => slow.promise)
  registry.registerLoader(['fast-theme'], () => fast.promise)

  const controller = createKireix({ registry, mode: 'light' })
  controller.apply()

  const slowRequest = controller.setTheme('slow-theme')
  const fastRequest = controller.setTheme('fast-theme')

  fast.resolve({
    apiVersion: 1,
    id: 'fast-plugin',
    version: '1.0.0',
    themes: [{ id: 'fast-theme', label: 'Fast', extends: 'kireix' }],
  })
  await fastRequest

  slow.resolve({
    apiVersion: 1,
    id: 'slow-plugin',
    version: '1.0.0',
    themes: [{ id: 'slow-theme', label: 'Slow', extends: 'kireix' }],
  })
  await slowRequest

  assert.equal(controller.getSnapshot().theme.id, 'fast-theme')
  controller.destroy()
})

test('system mode reacts live and destroy removes listeners', () => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)
  const media = createMedia(false)
  const { target, values } = createTarget()
  const snapshots = []

  const controller = createKireix({
    registry,
    target,
    mode: 'system',
    matchMedia: () => media,
  })
  controller.subscribe((snapshot) => snapshots.push(snapshot.appearance))

  assert.equal(controller.apply().appearance, 'light')
  assert.equal(media.listenerCount(), 1)
  assert.equal(values.get('color-scheme'), 'light')

  media.change(true)
  assert.equal(controller.getSnapshot().appearance, 'dark')
  assert.equal(values.get('color-scheme'), 'dark')
  assert.deepEqual(snapshots, ['light', 'dark'])

  controller.destroy()
  assert.equal(media.listenerCount(), 0)
  media.change(false)
  assert.equal(controller.getSnapshot().appearance, 'dark')
})

test('controller listener failures are isolated', () => {
  const errors = []
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)
  const controller = createKireix({
    registry,
    mode: 'light',
    onListenerError(error, context) {
      errors.push([error.message, context.source])
    },
  })

  controller.subscribe(() => { throw new Error('subscriber failed') })
  const snapshot = controller.apply()

  assert.equal(snapshot.theme.id, 'kireix')
  assert.deepEqual(errors, [['subscriber failed', 'controller-listener']])
  controller.destroy()
})

test('controller reapplies active themes after safe plugin replacement', () => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)
  const { target, values } = createTarget()
  const controller = createKireix({ registry, target, mode: 'light' })
  controller.apply()

  registry.register({
    ...premiumThemePlugin,
    version: '1.1.0',
    themes: premiumThemePlugin.themes.map((theme) => theme.id === 'kireix'
      ? {
          ...theme,
          light: {
            ...theme.light,
            tokens: { ...theme.light?.tokens, accent: '#123456' },
          },
        }
      : theme),
  }, { replace: true })

  assert.equal(values.get('--kireix-accent'), '#123456')
  controller.destroy()
})

test('clearOnDestroy removes applied theme state', () => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)
  const { target, values, classes } = createTarget()
  const controller = createKireix({ registry, target, mode: 'dark', clearOnDestroy: true })
  controller.apply()
  assert.equal(classes.get('dark'), true)

  controller.destroy()
  assert.equal(values.has('--kireix-accent'), false)
  assert.equal(values.has('color-scheme'), false)
  assert.equal(classes.get('dark'), false)
})
