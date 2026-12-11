import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const json = async (path) => JSON.parse(await readFile(join(root, path), 'utf8'))

void test('Codex and Claude Code install the same plugin package at the same version', async () => {
    const codexCatalog = await json('.agents/plugins/marketplace.json')
    const claudeCatalog = await json('.claude-plugin/marketplace.json')
    assert.equal(claudeCatalog.name, codexCatalog.name)

    const [codexEntry] = codexCatalog.plugins
    const [claudeEntry] = claudeCatalog.plugins
    assert.equal(claudeEntry.name, codexEntry.name)
    assert.equal(resolve(root, claudeEntry.source), resolve(root, codexEntry.source.path))

    const codexManifest = await json(join(codexEntry.source.path, 'plugin.json'))
    const claudeManifest = await json(join(claudeEntry.source, '.claude-plugin', 'plugin.json'))
    assert.equal(claudeManifest.name, codexManifest.name)
    assert.equal(claudeManifest.version, codexManifest.version)
    assert.equal(claudeManifest.description, codexManifest.description)
})
