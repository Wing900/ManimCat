// Loaded only in the isolated renderer on an explicit export request.
import { paintCaption, captionAt, type Caption } from '../captions';
import { AudioBufferSource, BufferTarget, CanvasSource, Mp4OutputFormat, Output } from 'mediabunny';
import type { ManimgxNativePlayer } from './engine-types';

export async function encodeMp4(
  player: ManimgxNativePlayer, width: number, height: number, fps: number,
  sound: Uint8Array | null, cancelled: () => boolean, captions: Caption[] = [],
): Promise<ArrayBuffer> {
  if (typeof VideoEncoder === 'undefined') throw new Error('WebCodecs VideoEncoder unavailable');
  const count = Math.round(player.duration * fps);
  if (!Number.isSafeInteger(count) || count < 1) throw new Error('Invalid frame count');
  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat(), target });
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('Cannot create the video export canvas');
  const video = new CanvasSource(canvas, { codec: 'avc', bitrate: 5_000_000 });
  output.addVideoTrack(video, { frameRate: fps });
  const audio = sound ? new AudioBufferSource({ codec: 'aac', bitrate: 128_000 }) : null;
  if (audio) output.addAudioTrack(audio);
  await output.start();
  try {
    if (audio && sound) {
      const decoder = new OfflineAudioContext(2, 1, 48000);
      await audio.add(await decoder.decodeAudioData(new Uint8Array(sound).buffer));
      audio.close();
    }
    const pixels = context.createImageData(width, height);
    for (let i = 0; i < count; i++) {
      if (cancelled()) throw new Error('Export cancelled');
      pixels.data.set(await player.render_image(width, height, i / fps));
      context.putImageData(pixels, 0, 0);
      const caption = captionAt(captions, i / fps);
      if (caption) paintCaption(context, caption, width, height);
      await video.add(i / fps, 1 / fps);
    }
    video.close();
    await output.finalize();
  } catch (error) {
    await output.cancel().catch(() => {});
    throw error;
  }
  if (!target.buffer) throw new Error('Empty MP4');
  return target.buffer;
}
