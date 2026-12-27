export interface Caption { start: number; end: number; text: string }

// The host and the isolated frame agree on sorted, non-overlapping speech intervals.
export function parseCaptions(value: unknown): Caption[] | null {
  if (!Array.isArray(value) || value.length > 16384) return null;
  const cues: Caption[] = [];
  let endTime = 0;
  let size = 0;
  for (const cue of value) {
    if (!cue || !Number.isFinite(cue.start) || !Number.isFinite(cue.end) ||
        cue.start < endTime || cue.end <= cue.start || typeof cue.text !== 'string' ||
        cue.text.length > 4096 || !cue.text.trim()) return null;
    size += cue.text.length;
    if (size > 512_000) return null;
    cues.push({ start: cue.start, end: cue.end, text: cue.text });
    endTime = cue.end;
  }
  return cues;
}

export function captionAt(cues: Caption[], seconds: number): string {
  let low = 0, high = cues.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    const cue = cues[mid]!;
    if (seconds < cue.start) high = mid;
    else if (seconds >= cue.end) low = mid + 1;
    else return cue.text;
  }
  return '';
}

// Draw at the encoded frame resolution, independently of CSS size or device pixel ratio.
export function paintCaption(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  text: string, width: number, height: number) {
  const lines = text.split('\n');
  const font = Math.min(height * 0.046, height * 0.8 / (1.3 * lines.length));
  const step = font * 1.3;
  const bottom = height * 0.95;
  const max = width * 0.9;
  ctx.save();
  ctx.font = '600 ' + font + 'px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const box = Math.min(max, Math.max(...lines.map(line => ctx.measureText(line).width))) + font;
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  ctx.beginPath();
  ctx.roundRect((width - box) / 2, bottom - step * lines.length - font * 0.25,
    box, step * lines.length + font * 0.5, font * 0.23);
  ctx.fill();
  ctx.fillStyle = '#fff';
  lines.forEach((line, n) => ctx.fillText(line, width / 2, bottom - (lines.length - n - 0.5) * step, max));
  ctx.restore();
}
