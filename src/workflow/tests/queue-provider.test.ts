import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { openProvider, sealProvider } from '../../rendering/queue/provider-config'

test('queue credentials survive retries and are bound to their job and deployment', () => {
  const config = { apiUrl: 'https://example.org', apiKey: 'test-credential', model: 'test' }
  const secret = randomBytes(32)
  const sealed = sealProvider('a', config, secret)
  assert.ok(!sealed.includes(config.apiKey))
  assert.notEqual(sealed, sealProvider('a', config, secret))
  assert.deepEqual(openProvider('a', sealed, secret), config)
  assert.throws(() => openProvider('b', sealed, secret))
  assert.throws(() => openProvider('a', sealed, randomBytes(32)))
  assert.throws(() => openProvider('a', sealed.slice(4), secret))
})
