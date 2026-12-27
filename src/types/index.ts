/**
 * Shared application types.
 */

import type { NarrationConfig } from '../workflow/narration/types'

export type { NarrationConfig } from '../workflow/narration/types'

export type VideoQuality = 'low' | 'medium' | 'high'
export type OutputMode = 'video' | 'image'
export type PromptLocale = 'zh-CN' | 'en-US'

/** Where the finished film is rendered. Cloud is the compatibility default. */
export type RenderTarget = 'cloud' | 'browser'

export interface BrowserRenderNarrationSegment {
  id: string
  /** Seconds from the start of the complete audio track. */
  start: number
  duration: number
  /** Cue times in seconds relative to this segment's start. */
  cues?: Record<string, number>
}

/**
 * Portable narration timing. Unlike NarrationManifest it carries no audioPath and no
 * server filesystem location; the WAV bytes travel through the authenticated job
 * asset endpoint and the cue map travels inline.
 */
export interface PortableNarrationManifest {
  version: 1
  duration: number
  cues: Record<string, number>
  segments?: BrowserRenderNarrationSegment[]
}

export interface BrowserRenderNarrationPayload {
  captions?: import('../workflow/narration/subtitles').SubtitleCue[]
  manifest: PortableNarrationManifest
  /** Same-origin authenticated endpoint; contains no filesystem path or credential. */
  audioUrl: string
  mimeType: 'audio/wav'
  byteLength: number
  /** SHA-256 of the exact published bytes; also the immutable asset identity in audioUrl. */
  sha256: string
}

/** One independent image-mode source block, already parsed and ordered by index. */
export interface BrowserRenderImageBlock {
  index: number
  source: string
}

interface BrowserRenderPreparedBase {
  /** Present only for AI-produced sources. No provider credentials cross into the frame. */
  repair?: { attempt: number; limit: number }
  frameRate: number
  resolution: { width: number; height: number }
  quality: VideoQuality
}

/** Video browser take: playable, optionally narrated, never an MP4 artifact. */
export interface BrowserRenderVideoPreparedPayload extends BrowserRenderPreparedBase {
  outputMode: 'video'
  source: string
  sceneName?: string
  narration?: BrowserRenderNarrationPayload
}

/** Image browser result: ordered source blocks; never narration and never an MP4. */
export interface BrowserRenderImagePreparedPayload extends BrowserRenderPreparedBase {
  outputMode: 'image'
  blocks: BrowserRenderImageBlock[]
}

/** Everything a browser-side runtime needs after server-side generation/narration. */
export type BrowserRenderPreparedPayload =
  | BrowserRenderVideoPreparedPayload
  | BrowserRenderImagePreparedPayload

/**
 * Video render configuration.
 */
export interface VideoConfig {
  quality: VideoQuality
  frameRate: number
  timeout?: number
  /** Opt-in narration. The workflow generates and muxes it automatically. */
  narration?: NarrationConfig
  /** Burn captions into a separate download artifact instead of only muxing a track. */
  burnSubtitles?: boolean
}

export type JobStatus = 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled'
export type ProcessingStage =
  | 'queued'
  | 'analyzing'
  | 'designing'
  | 'generating'
  | 'narrating'
  | 'refining'
  | 'rendering'
  | 'muxing'
  | 'retrying'
  | 'still-rendering'

export interface JobStageHistoryEntry {
  stage: ProcessingStage
  started_at: string
  ended_at: string
  duration_ms: number
}

/**
 * Per-stage timing stats in milliseconds.
 */
export interface JobTimings {
  queue?: number
  analyze?: number
  generate?: number
  edit?: number
  retry?: number
  render?: number
  mux?: number
  store?: number
  total?: number
}

export type GenerationType = 'template' | 'ai' | 'cached'

/**
 * User-supplied API provider override.
 */
export interface CustomApiConfig {
  apiUrl: string
  apiKey: string
  model: string
  reasoningEffort?: 'provider-default' | 'none' | 'minimal' | 'low' | 'medium' | 'high' | 'xhigh' | 'max' | 'ultra'
}

/**
 * Prompt overrides for generation stages.
 */
export interface PromptOverrides {
  locale?: PromptLocale
  roles?: Partial<Record<'problemFraming' | 'conceptDesigner' | 'codeGeneration' | 'narration' | 'codeRetry' | 'codeEdit', { system?: string; user?: string }>>
  shared?: Partial<Record<'apiIndex' | 'specification', string>>
}

export type VisionImageDetail = 'auto' | 'low' | 'high'

export interface ReferenceImage {
  url: string
  detail?: VisionImageDetail
}

/** Text and attached images together form the original user input. */
export interface ConceptInput {
  concept: string
  referenceImages?: ReferenceImage[]
}

export interface ProblemFramingStep {
  title: string
  content: string
  phase?: 'background' | 'phenomenon' | 'derivation' | 'closing'
}

export interface ProblemFramingPlan {
  mode: 'clarify' | 'invent'
  headline: string
  summary: string
  steps: ProblemFramingStep[]
  visualMotif: string
  designerHint: string
  question?: string
  answer?: string
  audience?: string
  backgroundRules?: string
  selectedRoute?: string
  alternativeRoutes?: string
  outOfScope?: string
  specialCases?: string
}

/**
 * Queue payload for a render job.
 */
