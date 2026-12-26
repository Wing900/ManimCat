/**
 * Job Cancel Store
 * 取消状态存取
 */

import { JobCancelledError } from '../../shared/errors/errors'
import { redisClient, REDIS_KEYS, generateRedisKey } from '../../infrastructure/redis/config'

const JOB_CANCEL_KEY_PREFIX = `${REDIS_KEYS.JOB_CANCEL}`
const CANCEL_TTL_SECONDS = 7 * 24 * 60 * 60

const running = new Map<string, AbortController>()

// Interrupt local work immediately. The Redis marker also covers a different worker.
export function watchJobCancellation(jobId: string): { signal: AbortSignal; close(): void } {
  const controller = new AbortController()
  running.set(jobId, controller)
  const timer = setInterval(() => {
    if (!controller.signal.aborted) {
      void isJobCancelled(jobId).then(cancelled => {
        if (cancelled) controller.abort(new JobCancelledError())
      }).catch(() => undefined)
    }
  }, 1000)
  timer.unref()
  return {
    signal: controller.signal,
    close() {
      clearInterval(timer)
      if (running.get(jobId) === controller) running.delete(jobId)
    }
  }
}

export async function markJobCancelled(jobId: string, reason: string = 'Job cancelled'): Promise<void> {
  const key = generateRedisKey(JOB_CANCEL_KEY_PREFIX, jobId)
  const payload = {
    jobId,
    reason,
    timestamp: Date.now()
  }

  await redisClient.set(key, JSON.stringify(payload), 'EX', CANCEL_TTL_SECONDS)
  interruptLocalJob(jobId)
}

export function interruptLocalJob(jobId: string): void {
  running.get(jobId)?.abort(new JobCancelledError())
}

export async function isJobCancelled(jobId: string): Promise<boolean> {
  const key = generateRedisKey(JOB_CANCEL_KEY_PREFIX, jobId)
  return (await redisClient.get(key)) !== null
}

export async function clearJobCancelled(jobId: string): Promise<void> {
  const key = generateRedisKey(JOB_CANCEL_KEY_PREFIX, jobId)
  await redisClient.del(key)
}

export async function getCancelReason(jobId: string): Promise<string | null> {
  const key = generateRedisKey(JOB_CANCEL_KEY_PREFIX, jobId)
  const data = await redisClient.get(key)

  if (!data) {
    return null
  }

  try {
    const parsed = JSON.parse(data) as { reason?: string }
    return parsed.reason || null
  } catch {
    return null
  }
}
