import express from 'express'
import { z } from 'zod'
import { recordTokenUsage, requireProviderConfig } from '../access'
import { requireAccessContext } from '../http/access-context'
import { accessMiddleware } from '../http/middleware/access'
import { asyncHandler } from '../http/middleware/async-route'
import { assertJobAccess } from '../rendering/job/job-access-store'
import { getRequestClientId } from '../utils/request-client-id'
import { isSafeBrowserRenderJobId } from '../rendering/browser/browser-render-assets'
import { checkBrowserRepair, combineUsage, rebuildBrowserSource } from '../rendering/browser/browser-repair'
import { getCurrentJobTokenUsage, runWithJobLogContext } from '../rendering/job/job-log-context'
import { ConflictError, JobCancelledError, ValidationError } from '../shared/errors/errors'
import { retryCodeGeneration } from '../workflow/code-retry/code-generation'
import { getJobResult, saveBrowserRepair } from '../infrastructure/redis/job/redis-job-result-store'
import { redisClient } from '../infrastructure/redis/config'

const router = express.Router()
const failureSchema = z.object({
  kind: z.literal('scene'),
  attempt: z.number().int().positive(),
  diagnostic: z.string().trim().min(1).max(4096)
})

// The browser reports a diagnostic. Source, scene metadata and audio identity
// come from the authenticated job, never from the untrusted render frame.
router.post('/jobs/:jobId/browser-repair', accessMiddleware, asyncHandler(async (req, res) => {
  const { jobId } = req.params
  const failure = failureSchema.safeParse(req.body)
  if (!isSafeBrowserRenderJobId(jobId) || !failure.success) throw new ValidationError('Invalid scene diagnostic')
  const access = requireAccessContext(res)
  await assertJobAccess({ jobId, ownerId: access.ownerId, clientId: getRequestClientId(req) })
  const config = requireProviderConfig(access)
  const result = await getJobResult(jobId)
  if (result?.status !== 'completed') throw new ConflictError('Browser job is unavailable')
  const { attempt, diagnostic } = failure.data
  const { context, payload, code } = checkBrowserRepair(result.data, attempt, diagnostic)
  // Claim before model invocation so concurrent tabs cannot pay for the same
  // attempt twice. Expire with the result even on disconnect or process death.
  const sourceId = jobId + ':browser:' + attempt
  if (!await redisClient.set('job:repair:' + sourceId, '1', 'EX', 7 * 86400, 'NX')) {
    throw new ConflictError('Browser repair was already requested')
  }
  const abort = new AbortController()
  res.once('close', () => abort.abort())
  const signal = AbortSignal.any([abort.signal, AbortSignal.timeout(600_000)])
  await runWithJobLogContext({ jobId, outputMode: payload.outputMode, attempts: attempt }, async () => {
    const checkpoint = async () => {
      if (signal.aborted) throw new JobCancelledError()
    }
    try {
      await checkpoint()
      const patched = await retryCodeGeneration({
        concept: context.concept,
        sceneDesign: context.sceneDesign || context.concept,
        outputMode: payload.outputMode,
      }, diagnostic, attempt, code, undefined, config, checkpoint, { signal, maxTurns: 4 })
      await checkpoint()
      const updated = rebuildBrowserSource(jobId, payload, patched, attempt)
      const tokenUsage = combineUsage(result.data.tokenUsage, getCurrentJobTokenUsage())
      const data = { ...result.data, ...updated, tokenUsage }
      await saveBrowserRepair(jobId, { ...result, data }, attempt)
      res.json({ jobId, code: updated.code, browser_render: updated.browserRender, token_usage: tokenUsage })
    } finally {
      const usage = getCurrentJobTokenUsage()
      if (usage) await recordTokenUsage({
        catKeyId: access.mode === 'catkey' ? access.catKeyId : undefined,
        sourceKind: 'workflow_job', sourceId, model: config.model, totals: usage.totals
      })
    }
  })
}))

export default router
