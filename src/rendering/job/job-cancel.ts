/**
 * Job Cancel Service
 * 任务取消逻辑
 */

import { videoQueue } from '../queue/bull-config'
import { createLogger } from '../../shared/logging/logger'
import { JobCancelledError } from '../../shared/errors/errors'
import { getCancelReason, interruptLocalJob, isJobCancelled, markJobCancelled } from './job-cancel-store'
import { cancelManimProcess } from '../../utils/manim-process-registry'
import { getJobResult, storeJobResult } from '../../infrastructure/redis/job/redis-job-result-store'
import { deleteJobStage } from '../../infrastructure/redis/job/redis-job-state-store'
import type { OutputMode, RenderTarget } from '../../types'

const logger = createLogger('JobCancel')

async function stopDuplicateExecution(jobId: string, terminalStatus: 'completed' | 'failed'): Promise<void> {
  const duplicate = await videoQueue.getJob(jobId)
  if (!duplicate || await duplicate.getState() !== 'active') return

  await markJobCancelled(jobId, `Superseded by ${terminalStatus} result`)
  duplicate.discard()
  cancelManimProcess(jobId)
  logger.warn('Signaled duplicate active execution after terminal result', { jobId, terminalStatus })
}

export async function ensureJobNotCancelled(jobId: string, job?: { discard: () => void }): Promise<void> {
  if (!(await isJobCancelled(jobId))) {
    return
  }

  try {
    job?.discard()
  } catch (error) {
    logger.warn('Failed to discard cancelled job', { jobId, error })
  }

  const reason = await getCancelReason(jobId)
  throw new JobCancelledError('Job cancelled', reason || undefined)
}

export async function cancelJob(jobId: string): Promise<{ jobState: string | null }> {
  const existing = await getJobResult(jobId)
  if (existing?.status === 'cancelled') return { jobState: 'cancelled' }
  if (existing?.status === 'completed') {
    await stopDuplicateExecution(jobId, 'completed')
    return { jobState: 'completed' }
  }
  if (existing?.status === 'failed') {
    await stopDuplicateExecution(jobId, 'failed')
    return { jobState: 'failed' }
  }

  const cancelReason = 'Cancelled by client'

  let jobState: string | null = null
  let outputMode: OutputMode | undefined
  let renderTarget: RenderTarget | undefined
  const job = await videoQueue.getJob(jobId)

  if (job) {
    jobState = await job.getState()
    const queueOutputMode = (job.data as { outputMode?: OutputMode } | undefined)?.outputMode
    if (queueOutputMode) {
      outputMode = queueOutputMode
    }
    const queueRenderTarget = (job.data as { renderTarget?: RenderTarget } | undefined)?.renderTarget
    if (queueRenderTarget) {
      renderTarget = queueRenderTarget
    }
  }

  // Claim the terminal result first. A completion racing this request must remain visible.
  const outcome = await storeJobResult(jobId, {
    status: 'cancelled',
    data: { error: 'Job cancelled', cancelReason, outputMode, renderTarget: renderTarget ?? 'cloud' }
  })
  if (outcome !== 'stored') {
    return { jobState: (await getJobResult(jobId))?.status ?? 'cancelled' }
  }
  interruptLocalJob(jobId)
  if (job) {
    if (jobState === 'waiting' || jobState === 'delayed') {
      await job.remove().catch(error => logger.warn('Pending job changed state during cancellation', { jobId, error }))
      logger.info('Removed pending job', { jobId, jobState })
    }

    if (jobState === 'active') {
      const killed = cancelManimProcess(jobId)
      logger.info('Signaled active job cancellation', { jobId, killed })
    }
  }

  await deleteJobStage(jobId)

  return { jobState: 'cancelled' }
}
