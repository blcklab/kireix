import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const packageData = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
const temporary = await mkdtemp(join(tmpdir(), 'kireix-consumer-'))

try {
  const packed = JSON.parse(execFileSync('npm', [
    'pack',
    '--json',
    '--pack-destination',
    temporary,
  ], { cwd: root, encoding: 'utf8' }))
  const tarball = join(temporary, packed[0].filename)

  await writeFile(join(temporary, 'package.json'), JSON.stringify({
    name: 'kireix-packed-consumer',
    private: true,
    type: 'module',
    dependencies: {
      '@blcklab/kireix': `file:${tarball}`,
    },
  }, null, 2))

  execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund'], {
    cwd: temporary,
    stdio: 'pipe',
  })

  await writeFile(join(temporary, 'esm.mjs'), `
    import { createThemeRegistry, createThemeStyle } from '@blcklab/kireix'
    import { KIREIX_PREMIUM_THEME_IDS } from '@blcklab/kireix/catalog'
    import { premiumThemePlugin } from '@blcklab/kireix/presets'
    import { createThemeBootstrapScript } from '@blcklab/kireix/ssr'
    import { createLocalStoragePreferenceAdapter } from '@blcklab/kireix/persistence'
    const registry = createThemeRegistry()
    registry.register(premiumThemePlugin)
    if (registry.list().length !== KIREIX_PREMIUM_THEME_IDS.length) throw new Error('ESM registry mismatch')
    if (!createThemeStyle(registry.resolve(), 'light').includes('--kireix-accent')) throw new Error('SSR export failed')
    if (typeof createThemeBootstrapScript !== 'function') throw new Error('SSR subpath failed')
    if (typeof createLocalStoragePreferenceAdapter !== 'function') throw new Error('Persistence subpath failed')
  `)
  execFileSync(process.execPath, ['esm.mjs'], { cwd: temporary, stdio: 'pipe' })

  await writeFile(join(temporary, 'cjs.cjs'), `
    const core = require('@blcklab/kireix/core')
    const presets = require('@blcklab/kireix/presets')
    const registry = core.createThemeRegistry()
    registry.register(presets.premiumThemePlugin)
    if (!registry.resolve('kireix')) throw new Error('CommonJS resolution failed')
  `)
  execFileSync(process.execPath, ['cjs.cjs'], { cwd: temporary, stdio: 'pipe' })

  await writeFile(join(temporary, 'consumer.ts'), `
    import {
      createKireix,
      createThemeRegistry,
      type KireixController,
      type KireixTheme,
    } from '@blcklab/kireix'
    import { premiumThemePlugin } from '@blcklab/kireix/presets'
    const registry = createThemeRegistry()
    registry.register(premiumThemePlugin)
    const theme: KireixTheme = registry.resolve('kireix')
    const controller: KireixController = createKireix({ registry, theme: theme.id })
    controller.destroy()
  `)
  await writeFile(join(temporary, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ES2022',
      module: 'ESNext',
      moduleResolution: 'Bundler',
      strict: true,
      noEmit: true,
      skipLibCheck: false,
    },
    include: ['consumer.ts'],
  }, null, 2))

  const tsc = join(root, 'node_modules', 'typescript', 'bin', 'tsc')
  execFileSync(process.execPath, [tsc, '-p', join(temporary, 'tsconfig.json')], {
    cwd: temporary,
    stdio: 'pipe',
  })

  const installedPackage = JSON.parse(await readFile(
    join(temporary, 'node_modules', '@blcklab', 'kireix', 'package.json'),
    'utf8',
  ))
  assert.equal(installedPackage.version, packageData.version)
  assert.deepEqual(installedPackage.dependencies || {}, {})
  assert.equal(installedPackage.sideEffects, false)

  const imported = await import(pathToFileURL(join(temporary, 'node_modules', '@blcklab', 'kireix', 'dist', 'index.js')).href)
  assert.equal(typeof imported.createThemeRegistry, 'function')

  const bundleEntry = join(temporary, 'bundle-entry.mjs')
  await writeFile(bundleEntry, `
    import { createKireix, createThemeRegistry } from '@blcklab/kireix'
    import { KIREIX_PREMIUM_THEME_IDS } from '@blcklab/kireix/catalog'
    import { premiumThemePlugin } from '@blcklab/kireix/presets'
    import { createThemeBootstrapScript } from '@blcklab/kireix/ssr'
    import { createLocalStoragePreferenceAdapter } from '@blcklab/kireix/persistence'
    globalThis.__kireixBundle = {
      createKireix,
      createThemeRegistry,
      KIREIX_PREMIUM_THEME_IDS,
      premiumThemePlugin,
      createThemeBootstrapScript,
      createLocalStoragePreferenceAdapter,
    }
  `)

  const bundled = await build({
    entryPoints: [bundleEntry],
    absWorkingDir: temporary,
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2018',
    treeShaking: true,
    write: false,
    logLevel: 'silent',
  })
  assert.ok(bundled.outputFiles[0]?.contents.byteLength, 'Browser bundle output was empty.')

  console.log(`Packed ESM, CommonJS, TypeScript, and browser bundle verification passed: ${packed[0].filename}`)
} finally {
  await rm(temporary, { recursive: true, force: true })
}
