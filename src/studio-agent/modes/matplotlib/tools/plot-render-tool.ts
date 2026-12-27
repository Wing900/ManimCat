import { createStudioRender } from '../../../domain/factories'
import type { StudioToolDefinition, StudioToolResult } from '../../../domain/types'
import type { StudioRuntimeBackedToolContext } from '../../../runtime/tools/tool-runtime-context'
import type { StudioRenderDriver } from '../../../render/studio-render-driver'
import { plotRenderToolParameters } from '../../../tools/tool-parameters'
import { executeStudioRenderLifecycle } from '../../../render/render-lifecycle'

interface PlotRenderToolInput {
  concept: string
  code: string
}

export function createPlotStudioRenderTool(
  driver: StudioRenderDriver
): StudioToolDefinition<PlotRenderToolInput> {
  return {
    name: 'render',
    parameters: plotRenderToolParameters,
    description: 'Execute the matplotlib source and persist the plot images.',
    allowedAgents: ['builder'],
    allowedStudioKinds: ['matplotlib'],
    execute: async (input, context) =>
      executePlotRenderTool(input, context as StudioRuntimeBackedToolContext, driver)
  }
}

async function executePlotRenderTool(
  input: PlotRenderToolInput,
  context: StudioRuntimeBackedToolContext,
  driver: StudioRenderDriver
): Promise<StudioToolResult> {
  if (!input.concept?.trim() || !input.code?.trim()) {
    throw new Error('Render tool requires non-empty "concept" and "code"')
  }

  const title = `Plot render: ${input.concept.slice(0, 80)}`

  return executeStudioRenderLifecycle({
    context,
    code: input.code,
    createRender: () => {
      const render = createStudioRender({
        ownerId: context.session.ownerId,
        sessionId: context.session.id,
        runId: context.run.id,
        // The Run is the authoritative scope source; a Legacy Run leaves the key absent.
        sceneId: context.run.sceneId,
        kind: 'matplotlib',
        title,
        concept: input.concept,
        outputMode: 'image',
        quality: 'medium',
        status: 'running',
        metadata: {
          studioKind: 'matplotlib',
          outputMode: 'image'
        },
      })
      render.metadata = { ...(render.metadata ?? {}), renderId: render.id }
      return render
    },
    execute: async (render, _store, complete) => {
      context.setToolMetadata?.({
        title,
        metadata: {
          renderId: render.id,
          studioKind: 'matplotlib'
        }
      })

      const result = await driver.execute({
        render,
        workspaceDirectory: context.session.directory,
        code: input.code,
        signal: context.abortSignal,
      })
      await complete(result)
      return {
        title,
        output: `version: ${render.metadata?.label}\noutput_directory: ${render.metadata?.workspaceOutputDirectory}\nplot_render_id: ${render.id}`,
        attachments: result.attachments,
        metadata: {
          renderId: render.id,
          phase: 'render',
          diagnosticCount: 0,
          ...result.metadata,
        },
      }
    },
  })
}
