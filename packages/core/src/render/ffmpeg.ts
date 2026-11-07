import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

// The one place ffmpeg is run (plan section 4.6). Arguments are passed as a list, never a
// shell string, so a filename with a space or a quote in it cannot become another argument.

const run = promisify(execFile);

/** A render is minutes of work; past this something is wrong and the job should end. */
export const RENDER_TIMEOUT_MS = 10 * 60_000;

/** ffmpeg writes everything to stderr, including progress, so only the tail is worth keeping. */
const KEPT_ERROR_LINES = 12;

export class RenderFailed extends Error {
  override readonly name = 'RenderFailed';
  constructor(
    readonly step: string,
    detail: string,
  ) {
    super(`ffmpeg could not ${step}: ${detail}`);
  }
}

export interface FfmpegOptions {
  /** The binary, from FFMPEG_PATH. A bare name is looked up on PATH. */
  bin: string;
  timeoutMs?: number;
  /**
   * x264's speed against size. `medium` is the default a delivered reel deserves; tests pass
   * `ultrafast`, because they are checking the graph rather than the compression.
   */
  preset?: string;
}

function tail(text: string): string {
  return text.trim().split('\n').slice(-KEPT_ERROR_LINES).join('\n');
}

/**
 * Runs one ffmpeg command. `-nostdin` because a worker has no console to answer prompts with,
 * and `-y` because every output here is a fresh temporary file.
 */
export async function ffmpeg(
  options: FfmpegOptions,
  step: string,
  args: string[],
  /** Where to run, so a filter can name a file without a Windows path inside a filtergraph. */
  cwd?: string,
): Promise<string> {
  try {
    const { stderr } = await run(options.bin, ['-hide_banner', '-nostdin', '-y', ...args], {
      timeout: options.timeoutMs ?? RENDER_TIMEOUT_MS,
      maxBuffer: 16 * 1024 * 1024,
      windowsHide: true,
      ...(cwd ? { cwd } : {}),
    });
    return stderr;
  } catch (err) {
    // `??` alone would keep an empty `stderr` string (the process was killed before writing
    // anything — a timeout or a spawn failure, not ffmpeg reporting a real reason) instead of
    // falling through to the actual error message, which is the only useful detail in that case.
    const info = err as {
      stderr?: string;
      message?: string;
      code?: string | number;
      signal?: string;
      killed?: boolean;
    };
    const base = info.stderr || info.message || String(err);
    // A timeout or a killed process can leave both `stderr` and `message` empty — the exit
    // code/signal are the only thing left to tell a hung spawn from ffmpeg itself failing.
    const flags = [
      info.killed ? 'killed' : undefined,
      info.signal ? `signal=${info.signal}` : undefined,
      info.code !== undefined ? `code=${info.code}` : undefined,
    ].filter(Boolean);
    const detail = [base.trim(), ...flags].filter(Boolean).join(' ') || 'no detail from the process';
    throw new RenderFailed(step, tail(detail));
  }
}

/** Whether the configured ffmpeg exists and can run, checked once before a render starts. */
export async function ffmpegAvailable(options: FfmpegOptions): Promise<boolean> {
  try {
    await run(options.bin, ['-version'], { timeout: 10_000, windowsHide: true });
    return true;
  } catch {
    return false;
  }
}

/**
 * Whether a file has an audio stream at all — a scene clip carrying its own baked-in audio
 * (Omni) and a silent one (Veo, or a creator's own upload) cannot be concatenated with the same
 * filtergraph, since referencing a stream a file does not have fails ffmpeg outright. Checked
 * once per scene before the audio graph is built, not assumed.
 *
 * Reads it off `ffmpeg` itself (`-i` with no output prints the stream list to stderr) rather
 * than shelling out to a separate `ffprobe` binary: ffprobe isn't guaranteed to be installed
 * alongside ffmpeg (a hand-placed `FFMPEG_PATH` binary, as opposed to a full official build or
 * the Debian package, may not include it) — a missing ffprobe used to make this silently return
 * false for every scene, which re-encoded real audio as `anullsrc` silence across the whole
 * reel. ffmpeg itself is already required for every other render step, so this adds no new
 * dependency.
 */
export async function hasAudioStream(options: FfmpegOptions, file: string): Promise<boolean> {
  try {
    await run(options.bin, ['-hide_banner', '-nostdin', '-i', file], {
      timeout: 10_000,
      windowsHide: true,
    });
    // `-i` with no output always "fails" (nothing was written) — the stream list is on stderr.
    return false;
  } catch (err) {
    const stderr = (err as { stderr?: string }).stderr ?? '';
    return /Stream #\d+:\d+.*Audio:/.test(stderr);
  }
}
