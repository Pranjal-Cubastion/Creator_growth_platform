'use client';

import type { SyncAttempt, SyncView } from '@cgp/core';
import type { TargetPlatform } from '@cgp/contracts';
import { Avatar, Badge } from '@cgp/ui';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { useLanguageTag, useT } from '@/i18n/client';
import type { Translate } from '@/i18n/define';
import { postStatusMessages, STATUS_BADGE } from '@/lib/post-status';
import { syncCentreMessages } from './sync-centre.messages';

type T = Translate<typeof syncCentreMessages.en>;

// Sync centre (S-20, WP35): what is publishing, what just tried, and what the platform said
// about it in its own words.

const NAMES: Record<TargetPlatform, string> = { instagram: 'Instagram', linkedin: 'LinkedIn' };
const RING: Record<TargetPlatform, string> = {
  instagram: 'bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]',
  linkedin: 'bg-[#0a66c2]',
};

/** What a person should do about each status that is waiting on one. */
const WHAT_TO_DO: Partial<Record<SyncAttempt['status'], keyof typeof syncCentreMessages.en>> = {
  reauth_required: 'adviceReauth',
  needs_verification: 'adviceVerify',
  failed: 'adviceFailed',
};

function when(iso: string, tag: string) {
  const at = new Date(iso);
  return at.toLocaleString(tag, {
    day: 'numeric',
    month: 'short',
    // Only when it is not this year: without it, a time twelve months away reads as today.
    ...(at.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }),
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** "in 4 minutes" for something close, a clock time for anything further out. */
function untilText(iso: string, t: T, tag: string) {
  const seconds = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
  if (seconds <= 0) return t('anyMoment');
  if (seconds < 90) return t('inSeconds', { n: seconds });
  if (seconds < 3600) return t('inMinutes', { n: Math.round(seconds / 60) });
  return t('atTime', { time: when(iso, tag) });
}

function Attempt({ attempt }: { attempt: SyncAttempt }) {
  const t = useT(syncCentreMessages);
  const tag = useLanguageTag();
  const statusT = useT(postStatusMessages);
  const adviceKey = WHAT_TO_DO[attempt.status];
  const advice = adviceKey ? t(adviceKey) : null;
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-start gap-3">
        <Avatar name={attempt.account} ring={RING[attempt.platform]} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-sm font-medium text-ink">{attempt.account}</span>
            <span className="text-xs text-muted">{NAMES[attempt.platform]}</span>
            <Badge tone={STATUS_BADGE[attempt.status]} className="ml-auto">
              {statusT(attempt.status)}
            </Badge>
          </div>
          <p className="mt-1 line-clamp-2 text-sm text-muted" title={attempt.text}>
            {attempt.text || t('noCaption')}
          </p>
        </div>
      </div>

      {attempt.error ? (
        <div className="rounded-xl border border-bad/30 bg-bad/5 p-3">
          <div className="flex items-center gap-2">
            <code className="rounded bg-raised px-1.5 py-0.5 text-[11px] text-ink">
              {attempt.error.code}
            </code>
            <span className="text-[11px] uppercase tracking-wide text-muted">
              {attempt.error.category}
            </span>
          </div>
          {/* Verbatim (plan section 15). Whatever the platform said, however it said it. */}
          <p className="mt-2 whitespace-pre-wrap break-words font-mono text-xs leading-5 text-ink">
            {attempt.error.message}
          </p>
        </div>
      ) : null}

      {advice ? <p className="text-xs leading-5 text-muted">{advice}</p> : null}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
        {/* Only worth saying once something has been retried: "attempt 1 of 5" on a post that
            went out first time is noise. */}
        {attempt.attempt > 1 ? (
          <span>
            {t('attemptOf', {
              n: Math.min(attempt.attempt, attempt.maxAttempts),
              max: attempt.maxAttempts,
            })}
          </span>
        ) : null}
        <span title={new Date(attempt.updatedAt).toISOString()}>
          {t('lastTried', { time: when(attempt.updatedAt, tag) })}
        </span>
        {attempt.nextAttemptAt ? (
          <span className="text-hot">
            {t('tryingAgain', { when: untilText(attempt.nextAttemptAt, t, tag) })}
          </span>
        ) : null}
        {attempt.permalink ? (
          <a
            href={attempt.permalink}
            target="_blank"
            rel="noreferrer noopener"
            className="tap-target ml-auto text-accent hover:underline"
          >
            {t('viewPost')}
          </a>
        ) : null}
      </div>
    </article>
  );
}

function Group({
  title,
  hint,
  attempts,
}: {
  title: string;
  hint: string;
  attempts: SyncAttempt[];
}): ReactNode {
  if (attempts.length === 0) return null;
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-sm font-medium uppercase tracking-wide text-muted">
          {title} · {attempts.length}
        </h2>
        <p className="mt-0.5 text-xs text-muted">{hint}</p>
      </div>
      {attempts.map((attempt) => (
        <Attempt key={attempt.targetId} attempt={attempt} />
      ))}
    </section>
  );
}

export function SyncCentre({ workspaceId }: { workspaceId: string }) {
  const [sync, setSync] = useState<SyncView | null>(null);
  const [failed, setFailed] = useState(false);
  const t = useT(syncCentreMessages);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = async () => {
      const response = await fetch(`/api/w/${workspaceId}/sync`).catch(() => null);
      if (stopped) return;
      if (!response?.ok) {
        setFailed(true);
        return;
      }
      const body = (await response.json()) as { sync: SyncView };
      if (stopped) return;
      setFailed(false);
      setSync(body.sync);
      // Something in flight is worth watching closely; a quiet workspace is not.
      timer = setTimeout(() => void run(), body.sync.inFlight.length > 0 ? 5_000 : 30_000);
    };
    void run();
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
    };
  }, [workspaceId]);

  const nothing =
    sync !== null &&
    sync.stuck.length === 0 &&
    sync.inFlight.length === 0 &&
    sync.recent.length === 0;

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-title font-display font-semibold text-ink">{t('title')}</h1>
          <p className="mt-1 text-sm text-muted">
            {t('subtitle')}
          </p>
        </div>
        <span className="text-xs text-muted" aria-live="polite">
          {failed ? t('couldNotLoad') : sync === null ? t('loading') : t('live')}
        </span>
      </header>

      {sync === null ? (
        <div className="h-40 animate-pulse rounded-2xl border border-line bg-surface" />
      ) : nothing ? (
        <div className="rounded-2xl border border-line bg-surface px-6 py-10 text-center">
          <p className="text-sm text-ink">{t('nothingYet')}</p>
          <Link
            href={`/w/${workspaceId}/compose`}
            className="mt-4 inline-flex h-11 items-center rounded-xl bg-accent px-5 text-sm font-medium text-accent-ink transition hover:opacity-90"
          >
            {t('writePost')}
          </Link>
        </div>
      ) : (
        <>
          <Group
            title={t('needsYou')}
            hint={t('needsYouHint')}
            attempts={sync.stuck}
          />
          <Group
            title={t('inFlight')}
            hint={t('inFlightHint')}
            attempts={sync.inFlight}
          />
          <Group title={t('recent')} hint={t('recentHint')} attempts={sync.recent} />
        </>
      )}
    </div>
  );
}
