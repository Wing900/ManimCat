import { StrictMode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { BrowserRenderError } from '../../browser-rendering';
import { repairBrowserScene } from '../../../infrastructure/api/api';
import { sceneDiagnostic, useBrowserRepair } from './useBrowserRepair';
import type { BrowserRenderPreparedPayload } from '../../../shared/types/api';

vi.mock('../../../infrastructure/api/api', () => ({ repairBrowserScene: vi.fn() }));
const repair = vi.mocked(repairBrowserScene);
const payload: BrowserRenderPreparedPayload = {
  outputMode: 'video', quality: 'low', frameRate: 12, resolution: { width: 854, height: 480 },
  source: 'bad()', repair: { attempt: 0, limit: 2 },
};
const error = new BrowserRenderError('scene', 'bad', { line: 5, detail: '  private source\nNameError: bad' });
const update = { jobId: 'job', code: 'good()', browser_render: { ...payload, source: 'good()', repair: { attempt: 1, limit: 2 } } };
afterEach(() => { vi.resetAllMocks(); });

it('sends a bounded diagnostic once and applies the repaired result', async () => {
  const accept = vi.fn();
  repair.mockResolvedValue(update);
  renderHook(() => useBrowserRepair('job', payload, error, accept), { wrapper: StrictMode });
  await waitFor(() => expect(accept).toHaveBeenCalledWith(update));
  expect(repair).toHaveBeenCalledTimes(1);
  expect(repair.mock.calls[0][2]).toBe('File "scene.py", line 5\nNameError: bad');
  expect(sceneDiagnostic(new BrowserRenderError('scene', 'x'.repeat(5000)))).toHaveLength(4096);
});

it('does not submit infrastructure errors, manual code or exhausted scenes', async () => {
  const accept = vi.fn();
  for (const kind of ['unsupported', 'engine', 'asset', 'timeout', 'protocol', 'narration', 'disposed'] as const) {
    expect(sceneDiagnostic(new BrowserRenderError(kind, 'bad'))).toBeNull();
  }
  renderHook(() => useBrowserRepair('job', { ...payload, repair: undefined }, error, accept));
  renderHook(() => useBrowserRepair('job', payload, error, undefined));
  const { result } = renderHook(() => useBrowserRepair('job', { ...payload, repair: { attempt: 2, limit: 2 } }, error, accept));
  expect(result.current.exhausted).toBe(true);
  await act(async () => {});
  expect(repair).not.toHaveBeenCalled();
});

it.each(['cancel', 'unmount'])('ignores late repairs after %s', async mode => {
  let resolve!: (value: typeof update) => void;
  repair.mockImplementation(() => new Promise(r => { resolve = r; }));
  const accept = vi.fn();
  const { result, unmount } = renderHook(() => useBrowserRepair('job', payload, error, accept));
  await waitFor(() => expect(repair).toHaveBeenCalledOnce());
  if (mode === 'cancel') act(() => result.current.cancel());
  else unmount();
  expect(repair.mock.calls[0][3].aborted).toBe(true);
  await act(async () => resolve(update));
  expect(accept).not.toHaveBeenCalled();
});

it('keeps the original source if AI repair fails', async () => {
  const accept = vi.fn();
  repair.mockRejectedValue(new Error('unavailable'));
  const { result } = renderHook(() => useBrowserRepair('job', payload, error, accept));
  await waitFor(() => expect(result.current.failed).toBe(true));
  expect(result.current.pending).toBe(false);
  expect(accept).not.toHaveBeenCalled();
});
