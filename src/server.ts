/**
 * Express Application Entry Point
 * Express 应用主入口
 */

import 'dotenv/config'
import express from 'express'
import type { Server } from 'http'
import { redisClient } from './infrastructure/redis/config'
import { closeQueue } from './rendering/queue/bull-config'
import { createLogger } from './shared/logging/logger'
import { startMediaCleanupScheduler } from './operations/cleanup/media-cleanup'
import {
  getStudioWorkspaceRootDirectory,
  startStudioWorkspaceCleanupScheduler
} from './studio-agent/infrastructure/workspace/studio-workspace-cleanup'
import { appConfig, initializeExpressApp } from './server/bootstrap'
import { setupShutdownHandlers, tryListen } from './server/lifecycle'
import { getApiRagService } from './knowledge/api-rag'
import { setStudioTelemetry } from './studio-agent/infrastructure/telemetry/studio-telemetry'
import { createStudioTelemetryAdapter } from './studio-agent/infrastructure/telemetry/studio-timing'
import { isStudioEnabled } from './config/studio-data-mode'
import { studioInfrastructureRuntime } from './studio-agent/runtime/runtime-service'
import { assertSandboxAvailable, isBrowserOnlyDeployment } from './rendering/sandbox'

// 导入队列处理器以启动 worker
import './rendering/queue/processors/video.processor'

const app = express()
const appLogger = createLogger('Server')

let server: Server | null = null
let stopMediaCleanupScheduler: (() => void) | null = null
let stopStudioWorkspaceCleanup: (() => void) | null = null

async function cleanupResources(): Promise<void> {
  try {
    if (stopStudioWorkspaceCleanup) {
      stopStudioWorkspaceCleanup()
      stopStudioWorkspaceCleanup = null
    }

    if (stopMediaCleanupScheduler) {
      stopMediaCleanupScheduler()
      stopMediaCleanupScheduler = null
    }

    // Close the Studio infrastructure before the shared Redis client, so shutdown does not
    // produce reconnect noise from connections this process already owns. Run coordination
    // stops owning Runs before the event subscriber goes away. Idempotent.
    await studioInfrastructureRuntime.close()
    await closeQueue()
    await redisClient.quit()
    appLogger.info('Graceful shutdown completed')
  } catch (error) {
    appLogger.error('Error during shutdown', { error })
    throw error
  }
}

async function startServer(): Promise<void> {
  try {
    // Rendering is only allowed through bubblewrap. Check the kernel/container
    // capability before opening the listener so a server that cannot isolate
    // submitted Python never accepts render traffic. Browser-only deployments,
    // which explicitly reject server renders, keep every server render
    // path fail-closed but do not require the startup probe to succeed.
    if (isBrowserOnlyDeployment()) {
      appLogger.warn(
        'Browser-only deployment: server-side rendering disabled.'
      )
    } else {
      assertSandboxAvailable()
    }

    // Subscribe to the Studio infrastructure before HTTP/SSE traffic is accepted, so no
    // client attaches to a replica that is not yet receiving cross-instance events and no Run
    // is admitted on a replica that cannot take a session lease. A configured Redis failure
    // rejects here and aborts startup; a partial startup is rolled back before rejecting.
    if (isStudioEnabled()) await studioInfrastructureRuntime.start()
    await initializeExpressApp(app, appLogger)

    // The API RAG service is the only API source for the Builder and for Workflow Code
    // Repair. Its Baseline, Search Catalog and MiniLM session load here, before the
    // listener opens: a missing or malformed catalog must abort startup instead of
    // leaving the product able to answer with invented APIs.
    await getApiRagService().ready()

    // Shared timing covers admission, preparation and model response for both Studio modes.
    setStudioTelemetry(createStudioTelemetryAdapter())

    if (!stopMediaCleanupScheduler) {
      stopMediaCleanupScheduler = startMediaCleanupScheduler()
    }

    // Session workspaces are scratch space (STUDIO_WORKSPACE_TTL_HOURS, 5 by default). The browser
    // holds the durable copy, so an expired workspace is thrown away rather than archived.
    if (isStudioEnabled() && !stopStudioWorkspaceCleanup) {
      stopStudioWorkspaceCleanup = startStudioWorkspaceCleanupScheduler(getStudioWorkspaceRootDirectory())
    }

    server = await tryListen(app, appConfig.port, appConfig.host, appLogger)

    setupShutdownHandlers({
      getServer: () => server,
      onCleanup: cleanupResources,
      logger: appLogger
    })

    appLogger.info('Express application initialized successfully')
  } catch (error) {
    // Keep a raw stderr fallback to avoid silent startup failures
    // when production summary-only logging filters non-summary entries.
    console.error('[StartupFatal]', error)
    appLogger.error('Failed to start server', { error })
    // Release resources created before the failure (coordination and the owned subscriber
    // included) before exiting.
    try {
      await studioInfrastructureRuntime.close()
    } catch (closeError) {
      appLogger.warn('Failed to close the Studio infrastructure during startup failure', { error: closeError })
    }
    process.exit(1)
  }
}

void startServer()

// 导出 app 用于测试
export default app
