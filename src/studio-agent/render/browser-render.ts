import { AsyncLocalStorage } from 'node:async_hooks'
import { MAX_IMAGE_BLOCKS } from '../../rendering/manim/image-code-blocks'
import { prepareBrowserRenderResult } from '../../rendering/browser/browser-render-payload'
import type { StudioRender, StudioFileAttachment } from '../domain/types'
import { StudioRunCancelledError, throwIfStudioRunCancelled } from '../runtime/execution/run-cancellation'

// Per-request capability travels with the detached run, never through agent prompts or snapshots.
// The single-container browser deployment owns both the tool and its short-lived rendezvous.
export const browserChannel = new AsyncLocalStorage<string>()
type Task = ReturnType<typeof prepareTask>
interface Pending {
  owner: string
  channel: string
  runId: string
  task: Task
  finish: (attachments: StudioFileAttachment[] | Error) => void
}
const pending = new Map<string, Pending>()

function prepareTask(render: StudioRender, code: string) {
  if (Buffer.byteLength(code) > 1024 * 1024) throw new Error('Studio source exceeds 1 MiB')
  const payload = render.kind === 'matplotlib'
    ? { outputMode: 'image', blocks: [{ index: 0, source: code }], resolution: { width: 1280, height: 720 }, frameRate: 1 }
    : prepareBrowserRenderResult({
        renderTarget: 'browser', outputMode: render.outputMode, quality: render.quality ?? 'medium',
        jobId: render.id, concept: render.concept,
        sceneName: typeof render.metadata?.sceneName === 'string' ? render.metadata.sceneName : undefined,
        codeResult: { code, usedAI: true, generationType: 'studio' },
      }).browserRender
  if (!payload) throw new Error('Browser render preparation failed')
  return { id: render.id, kind: render.kind, payload, title: render.title, concept: render.concept, createdAt: render.createdAt }
}

export function requestBrowserRender(channel: string, render: StudioRender, code: string, signal?: AbortSignal) {
  throwIfStudioRunCancelled(signal)
  const task = prepareTask(render, code)
  const runId = render.runId
  if (!runId) throw new Error('Missing Studio run')
  return new Promise<StudioFileAttachment[]>((resolve, reject) => {
    const abort = () => finish(new StudioRunCancelledError())
    const timer = setTimeout(() => finish(new StudioRunCancelledError('Browser render timed out')), 300_000)
    function finish(result: StudioFileAttachment[] | Error) {
      pending.delete(render.id)
      clearTimeout(timer)
      signal?.removeEventListener('abort', abort)
      if (result instanceof Error) reject(result)
      else resolve(result)
    }
    pending.set(render.id, { owner: render.ownerId, runId, channel, task, finish })
    signal?.addEventListener('abort', abort, { once: true })
  })
}

export function nextBrowserRender(owner: string, runId: string, channel: string) {
  for (const entry of pending.values()) {
    if (entry.owner === owner && entry.runId === runId && entry.channel === channel) return entry.task
  }
  return null
}

function pngAttachments(images: unknown): StudioFileAttachment[] | null {
  if (!Array.isArray(images) || !images.length || images.length > MAX_IMAGE_BLOCKS) return null
  const attachments: StudioFileAttachment[] = []
  for (const path of images) {
    if (typeof path !== 'string' || !/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]*={0,2}$/.test(path)) return null
    const bytes = Buffer.from(path.slice(22), 'base64')
    if (bytes.length < 45 || !bytes.readUInt32BE(16) || !bytes.readUInt32BE(20) || bytes.toString('ascii', 12, 16) !== 'IHDR' ||
        bytes.readUInt32BE(16) * bytes.readUInt32BE(20) > 16_777_216 ||
        bytes.toString('ascii', bytes.length - 8, bytes.length - 4) !== 'IEND') return null
    attachments.push({ kind: 'file', name: 'image_' + (attachments.length + 1) + '.png', mimeType: 'image/png', path })
  }
  return attachments
}

export function finishBrowserRender(owner: string, runId: string, channel: string, id: string,
  result: { error?: unknown; images?: unknown; saved?: unknown }) {
  const entry = pending.get(id)
  if (!entry || entry.owner !== owner || entry.channel !== channel || entry.runId !== runId) return false
  if (typeof result?.error === 'string' && result.error.trim()) {
    entry.finish(new Error('Browser renderer: ' + result.error.slice(0, 2000)))
    return true
  }
  const attachments = entry.task.payload.outputMode === 'image'
    ? pngAttachments(result?.images) : result?.saved === true ? [] : null
  if (!attachments || (entry.task.kind === 'manim' && 'blocks' in entry.task.payload &&
      attachments.length !== entry.task.payload.blocks.length)) return false
  entry.finish(attachments)
  return true
}
