import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { MediaBytes } from '@cgp/contracts';
import { ffmpeg, type FfmpegOptions } from './ffmpeg';

/**
 * Stills taken out of a clip, so it can be moderated (plan section 6: text, image and sampled
 * frames). An image checker takes images; handing it an MP4 fails, which fails the job closed,
 * which is how every video job died until this existed.
 */

/** Where in the clip the frames come from, as fractions of its length. */
const SAMPLE_AT = [0.1, 0.5, 0.9];

/** A clip this already paid to generate shouldn't be thrown away over one slow subprocess spawn
 *  (CPU contention, antivirus scanning a freshly-written temp file, and the like show up as the
 *  child process being killed before it writes anything, not as ffmpeg itself reporting a real
 *  decode error) — tried a couple more times, each a little further apart, before the frame is
 *  given up on. */
const RETRY_DELAYS_MS = [500, 1500];

async function withRetry<T>(attempt: () => Promise<T>): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i <= RETRY_DELAYS_MS.length; i++) {
    try {
      return await attempt();
    } catch (err) {
      lastErr = err;
      const delay = RETRY_DELAYS_MS[i];
      if (delay !== undefined) await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastErr;
}

export async function sampleFrames(
  options: FfmpegOptions,
  clip: Uint8Array,
  durationSeconds: number,
): Promise<MediaBytes[]> {
  const dir = await mkdtemp(join(tmpdir(), 'cgp-frames-'));
  try {
    const source = join(dir, 'clip.mp4');
    await writeFile(source, clip);
    const frames: MediaBytes[] = [];
    for (const [index, at] of SAMPLE_AT.entries()) {
      const file = join(dir, `frame-${index}.jpg`);
      // Seeking before the input is the fast path: ffmpeg jumps rather than decoding to there.
      await withRetry(() =>
        ffmpeg(options, 'take a frame from the clip', [
          '-ss',
          (Math.max(durationSeconds, 1) * at).toFixed(2),
          '-i',
          source,
          '-frames:v',
          '1',
          '-q:v',
          '4',
          file,
        ]),
      );
      frames.push({ data: new Uint8Array(await readFile(file)), mimeType: 'image/jpeg' });
    }
    return frames;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

/**
 * The still a clip ends on, so the next scene in a sequence can be given it as a reference and
 * carry on from where this one left off (WP71) — the same "last frame feeds the next shot"
 * mechanism Google Flow's own Scenebuilder/Extend uses.
 */
export async function lastFrame(
  options: FfmpegOptions,
  clip: Uint8Array,
  durationSeconds: number,
): Promise<MediaBytes> {
  const dir = await mkdtemp(join(tmpdir(), 'cgp-lastframe-'));
  try {
    const source = join(dir, 'clip.mp4');
    await writeFile(source, clip);
    const file = join(dir, 'frame.jpg');
    // A hair before the true end: seeking to the exact last timestamp can land past the last
    // decodable frame on some encodes.
    const at = Math.max(durationSeconds - 0.15, 0);
    await withRetry(() =>
      ffmpeg(options, 'take the last frame from the clip', [
        '-ss',
        at.toFixed(2),
        '-i',
        source,
        '-frames:v',
        '1',
        '-q:v',
        '4',
        file,
      ]),
    );
    return { data: new Uint8Array(await readFile(file)), mimeType: 'image/jpeg' };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
