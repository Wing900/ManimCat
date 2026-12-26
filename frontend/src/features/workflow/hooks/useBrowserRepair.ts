import { useEffect, useRef, useState } from 'react';
import { repairBrowserScene } from '../../../infrastructure/api/api';
import type { BrowserRenderPreparedPayload, BrowserRepairResult } from '../../../shared/types/api';
import { BrowserRenderError } from '../../browser-rendering';

export interface BrowserRepairProps {
  onRepaired?: (result: BrowserRepairResult) => void;
}

export function sceneDiagnostic(error: Error | null): string | null {
  if (!(error instanceof BrowserRenderError) || error.code !== 'scene') return null;
  // The worker's trace may contain source lines. Send just the exception and location.
  const exception = error.detail?.trim().split('\n').at(-1) || error.message;
  return [error.line ? `File "scene.py", line ${error.line}` : '', exception]
    .filter(Boolean).join('\n').slice(0, 4096);
}

export function useBrowserRepair(
  jobId: string, payload: BrowserRenderPreparedPayload, error: Error | null,
  onRepaired: BrowserRepairProps['onRepaired'],
) {
  const [pending, setPending] = useState<AbortController | null>(null);
  const [failed, setFailed] = useState(false);
  const diagnostic = sceneDiagnostic(error);
  const requested = useRef(false);
  const policy = payload.repair;
  const exhausted = !!diagnostic && !!policy && policy.attempt >= policy.limit;
  useEffect(() => {
    if (requested.current || !onRepaired || !diagnostic || !policy || exhausted) return;
    const controller = new AbortController();
    const { signal } = controller;
    setPending(controller);
    // Defer until after React's development mount/cleanup cycle.
    void Promise.resolve().then(async () => {
      if (signal.aborted) return;
      requested.current = true;
      try {
        const updated = await repairBrowserScene(jobId, policy.attempt + 1, diagnostic, signal);
        if (!signal.aborted) onRepaired(updated);
      } catch {
        if (!signal.aborted) setFailed(true);
      } finally {
        if (!signal.aborted) setPending(null);
      }
    });
    return () => {
      controller.abort();
      setPending(null);
    };
  }, [diagnostic, exhausted, jobId, onRepaired, policy]);
  return {
    pending: !!pending, failed, exhausted,
    cancel: () => { pending?.abort(); setPending(null); },
  };
}
