import { browserChannel, requestBrowserRender } from './browser-render'
import { STUDIO_RENDER_ACTIVE_STATUSES } from './render-status-transitions'
import type { StudioRender, StudioToolResult } from '../domain/types'
import type { StudioRenderExecutionResult } from './studio-render-driver'
import type { StudioRenderStore } from '../domain/store-types'
import type { StudioRuntimeBackedToolContext } from '../runtime/tools/tool-runtime-context'
import { StudioRunCancelledError, isStudioRunCancelledError, throwIfStudioRunCancelled } from '../runtime/execution/run-cancellation'
import { publishStudioRenderUpdated } from './render-events'
import { reserveRenderOutputWorkspace } from './render-output-workspace'

/** Status a render record takes when its execution throws. A cancelled Run always wins. */
export function studioRenderFailureStatus(error: unknown): 'cancelled' | 'failed' {
  return isStudioRunCancelledError(error) ? 'cancelled' : 'failed'
}

export function studioRenderFailureMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export interface StudioRenderLifecycleInput {
  context: StudioRuntimeBackedToolContext
  /** Builds the kind-specific record: Manim queues a job, Plot runs a script inline. */
  createRender: () => StudioRender
  /** Runs once the record exists, and builds the Tool result. */
  execute: (render: StudioRender, renderStore: StudioRenderStore,
    complete: (result: StudioRenderExecutionResult) => Promise<void>) => Promise<StudioToolResult>
  code: string
}

export async function executeStudioRenderLifecycle(
  input: StudioRenderLifecycleInput
): Promise<StudioToolResult> {
  const { context } = input
  const renderStore = context.renderStore
  if (!renderStore) {
    throw new Error('Render store is unavailable')
  }

  const render = input.createRender()
  const channel = browserChannel.getStore()
  if (channel) {
    delete render.jobId
    render.status = 'running'
  }
  render.metadata = {
    ...(channel ? { renderTarget: 'browser' } : {}),
    ...render.metadata,
    ...reserveRenderOutputWorkspace(context.session.directory, render.sceneId),
  }
  const created = await renderStore.create(render)
  publishStudioRenderUpdated(context.eventBus, created)

  const transition = async (patch: Partial<StudioRender> & { status: StudioRender['status'] }) => {
    const result = await renderStore.transitionStatus({
      ownerId: render.ownerId, renderId: render.id, from: STUDIO_RENDER_ACTIVE_STATUSES,
      expectedJobId: render.jobId, patch,
    })
    if (result.applied && result.render) publishStudioRenderUpdated(context.eventBus, result.render)
    return result.applied
  }

  const complete = async (result: StudioRenderExecutionResult) => {
    throwIfStudioRunCancelled(context.abortSignal)
    const metadata = { ...render.metadata, ...result.metadata }
    if (!await transition({ status: 'completed', attachments: result.attachments, metadata })) {
      throw new StudioRunCancelledError()
    }
  }

  try {
    throwIfStudioRunCancelled(context.abortSignal)
    if (!channel) return await input.execute(render, renderStore, complete)
    context.setToolMetadata?.({ title: render.title, metadata: { renderId: render.id, phase: 'render' } })
    const attachments = await requestBrowserRender(channel, render, input.code, context.abortSignal)
    const metadata = attachments.length ? { imageCount: attachments.length } : {}
    await complete({ status: 'completed', attachments, metadata })
    return {
      title: render.title, attachments,
      output: 'Browser render completed. Media saved in the browser. Render ID ' + render.id,
      metadata: { renderId: render.id, phase: 'render', ...metadata },
    }
  } catch (error) {
    await transition({ status: studioRenderFailureStatus(error), error: studioRenderFailureMessage(error) })
    throw error
  }
}
