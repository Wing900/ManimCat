import type { BrowserRenderPreparedPayload, CompletedJobResult, JobTokenUsageSummary } from '../../types'
import { ConflictError, ValidationError } from '../../shared/errors/errors'
import { classifyRenderFailure } from '../../workflow/code-retry/render-failure-policy'
import { MAX_RETRIES } from '../../workflow/code-retry/retry-limit'
import { prepareBrowserRenderResult } from './browser-render-payload'

export function checkBrowserRepair(data: CompletedJobResult['data'], attempt: number, diagnostic: string) {
  const payload = data.browserRender
  const context = data.browserRepairContext
  const repair = payload?.repair
  if (data.renderTarget !== 'browser' || !data.usedAI || !payload || !repair || !context || !data.code) {
    throw new ValidationError('Only AI-generated browser scenes support automatic repair')
  }
  if (attempt !== repair.attempt + 1 || attempt > Math.min(repair.limit, MAX_RETRIES)) {
    throw new ConflictError('Stale or exhausted browser repair attempt')
  }
  const decision = classifyRenderFailure(diagnostic)
  if (!decision.allowAiRepair) throw new ValidationError(decision.reason)
  return { payload, context, code: data.code }
}

/** Reapply the same portability and block validation as initial generation.
 * The immutable narration file still belongs to the original job. */
export function rebuildBrowserSource(
  jobId: string, original: BrowserRenderPreparedPayload, code: string, attempt: number
) {
  const prepared = prepareBrowserRenderResult({
    jobId, concept: '', quality: original.quality, outputMode: original.outputMode, renderTarget: 'browser',
    codeResult: { code, usedAI: true, generationType: 'repair' },
    videoConfig: { frameRate: original.frameRate }
  })
  const next = prepared.browserRender!
  const repair = { attempt, limit: original.repair!.limit }
  if (original.outputMode === 'video' && next.outputMode === 'video') {
    if (next.source === original.source) throw new ValidationError('Repair did not change the scene')
    return { code: prepared.code, browserRender: { ...original, source: next.source, repair } }
  }
  if (original.outputMode === 'image' && next.outputMode === 'image') {
    if (next.blocks.length !== original.blocks.length ||
        next.blocks.some((block, i) => block.index !== original.blocks[i].index)) {
      throw new ValidationError('Repair must preserve image block order')
    }
    if (next.blocks.every((block, i) => block.source === original.blocks[i].source)) {
      throw new ValidationError('Repair did not change the scene')
    }
    return { code: prepared.code, browserRender: { ...original, blocks: next.blocks, repair } }
  }
  throw new ValidationError('Repair changed the output mode')
}

export function combineUsage(previous?: JobTokenUsageSummary, added?: JobTokenUsageSummary) {
  if (!added || !previous) return added || previous
  const totals = { ...previous.totals }
  for (const key of Object.keys(totals) as Array<keyof typeof totals>) totals[key] += added.totals[key]
  return { totals, calls: [...previous.calls, ...added.calls] }
}
