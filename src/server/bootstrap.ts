import express, { type Request, type Response, type NextFunction } from 'express'
import path from 'path'
import fs from 'node:fs'
import { appConfig, isDevelopment, printConfig, validateConfig } from '../config/app'
import { corsMiddleware } from '../http/middleware/cors'
import { errorHandler } from '../http/middleware/error-response-handler'
import { notFoundHandler } from '../http/middleware/not-found-handler'
import routes from '../routes'
import { isStudioEnabled } from '../config/studio-data-mode'
import { isBrowserOnlyDeployment } from '../rendering/sandbox'
import { browserRendererOriginMiddleware } from './browser-renderer-origin'

interface LoggerLike {
  info(message: string, meta?: unknown): void
  error(message: string, meta?: unknown): void
}

function requestLoggerFactory(logger: LoggerLike) {
  return function requestLogger(req: Request, res: Response, next: NextFunction): void {
    const start = Date.now()

    res.on('finish', () => {
      const duration = Date.now() - start
      if (!req.path.includes('/jobs/')) {
        logger.info('Request completed', {
          method: req.method,
          path: req.path,
          status: res.statusCode,
          duration: `${duration}ms`
        })
      }
    })

    next()
  }
}

export async function initializeExpressApp(app: express.Express, logger: LoggerLike): Promise<void> {
  validateConfig()
  printConfig()

  // Host-gated before every parser, API and main-site static route. The renderer
  // origin can only read its immutable frontend artifact.
  app.use(browserRendererOriginMiddleware())
  app.use((req, res, next) => {
    if (
      req.path === '/renderer' ||
      req.path === '/renderer/' ||
      req.path === '/browser-renderer.html'
    ) {
      return res.sendStatus(404)
    }
    next()
  })

  app.use(express.json({ limit: '10mb' }))
  app.use(express.urlencoded({ extended: true, limit: '10mb' }))
  app.use(corsMiddleware)

  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      logger.error('JSON 解析错误', {
        method: req.method,
        path: req.path,
        error: err.name
      })
      return res.status(400).json({
        error: 'Invalid JSON',
        message: "Malformed JSON"
      })
    }
    next(err)
  })

  if (isDevelopment()) {
    app.use(requestLoggerFactory(logger))
  }

  app.use('/images', express.static(path.join(process.cwd(), 'public', 'images'), { fallthrough: false }))
  app.use('/videos', express.static(path.join(process.cwd(), 'public', 'videos')),
    (_req, res) => { res.sendStatus(404) })
  // Only the public renderer URL crosses this boundary. Never expose server env.
  const rendererUrl = process.env.BROWSER_RENDERER_URL || process.env.VITE_BROWSER_RENDERER_URL
  const indexPath = path.resolve('public/index.html')
  const cloudMeta = isBrowserOnlyDeployment() ? '<meta name="manimcat-cloud" content="disabled">' : ''
  const studioMeta = isStudioEnabled() ? '' : '<meta name="manimcat-studio" content="disabled">'
  const mainHtml = (rendererUrl || cloudMeta || studioMeta) && fs.existsSync(indexPath)
    ? fs.readFileSync(indexPath, 'utf8').replace('<head>', () =>
        `<head>${cloudMeta}${studioMeta}<meta name="manimcat-renderer" content="${encodeURIComponent(rendererUrl || '')}">`)
    : undefined
  if (mainHtml) {
    app.get(['/', '/index.html'], (_req, res) => {
      res.set('Cache-Control', 'no-store').type('html').send(mainHtml)
    })
  }
  app.use(express.static('public'))
  app.use(routes)

  app.get('*', (req, res) => {
    if (req.path.startsWith('/health') || req.path.startsWith('/api')) {
      return notFoundHandler(req, res, () => {})
    }
    if (path.extname(req.path)) {
      return notFoundHandler(req, res, () => {})
    }
    if (mainHtml) return res.set('Cache-Control', 'no-store').type('html').send(mainHtml)
    res.sendFile(indexPath, (err) => {
      if (err) {
        return notFoundHandler(req, res, () => {})
      }
    })
  })

  app.use(errorHandler)
}

export { appConfig }
