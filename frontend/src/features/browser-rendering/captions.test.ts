import { expect, it } from 'vitest';
import { captionAt } from './captions';
import { parseParentMessage } from './protocol';
import { BROWSER_RENDER_PROTOCOL_VERSION as v } from './types';

const captions = [
  { start: 0.2, end: 1, text: '圆的半径' },
  { start: 1, end: 2.3, text: '直径是半径的两倍。' },
];
const request = { v, type: 'video:export', sessionId: 'test-captions', captions };

it('uses the same half-open speech intervals for playback, seeking and frame export', () => {
  expect([0, 0.2, 1, 2.3, 0.8].map(time => captionAt(captions, time)))
    .toEqual(['', '圆的半径', '直径是半径的两倍。', '', '圆的半径']);
  expect(captionAt([], 1)).toBe('');
});

it('allows plain text captions but rejects overlapping or unbounded export requests', () => {
  expect(parseParentMessage(request)).toEqual({ ok: true, value: request });
  for (const invalid of [null, {}, [captions[0], captions[0]], [{ ...captions[0], end: Infinity }],
    [{ ...captions[0], text: 'x'.repeat(4097) }]]) {
    expect(parseParentMessage({ ...request, captions: invalid }).ok).toBe(false);
  }
});
