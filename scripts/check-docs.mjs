import { readdir, readFile, stat } from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const docsRoot = path.join(root, 'docs')
const required = [
  'docs/index.md',
  'docs/getting-started.md',
  'docs/production.md',
  'docs/security.md',
  'docs/api-reference.md',
]
const unfinishedPatterns = [
  /\bTODO\b/i,
  /\bTBD\b/i,
  /coming soon/i,
  /lorem ipsum/i,
  /placeholder documentation/i,
]

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(directory, entry.name)
    if (entry.isDirectory()) files.push(...await walk(full))
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(full)
  }
  return files
}

async function exists(file) {
  try {
    return (await stat(file)).isFile()
  } catch {
    return false
  }
}

const errors = []
for (const relative of required) {
  if (!await exists(path.join(root, relative))) errors.push(`Missing required documentation: ${relative}`)
}

const files = [path.join(root, 'README.md'), path.join(root, 'PLUGIN_AUTHORING.md'), ...await walk(docsRoot)]
const linkPattern = /\[[^\]]+\]\(([^)]+)\)/g

for (const file of files) {
  const source = await readFile(file, 'utf8')
  const relativeFile = path.relative(root, file).replaceAll(path.sep, '/')

  for (const pattern of unfinishedPatterns) {
    if (pattern.test(source)) errors.push(`${relativeFile}: contains unfinished text matching ${pattern}`)
  }

  for (const match of source.matchAll(linkPattern)) {
    const target = match[1].trim().replace(/^<|>$/g, '')
    if (!target || target.startsWith('#') || /^[a-z][a-z0-9+.-]*:/i.test(target)) continue

    const pathname = decodeURIComponent(target.split('#', 1)[0].split('?', 1)[0])
    if (!pathname) continue
    const resolved = path.resolve(path.dirname(file), pathname)
    if (!await exists(resolved)) errors.push(`${relativeFile}: broken local link ${target}`)
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}

console.log(`Documentation check passed (${files.length} Markdown files).`)
