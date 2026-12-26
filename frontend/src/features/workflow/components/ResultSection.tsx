// 结果展示区域

import { memo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ImagePreview } from './ImagePreview';
import { VideoPreview } from './VideoPreview';
import { BrowserRenderPreview } from './BrowserRenderPreview';
import { BrowserImageResult } from './BrowserImageResult';
import { CodeModal } from './CodeModal';
import { ResultActions } from './ResultActions';
import {
  isBrowserImagePayload,
  isBrowserVideoPayload,
  type BrowserRepairResult,
  type BrowserRenderPreparedPayload,
  type OutputMode,
  type Quality,
  type RenderTarget,
} from '../../../shared/types/api';
import { useI18n } from '../../../shared/i18n/index';

interface ResultSectionProps {
  jobId?: string;
  code: string;
  outputMode: OutputMode;
  renderTarget?: RenderTarget;
  browserRender?: BrowserRenderPreparedPayload | null;
  videoUrl: string;
  hardsubUrl?: string;
  imageUrls: string[];
  renderQuality: string;
  quality?: Quality;
  frameRate?: number;
  onRepaired?: (result: BrowserRepairResult) => void;
  onCodeChange?: (code: string) => void;
  onRerender?: (quality?: Quality, frameRate?: number, burnSubtitles?: boolean) => void;
  onAiModify?: () => void;
  onNewContent?: () => void;
  isBusy?: boolean;
}

export const ResultSection = memo(function ResultSection({
  jobId,
  code,
  outputMode,
  renderTarget = 'cloud',
  browserRender,
  videoUrl,
  hardsubUrl,
  imageUrls,
  renderQuality,
  quality,
  frameRate,
  onRepaired,
  onCodeChange,
  onRerender,
  onAiModify,
  onNewContent,
  isBusy = false
}: ResultSectionProps) {
  const { t } = useI18n();
  const [codeModalOpen, setCodeModalOpen] = useState(false);
  const effectiveQuality: Quality = (
    renderQuality === 'low' || renderQuality === 'medium' || renderQuality === 'high'
      ? renderQuality
      : (quality ?? 'medium')
  );
  const isBrowserTake = outputMode === 'video' && renderTarget === 'browser';
  const isBrowserImage = outputMode === 'image' && renderTarget === 'browser';

  const heightBoundMaxWidth = 'min(48rem, max(0px, calc((100dvh - 12rem) * 16 / 9)))';

  return (
    <div
      className="w-full max-w-3xl mx-auto"
      style={outputMode === 'video' ? { maxWidth: heightBoundMaxWidth } : undefined}
    >
      {/* 结果预览 */}
      <div className="w-full">
        {outputMode === 'image' ? (
          isBrowserImage ? (
            isBrowserImagePayload(browserRender) && jobId ? (
              <BrowserImageResult
                key={jobId}
                onRepaired={codeModalOpen || isBusy ? undefined : onRepaired}
                jobId={jobId}
                payload={browserRender}
                renderTarget={renderTarget}
              />
            ) : (
              <div className="rounded-2xl border border-red-200/60 bg-red-50/60 px-5 py-4 text-sm text-red-700">
                {t('result.browser.payloadMissing')}
              </div>
            )
          ) : (
            <div className="h-[420px]">
              <ImagePreview imageUrls={imageUrls} />
            </div>
          )
        ) : isBrowserTake ? (
          isBrowserVideoPayload(browserRender) && jobId ? (
            <BrowserRenderPreview
              key={jobId}
              onRepaired={codeModalOpen || isBusy ? undefined : onRepaired}
              jobId={jobId}
              payload={browserRender}
              renderTarget={renderTarget}
            />
          ) : (
            <div className="rounded-2xl border border-red-200/60 bg-red-50/60 px-5 py-4 text-sm text-red-700">
              {t('result.browser.payloadMissing')}
            </div>
          )
        ) : (
          <VideoPreview videoUrl={videoUrl} />
        )}
      </div>

      {/* 主操作区 */}
      <ResultActions
        videoUrl={videoUrl}
        hardsubUrl={hardsubUrl}
        quality={effectiveQuality}
        frameRate={frameRate}
        outputMode={outputMode}
        isBusy={isBusy}
        browserPreview={isBrowserTake}
        onAiModify={onAiModify}
        onNewContent={onNewContent}
        onRerender={onRerender}
      />

      {/* 代码悬浮入口 */}
      {!codeModalOpen && createPortal(
        <button
          type="button"
          onClick={() => setCodeModalOpen(true)}
          aria-label={t('codeView.title')}
          title={t('codeView.title')}
          className="fixed right-5 bottom-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-bg-secondary text-text-secondary shadow-lg shadow-black/10 border border-border/10 transition-all hover:text-accent hover:bg-bg-secondary/80 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 sm:right-6 sm:bottom-6 sm:h-[52px] sm:w-[52px]"
        >
          <svg className="h-5 w-5 sm:h-6 sm:w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16" />
          </svg>
        </button>,
        document.body
      )}

      <CodeModal
        isOpen={codeModalOpen}
        code={code}
        defaultQuality={effectiveQuality}
        defaultFrameRate={frameRate ?? 60}
        disabled={isBusy}
        onCodeChange={onCodeChange}
        onClose={() => setCodeModalOpen(false)}
        onRerender={(nextQuality, nextFrameRate) => {
          setCodeModalOpen(false);
          onRerender?.(nextQuality, nextFrameRate);
        }}
      />
    </div>
  );
});
