import { readdir } from 'node:fs/promises'
import { build } from 'tsup'

const entries = {
  index: 'src/index.ts',
  core: 'src/core.ts',
  catalog: 'src/catalog.ts',
  presets: 'src/presets.ts',
  ssr: 'src/ssr.ts',
  persistence: 'src/persistence.ts',
}

const sharedOptions = {
  format: ['esm', 'cjs'],
  target: 'es2018',
  platform: 'neutral',
  dts: true,
  minify: true,
  splitting: false,
  treeshake: true,
  outDir: 'dist',
  silent: true,
}

let firstBuild = true

// Build each public entry independently. This keeps every declaration file
// self-contained and prevents Rollup from creating hashed shared type chunks.
for (const [name, source] of Object.entries(entries)) {
  await build({
    ...sharedOptions,
    entry: { [name]: source },
    clean: firstBuild,
  })
  firstBuild = false
}

const expectedFiles = new Set(
  Object.keys(entries).flatMap((name) => [
    `${name}.js`,
    `${name}.cjs`,
    `${name}.d.ts`,
    `${name}.d.cts`,
  ]),
)

const emittedFiles = (await readdir(new URL('../dist', import.meta.url))).sort()
const unexpectedFiles = emittedFiles.filter((file) => !expectedFiles.has(file))
const missingFiles = [...expectedFiles].filter((file) => !emittedFiles.includes(file))

if (unexpectedFiles.length > 0 || missingFiles.length > 0) {
  throw new Error([
    unexpectedFiles.length > 0
      ? `Unexpected dist files: ${unexpectedFiles.join(', ')}`
      : '',
    missingFiles.length > 0
      ? `Missing dist files: ${missingFiles.join(', ')}`
      : '',
  ].filter(Boolean).join('\n'))
}

console.log(`Built ${emittedFiles.length} clean distribution files with no shared chunks.`)