export interface VideoJobData extends ConceptInput {
  jobId: string
  problemPlan?: ProblemFramingPlan
  quality: VideoQuality
  outputMode: OutputMode
  timestamp: string
  clientId?: string
  /**
   * The CatKey paying for this Job, or undefined for BYOK.
   *
   * Carried in the payload because the worker is the only place that knows the final totals, and
   * by then the request's AccessContext is long gone. It is an id, not a credential: the worker
   * never needs to authenticate upstream, it only needs to say who to bill.
   */
  catKeyId?: string
  preGeneratedCode?: string
  /** Optional video entry point; otherwise the renderer selects the source's scene. */
  sceneName?: string
  editCode?: string
  editInstructions?: string
  customApiConfig?: CustomApiConfig
  videoConfig?: VideoConfig
  promptOverrides?: PromptOverrides
  workspaceDirectory?: string
  workspaceOutputDirectory?: string
  renderCacheKey?: string
  /** Captured when the request is submitted; the worker never re-reads a global setting. */
  renderTarget?: RenderTarget
}

/**
 * Final successful job result.
 */
export interface CompletedJobResult {
  status: 'completed'
  data: {
    outputMode: OutputMode
    renderTarget?: RenderTarget
    videoUrl?: string
    hardsubUrl?: string
    imageUrls?: string[]
    imageCount?: number
    workspaceVideoPath?: string
    workspaceImagePaths?: string[]
    code?: string
    codeLanguage?: 'python' | 'manim-python'
    usedAI: boolean
    quality: VideoQuality
    generationType: GenerationType
    renderPeakMemoryMB?: number
    timings?: JobTimings
    tokenUsage?: JobTokenUsageSummary
    /** Present only for renderTarget === 'browser'; no MP4 is required or implied. */
    browserRender?: BrowserRenderPreparedPayload
    browserRepairContext?: { concept: string; sceneDesign?: string }
  }
  timestamp: number
}

/**
 * Final failed job result.
 */
export interface FailedJobResult {
  status: 'failed' | 'cancelled'
  data: {
    error: string
    details?: string
    cancelReason?: string
    outputMode?: OutputMode
    renderTarget?: RenderTarget
    timings?: JobTimings
    tokenUsage?: JobTokenUsageSummary
  }
  timestamp: number
}

export type JobResult = CompletedJobResult | FailedJobResult

export interface JobTokenUsageCall {
  label: string
  model?: string
  mode: 'stream' | 'stream-partial' | 'non-stream'
  maxTokens?: number
  promptTokens: number | null
  completionTokens: number | null
  totalTokens: number | null
}

export interface JobTokenUsageSummary {
  totals: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
    measuredCalls: number
    unmeasuredCalls: number
  }
  calls: JobTokenUsageCall[]
}

/**
 * Cached completed render metadata.
 */
export interface ConceptCacheData {
  jobId: string
  conceptHash: string
  concept: string
  quality: VideoQuality
  outputMode?: OutputMode
  videoUrl: string
  code: string
  generationType: GenerationType
  usedAI: boolean
  createdAt: number
}

export interface GenerateRequest extends ConceptInput {
  problemPlan?: ProblemFramingPlan
  quality?: VideoQuality
  outputMode: OutputMode
  promptOverrides?: PromptOverrides
  customApiConfig?: CustomApiConfig
  renderCacheKey?: string
  renderTarget?: RenderTarget
}

export interface ModifyRequest extends ConceptInput {
  quality?: VideoQuality
  instructions: string
  code: string
  promptOverrides?: PromptOverrides
  videoConfig?: VideoConfig
  customApiConfig?: CustomApiConfig
  renderCacheKey?: string
  renderTarget?: RenderTarget
}

export interface GenerateResponse {
  success: boolean
  jobId: string
  message: string
  status: 'processing'
  submittedAt: string
}

export interface JobStatusProcessingResponse {
  status: 'processing' | 'queued'
  jobId: string
  stage: ProcessingStage
  message: string
  submitted_at?: string
  updated_at?: string
  revision: number
  attempt: number
}

/**
 * API response shape for a completed job.
 */
export interface JobStatusCompletedResponse {
  status: 'completed'
  jobId: string
  success: true
  submitted_at?: string
  finished_at?: string
  updated_at?: string
  revision: number
  attempt: number
  output_mode: OutputMode
  render_target?: RenderTarget
  browser_render?: BrowserRenderPreparedPayload | null
  video_url?: string | null
  image_urls?: string[]
  image_count?: number
  code: string
  used_ai: boolean
  render_quality: VideoQuality
  generation_type: GenerationType
  render_peak_memory_mb?: number
  timings?: JobTimings
  token_usage?: JobTokenUsageSummary
}

/**
 * API response shape for a failed job.
 */
export interface JobStatusFailedResponse {
  status: 'failed' | 'cancelled'
  jobId: string
  success: false
  submitted_at?: string
  finished_at?: string
  updated_at?: string
  revision: number
  attempt: number
  error: string
  details?: string
  cancel_reason?: string
  render_target?: RenderTarget
  timings?: JobTimings
  token_usage?: JobTokenUsageSummary
}

export type JobStatusResponse =
  | JobStatusProcessingResponse
  | JobStatusCompletedResponse
  | JobStatusFailedResponse

export interface HealthCheckResponse {
  status: 'ok' | 'degraded' | 'down'
  timestamp: string
  services: {
    redis: boolean
    queue: boolean
    openai: boolean
  }
  stats?: {
    waiting: number
    active: number
    completed: number
    failed: number
    delayed: number
    total: number
  }
}

export interface ErrorResponse {
  error: string
  details?: string
  statusCode?: number
}

export interface JobProgress {
  step: string
  percentage: number
  message?: string
}

export interface ManimRenderOptions {
  quality: VideoQuality
  concept: string
  code: string
  jobId: string
}

export interface CacheCheckResult {
  hit: boolean
  data?: ConceptCacheData
}
