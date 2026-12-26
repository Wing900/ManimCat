import { expect, it } from 'vitest';
import { parseFrameMessage, parseParentMessage } from './protocol';
import { BROWSER_RENDER_PROTOCOL_VERSION as v } from './types';

const sessionId = 'session-123';

it('binds video export messages to a valid session and protocol', () => {
  const request = { v, type: 'video:export', sessionId };
  expect(parseParentMessage(request)).toEqual({ ok: true, value: request });
  expect(parseParentMessage({ ...request, sessionId: '' }).ok).toBe(false);
  expect(parseParentMessage({ ...request, v: v + 1 }).ok).toBe(false);
});

it('checks the MP4 file type box and bounds error messages', () => {
  const reply = { v, type: 'video:result', sessionId };
  const result = new ArrayBuffer(16);
  expect(parseFrameMessage({ ...reply, result }).ok).toBe(false);
  new DataView(result).setUint32(4, 0x66747970);
  expect(parseFrameMessage({ ...reply, result }).ok).toBe(true);
  expect(parseFrameMessage({ ...reply, result: 'Export failed' }).ok).toBe(true);
  expect(parseFrameMessage({ ...reply, result: 'x'.repeat(1001) }).ok).toBe(false);
  expect(parseFrameMessage({ ...reply, result: {} }).ok).toBe(false);
});
