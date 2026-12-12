import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const repoRoot = resolve(import.meta.dirname, '..')
const readJson = async (relativePath) => JSON.parse(await readFile(join(repoRoot, relativePath), 'utf8'))

void test('Codex and Claude Code install the same plugin package at the same version', async () => {
    const codexCatalog = await readJson('.agents/plugins/marketplace.json')
    const claudeCatalog = await readJson('.claude-plugin/marketplace.json')
    assert.equal(claudeCatalog.name, codexCatalog.name)
    assert.equal(codexCatalog.plugins.length, 1)
    assert.equal(claudeCatalog.plugins.length, 1)

    const [codexEntry] = codexCatalog.plugins
    const [claudeEntry] = claudeCatalog.plugins
    assert.equal(claudeEntry.name, codexEntry.name)
    assert.equal(resolve(repoRoot, claudeEntry.source), resolve(repoRoot, codexEntry.source.path))

    const codexManifest = await readJson(join(codexEntry.source.path, 'plugin.json'))
    const claudeManifest = await readJson(join(claudeEntry.source, '.claude-plugin', 'plugin.json'))
    assert.equal(codexManifest.name, codexEntry.name)
    assert.equal(claudeManifest.name, codexManifest.name)
    assert.match(codexManifest.version, /^\d+\.\d+\.\d+$/)
    assert.equal(claudeManifest.version, codexManifest.version)
    assert.ok(codexManifest.description)
    assert.equal(claudeManifest.description, codexManifest.description)
})
