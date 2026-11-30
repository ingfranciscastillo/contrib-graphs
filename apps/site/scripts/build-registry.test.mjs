import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { posix } from 'node:path'
import { test } from 'node:test'

process.env.SITE_URL = 'https://example.github.io/repo/'
const { buildRegistry, buildGithubRegistry, GITHUB_INDEX } = await import('./build-registry.mjs')
const { items, index } = await buildRegistry()
const SRC = new URL('../../../packages/contrib-graphs/src/', import.meta.url)
const CORE = 'https://example.github.io/repo/r/contrib-graphs-core.json'

test('núcleo, datos y cada variante, con su índice', () => {
  assert.deepEqual(Object.keys(items).sort(), [
    'classic-graph', 'compact-graph', 'contrib-graphs-core', 'contrib-graphs-data', 'dots-graph',
    'isometric-graph', 'months-graph', 'pulse-graph', 'radial-graph', 'skyline-graph', 'stitch-graph',
    'terminal-graph', 'waveform-graph',
  ])
  assert.equal(index.items.length, 13)
  assert.ok(index.items.every((i) => i.files.every((f) => !('content' in f))), 'el índice no lleva el código')
})

test('todo item salvo el núcleo depende del núcleo por URL absoluta', () => {
  for (const [name, item] of Object.entries(items)) {
    if (name === 'contrib-graphs-core') assert.equal(item.registryDependencies, undefined)
    else assert.deepEqual(item.registryDependencies, [CORE], name)
  }
})

test('el código es el del paquete, y los .tsx ya traen "use client"', async () => {
  for (const item of Object.values(items)) {
    for (const file of item.files) {
      const rel = file.path.replace(/^contrib-graphs\//, '')
      const source = await readFile(new URL(rel, SRC), 'utf8')
      assert.equal(file.content, source, rel)
      if (rel.endsWith('.tsx')) assert.ok(source.startsWith(`'use client'\n`), `${rel} sin "use client"`)
      assert.equal(file.target, `components/contrib-graphs/${rel}`)
    }
  }
})

test('cada import relativo apunta a un archivo que el item o el núcleo instalan', () => {
  const coreFiles = items['contrib-graphs-core'].files.map((f) => f.target)
  for (const [name, item] of Object.entries(items)) {
    const installed = new Set([...coreFiles, ...item.files.map((f) => f.target)])
    for (const file of item.files) {
      for (const [, spec] of file.content.matchAll(/from '(\.{1,2}\/[^']+)'/g)) {
        const base = posix.join(posix.dirname(file.target), spec)
        const found = ['.ts', '.tsx', '/index.ts'].some((ext) => installed.has(base + ext))
        assert.ok(found, `${name}: ${file.target} importa ${spec}, que no se instala`)
      }
    }
  }
})

test('registry.json de la raíz: al día, mismos items y archivos que existen', async () => {
  const committed = JSON.parse(await readFile(GITHUB_INDEX, 'utf8'))
  const github = buildGithubRegistry()
  // El homepage depende de SITE_URL; el resto tiene que coincidir con lo versionado.
  assert.deepEqual({ ...committed, homepage: '' }, { ...github, homepage: '' }, 'ejecuta npm run registry')
  assert.deepEqual(github.items.map((i) => i.name), index.items.map((i) => i.name))
  const ROOT = new URL('../../../', import.meta.url)
  for (const item of github.items) {
    for (const file of item.files) await readFile(new URL(file.path, ROOT))
    if (item.name !== 'contrib-graphs-core') assert.deepEqual(item.registryDependencies, ['ingfranciscastillo/contrib-graphs/contrib-graphs-core'])
  }
})
