import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import {
  createKireix,
  createThemeRegistry,
  premiumThemePlugin,
} from '../dist/index.js'

const require = createRequire(import.meta.url)

test('supports CommonJS and every explicit package entry point', async () => {
  const core = require('../dist/core.cjs')
  const catalog = require('../dist/catalog.cjs')
  const presets = require('../dist/presets.cjs')
  const ssr = require('../dist/ssr.cjs')
  const persistence = require('../dist/persistence.cjs')

  assert.equal(typeof core.createThemeRegistry, 'function')
  assert.equal(catalog.KIREIX_PREMIUM_THEME_IDS.length, 12)
  assert.equal(presets.premiumThemePlugin.id, '@blcklab/kireix')
  assert.equal(typeof ssr.createThemeBootstrapScript, 'function')
  assert.equal(typeof persistence.createLocalStoragePreferenceAdapter, 'function')

  const imported = await import('../dist/index.js')
  assert.equal(typeof imported.createKireix, 'function')
})

test('controller remains framework agnostic', async () => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)

  const values = new Map()
  const target = {
    style: {
      setProperty: (name, value) => values.set(name, value),
      removeProperty: (name) => values.delete(name),
    },
    dataset: {},
    classList: { toggle: () => true },
  }

  const controller = createKireix({
    registry,
    target,
    theme: 'kireix-pearl',
    mode: 'light',
  })

  assert.equal(controller.apply().theme.id, 'kireix-pearl')
  assert.equal(controller.setMode('dark').appearance, 'dark')
  assert.equal((await controller.setTheme('kireix-verdant')).theme.id, 'kireix-verdant')
  assert.equal(target.dataset.kireixTheme, 'kireix-verdant')
  assert.ok(values.get('--kireix-accent'))
  controller.destroy()
})
