import assert from 'node:assert/strict'
import { createStudioRender } from '../../domain/factories'
import { requestBrowserRender, finishBrowserRender, nextBrowserRender } from '../../render/browser-render'
import { StudioRunCancelledError } from '../../runtime/execution/run-cancellation'
import { run } from './factories'

export async function runBrowserRenderTests() {
  const plot = () => createStudioRender({
    ownerId: 'owner', sessionId: 'session', runId: 'run', kind: 'matplotlib',
    title: 'plot', concept: 'plot', outputMode: 'image',
  })
  await run('Browser tasks bind the owner, run, tab and render and accept only one valid result', async () => {
    const record = plot()
    const done = requestBrowserRender('tab', record, 'plt.plot([0, 1])')
    const result = { images: ['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='] }
    for (const scope of [['foreign', 'run', 'tab'], ['owner', 'other', 'tab'], ['owner', 'run', 'other']] as const) {
      assert.equal(nextBrowserRender(scope[0], scope[1], scope[2]), null)
      assert.equal(finishBrowserRender(scope[0], scope[1], scope[2], record.id, result), false)
    }
    const submit = (data: object) => finishBrowserRender('owner', 'run', 'tab', record.id, data)
    assert.equal(nextBrowserRender('owner', 'run', 'tab')?.id, record.id)
    for (const invalid of [{ saved: true }, { images: [] }, { images: ['data:text/html,not-png'] }]) {
      assert.equal(submit(invalid), false)
    }
    assert.equal(submit(result), true)
    assert.equal((await done)[0]?.mimeType, 'image/png')
    assert.equal(submit(result), false)
    assert.equal(nextBrowserRender('owner', 'run', 'tab'), null)
  })
  await run('Aborting an active browser render removes its source and rejects late completion', async () => {
    const abort = new AbortController()
    const record = plot()
    const done = requestBrowserRender('tab', record, 'plt.plot([0, 1])', abort.signal)
    abort.abort()
    await assert.rejects(done, StudioRunCancelledError)
    assert.equal(nextBrowserRender('owner', 'run', 'tab'), null)
    assert.equal(finishBrowserRender('owner', 'run', 'tab', record.id, { error: 'late' }), false)
  })
  await run('Browser renderer diagnostics reach the agent tool', async () => {
    const record = plot()
    const done = requestBrowserRender('tab', record, 'broken()')
    assert.equal(finishBrowserRender('owner', 'run', 'tab', record.id, { error: 'NameError' }), true)
    await assert.rejects(done, /NameError/)
  })
}
