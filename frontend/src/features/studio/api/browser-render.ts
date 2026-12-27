import { loadRenderTarget } from '../../../infrastructure/storage/settings'
import type { BrowserRenderPreparedPayload } from '../../../shared/types/api'
import type { StudioKind } from '../protocol/studio-agent-types'
import { BrowserRenderError, BrowserRenderSession, detectBrowserRenderSupport, resolveBrowserRendererConfig } from '../../browser-rendering'
import { createLocalStudioStore } from '../local/local-studio-store'
import { getStudioAuthHeaders, studioRequest } from './client'

interface Identity { sessionId: string; sceneId?: string }
interface Task {
  id: string
  title: string
  concept: string
  createdAt: string
  kind: 'matplotlib' | 'manim'
  payload: BrowserRenderPreparedPayload
}
interface Poll { active: boolean; task?: Task | null }

function encodePng(bytes: ArrayBuffer): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error)
    reader.onload = () => resolve(String(reader.result))
    reader.readAsDataURL(new Blob([bytes], { type: 'image/png' }))
  })
}

async function render(task: Task, identity: Identity, runId: string, rendererUrl: string, signal: AbortSignal) {
  const session = new BrowserRenderSession({ rendererUrl })
  const host = document.createElement('div')
  host.style.cssText = 'position:fixed;left:-5000px;top:0;width:640px;height:360px;pointer-events:none'
  host.inert = true
  document.body.append(host)
  const stop = () => session.dispose()
  signal.addEventListener('abort', stop, { once: true })
  try {
    await session.mount(host)
    const { payload } = task
    const common = { sessionId: task.id, frameRate: payload.frameRate, resolution: payload.resolution }
    if (payload.outputMode === 'image') {
      const images: ArrayBuffer[] = []
      session.onImage(event => {
        if (event.type === 'block') images.push(event.block.bytes)
      })
      await session.startImages({ ...common, blocks: payload.blocks,
        ...(task.kind === 'matplotlib' ? { engine: 'matplotlib' as const } : {}) })
      if (images.reduce((sum, bytes) => sum + bytes.byteLength, 0) > 7_000_000) {
        throw new Error('Images exceed 7 MB. Reduce figure size or the number of figures.')
      }
      return { images: await Promise.all(images.map(encodePng)) }
    }
    await session.start({ ...common, source: payload.source, sceneName: payload.sceneName })
    await session.whenReady()
    const video = new Blob([await session.exportMp4()], { type: 'video/mp4' })
    signal.throwIfAborted()
    const store = createLocalStudioStore()
    try {
      await store.putRenderVideo({
        ...identity, runId, id: task.id, title: task.title, concept: task.concept,
        kind: task.kind, status: 'completed', outputMode: 'video', metadata: { renderTarget: 'browser' },
        createdAt: task.createdAt, updatedAt: new Date().toISOString(),
      }, video)
    } finally { await store.close() }
    return { saved: true }
  } finally {
    signal.removeEventListener('abort', stop)
    stop()
    host.remove()
  }
}

const active = new Map<string, AbortController>()
export function stopBrowserRun(runId: string) { active.get(runId)?.abort() }

async function serve(runId: string, identity: Identity, url: string, headers: Headers) {
  const controller = new AbortController()
  const { signal } = controller
  active.set(runId, controller)
  const path = '/runs/' + encodeURIComponent(runId) + '/browser'
  const cancel = () => {
    controller.abort()
    void studioRequest('/runs/' + encodeURIComponent(runId) + '/cancel', {
      method: 'POST', headers, body: '{}', keepalive: true,
    }).catch(() => {})
  }
  window.addEventListener('pagehide', cancel, { once: true })
  let failures = 0
  let reply: { id: string; body: string } | undefined
  try {
    while (!signal.aborted) {
      try {
        const { active, task } = await studioRequest<Poll>(path, { headers, signal })
        if (!active) break
        if (task) {
          if (reply?.id !== task.id) {
            const result = await render(task, identity, runId, url, signal).catch(error => {
              const detail = error instanceof BrowserRenderError ? error.detail : null
              return { error: [String(error), detail].filter(Boolean).join('\n').slice(-1800) }
            })
            reply = { id: task.id, body: JSON.stringify(result) }
          }
          await studioRequest(path + '/' + encodeURIComponent(task.id), {
            method: 'POST', headers, signal, body: reply.body,
          })
          reply = undefined
        }
        failures = 0
      } catch (error) {
        if (signal.aborted) break
        if (++failures >= 5) {
          console.error('Studio browser render connection lost', error)
          cancel()
          break
        }
      }
      await new Promise(resolve => setTimeout(resolve, 1200 * (1 + failures)))
    }
  } finally {
    window.removeEventListener('pagehide', cancel)
    active.delete(runId)
  }
}

export async function startStudioRun<T extends { run: { id: string } }>(
  path: string, input: unknown, identity: Identity, signal?: AbortSignal, kind?: StudioKind,
): Promise<T> {
  const headers = new Headers(getStudioAuthHeaders('application/json'))
  const browser = loadRenderTarget() === 'browser' ||
    Boolean(document.head.querySelector('meta[name="manimcat-cloud"][content="disabled"]'))
  const config = browser ? resolveBrowserRendererConfig() : null
  if (config && !config.available) throw new Error(config.detail)
  if (config && kind === 'manim') {
    const capability = await detectBrowserRenderSupport()
    if (!capability.supported) throw new Error(capability.detail)
  }
  if (config) headers.set('x-studio-render', crypto.randomUUID())
  const data = await studioRequest<T>(path, { method: 'POST', headers, body: JSON.stringify(input), signal })
  if (config) void serve(data.run.id, identity, config.url, headers)
  return data
}
