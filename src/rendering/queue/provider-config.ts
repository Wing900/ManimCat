import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import type { CustomApiConfig, VideoJobData } from '../../types'

// Bull keeps job arguments in Redis, including its persistence log. Keep the
// deployment key outside Redis. All workers sharing a queue need the same key.
function loadKey(): Buffer {
  const configured = process.env.MANIMCAT_QUEUE_KEY
  if (configured) {
    if (!/^[a-fA-F0-9]{64}$/.test(configured)) throw new Error('Expected a 32-byte hex queue key')
    return Buffer.from(configured, 'hex')
  }
  const file = process.env.MANIMCAT_QUEUE_KEY_FILE || '.manimcat-queue-key'
  try {
    writeFileSync(file, randomBytes(32), { flag: 'wx', mode: 0o600 })
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error
  }
  const key = readFileSync(file)
  if (key.length !== 32) throw new Error('Invalid queue key file')
  return key
}

let deploymentKey: Buffer | undefined
function key() {
  return deploymentKey ??= loadKey()
}

export function sealProvider(jobId: string, config: CustomApiConfig, secret = key()): string {
  const nonce = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', secret, nonce)
  cipher.setAAD(Buffer.from(jobId))
  const data = Buffer.concat([cipher.update(JSON.stringify(config)), cipher.final()])
  return Buffer.concat([nonce, cipher.getAuthTag(), data]).toString('base64')
}

export function openProvider(jobId: string, payload: string, secret = key()): CustomApiConfig {
  const data = Buffer.from(payload, 'base64')
  if (data.length <= 28) throw new Error('Invalid queued provider configuration')
  const decipher = createDecipheriv('aes-256-gcm', secret, data.subarray(0, 12))
  decipher.setAAD(Buffer.from(jobId))
  decipher.setAuthTag(data.subarray(12, 28))
  const json = Buffer.concat([decipher.update(data.subarray(28)), decipher.final()])
  return JSON.parse(json.toString('utf8'))
}

export function readJobData(data: VideoJobData & { sealedProvider?: string }): VideoJobData {
  const { sealedProvider, ...job } = data
  // Already queued jobs from before the upgrade have customApiConfig.
  return sealedProvider === undefined ? job : { ...job, customApiConfig: openProvider(job.jobId, sealedProvider) }
}
