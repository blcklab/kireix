import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const packageData = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const tag = process.env.GITHUB_REF_TYPE === 'tag' ? process.env.GITHUB_REF_NAME : ''

if (tag) {
  assert.equal(tag, `v${packageData.version}`, `Git tag ${tag} does not match package version ${packageData.version}.`)
}

console.log(`Package version verified: ${packageData.version}`)
