import assert from 'node:assert/strict'
import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'

async function bundle(contents) {
  const result = await build({
    stdin: {
      contents,
      resolveDir: process.cwd(),
      sourcefile: 'size-entry.mjs',
      loader: 'js',
    },
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2018',
    minify: true,
    write: false,
    treeShaking: true,
    logLevel: 'silent',
  })
  return result.outputFiles[0].contents
}

const core = await bundle(`
  import { createThemeRegistry } from './dist/core.js'
  globalThis.__kireix = createThemeRegistry
`)
const presets = await bundle(`
  import { premiumThemePlugin } from './dist/presets.js'
  globalThis.__kireixPresets = premiumThemePlugin
`)

const coreGzip = gzipSync(core).byteLength
const presetsGzip = gzipSync(presets).byteLength

assert.ok(coreGzip <= 4_000, `Core bundle exceeded 4 kB gzip: ${coreGzip} bytes`)
assert.ok(presetsGzip <= 8_000, `Preset bundle exceeded 8 kB gzip: ${presetsGzip} bytes`)

console.log(`Core bundle: ${(coreGzip / 1024).toFixed(2)} kB gzip`)
console.log(`Preset bundle: ${(presetsGzip / 1024).toFixed(2)} kB gzip`)
