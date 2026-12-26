import assert from 'node:assert/strict'
import test from 'node:test'
import { checkBrowserRepair, rebuildBrowserSource, combineUsage } from '../../rendering/browser/browser-repair'
import type { CompletedJobResult, BrowserRenderVideoPreparedPayload } from '../../types'

const payload: BrowserRenderVideoPreparedPayload = {
  outputMode: 'video', source: 'class Demo(Scene):\n    pass', sceneName: 'Demo',
  resolution: { width: 854, height: 480 }, quality: 'low', frameRate: 24,
  repair: { limit: 2, attempt: 0 }
}
const data: CompletedJobResult['data'] = {
  outputMode: 'video', renderTarget: 'browser', code: payload.source,
  generationType: 'ai', usedAI: true, quality: 'low',
  browserRender: payload, browserRepairContext: { concept: 'circle' }
}

test('browser repair admits only the next AI scene error within the budget', () => {
  assert.equal(checkBrowserRepair(data, 1, 'TypeError').code, payload.source)
  assert.throws(() => checkBrowserRepair(data, 2, 'TypeError'))
  assert.throws(() => checkBrowserRepair({ ...data, usedAI: false }, 1, 'TypeError'))
  assert.throws(() => checkBrowserRepair({ ...data, renderTarget: 'cloud' }, 1, 'TypeError'))
  for (const error of ['MemoryError', 'ETIMEDOUT', 'job cancelled', 'ENOSPC']) {
    assert.throws(() => checkBrowserRepair(data, 1, error))
  }
  const browserRender = { ...payload, repair: { limit: 2, attempt: 2 } }
  assert.throws(() => checkBrowserRepair({ ...data, browserRender }, 3, 'TypeError'))
})

test('repair replaces only video source and revision and preserves narration', () => {
  const narration = { audioUrl: '/audio' } as BrowserRenderVideoPreparedPayload['narration']
  const code = 'class Demo(Scene):\n    def construct(self):\n        self.wait(1)'
  const next = rebuildBrowserSource('demo', { ...payload, narration }, code, 1)
  assert.deepEqual(next.browserRender, { ...payload, narration, source: next.code, repair: { limit: 2, attempt: 1 } })
  assert.throws(() => rebuildBrowserSource('demo', payload, payload.source, 1))
  assert.throws(() => rebuildBrowserSource('demo', payload, 'ImageMobject("missing.png")', 1))
})

test('image repair retains the ordered block identities', () => {
  const original = { ...payload, outputMode: 'image' as const, blocks: [{ index: 5, source: 'bad()' }] }
  const block = '### YON_IMAGE_5_START ###\nCircle()\n### YON_IMAGE_5_END ###'
  const next = rebuildBrowserSource('demo', original, block, 1)
  assert.equal(next.browserRender.outputMode, 'image')
  assert.throws(() => rebuildBrowserSource('demo', original, block.replaceAll('_5_', '_6_'), 1))
})

test('repair totals include previous model calls without mutating them', () => {
  const usage = { calls: [], totals: { promptTokens: 1, completionTokens: 2, totalTokens: 3, measuredCalls: 1, unmeasuredCalls: 0 } }
  assert.equal(combineUsage(usage, usage)?.totals.totalTokens, 6)
  assert.equal(usage.totals.totalTokens, 3)
})
