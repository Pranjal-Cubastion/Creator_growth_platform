import type { TargetPlatform } from '@cgp/contracts';
import { ArrowUpRightIcon, Badge, Card, CardBody, CardHeader, cx } from '@cgp/ui';
import { firstRun, homeDigest, type HomeDay } from '@cgp/core';
import Link from 'next/link';
import { FirstRun } from '@/components/first-run';
import { Screen } from '@/components/screen';
import { artStyle } from '@/lib/art';
import { STUDIO_KINDS } from '@/lib/studio-kinds';
import { listArt } from '@/server/art';
import { LANGUAGE_TAG } from '@/i18n/config';
import type { Translate } from '@/i18n/define';
import { getLocale, getT } from '@/i18n/server';
import { getDb } from '@/server/runtime';
import { requireWorkspace } from '@/server/session';
import { homeMessages } from './home.messages';

type HomeT = Translate<(typeof homeMessages)['en']>;

const NAMES: Record<TargetPlatform, string> = { instagram: 'Instagram', linkedin: 'LinkedIn' };

/** A day in the strip: what is on it, or a way to put something on it. */
function Day({
  day,
  base,
  timezone,
  t,
  tag,
}: {
  day: HomeDay;
  base: string;
  timezone: string;
  t: HomeT;
  tag: string;
}) {
  const clock = (iso: string) =>
    new Date(iso).toLocaleTimeString(tag, {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: timezone,
    });
  // An empty day is the primary action on this screen (S-04), so it is a link, not a gap.
  // Today goes without a time: its midnight has gone, and the composer would refuse a slot in
  // the past, so its own default of an hour from now is the useful answer.
  const href =
    day.posts.length > 0
      ? `${base}/calendar`
      : day.isToday
        ? `${base}/compose`
        : `${base}/compose?at=${encodeURIComponent(day.startsAt)}`;
  return (
    <li>
      <Link
        href={href}
        className={cx(
          'flex h-full flex-col items-center gap-1 rounded-xl py-3 ring-1 ring-transparent',
          'transition-colors duration-base ease-standard hover:ring-white/30',
          // Today inverts: white on near-black. The rest are ink on orange, because white on
          // #ff5a1f measures 3.12:1 and the rule is 4.5 (WP49). The hover ring sits outside
          // both backgrounds, so it never touches a pair WP49 already measured.
          day.isToday
            ? 'bg-black/80 text-white hover:bg-black/70'
            : 'bg-black/10 hover:bg-black/20',
        )}
        title={
          day.posts.length === 0
            ? t('dayEmptyTitle')
            : day.posts
              .map((post) => `${clock(post.at)} ${post.text || t('noCaption')}`)
              .join(String.fromCharCode(10))
        }
      >
        <span className={cx('text-xs', day.isToday ? 'text-white/80' : 'text-black/85')}>
          {new Date(day.startsAt).toLocaleDateString(tag, { weekday: 'short', timeZone: timezone })}
        </span>
        <span className="text-lg font-semibold font-mono tabular-nums">{day.day}</span>
        {day.posts.length === 0 ? (
          <span
            className={cx('mt-1 text-xs', day.isToday ? 'text-white/70' : 'text-black/80')}
            aria-label={t('nothingPlanned')}
          >
            +
          </span>
        ) : (
          <span className="mt-1 flex gap-0.5" aria-label={t('dayScheduled', { n: day.posts.length })}>
            {day.posts.slice(0, 3).map((post) => (
              <span
                key={post.id}
                className={cx('size-1.5 rounded-full', day.isToday ? 'bg-white' : 'bg-black/70')}
              />
            ))}
          </span>
        )}
      </Link>
    </li>
  );
}

export async function generateMetadata() {
  const t = await getT(homeMessages);
  return { title: t('metaTitle') };
}

export default async function HomePage({ params }: { params: Promise<{ workspaceId: string }> }) {
  const { workspaceId } = await params;
  const { workspace } = await requireWorkspace(workspaceId);
  const base = `/w/${workspace.id}`;
  const db = getDb();
  const art = listArt();
  const t = await getT(homeMessages);
  const tag = LANGUAGE_TAG[await getLocale()];
  const [digest, setup] = await Promise.all([
    homeDigest(db, workspaceId, workspace.timezone),
    firstRun(db, workspaceId),
  ]);

  return (
    <Screen title={t('title')} description={t('description')}>
      {/* Four steps rather than one banner (WP48): the profile was the only one Home ever
          mentioned, so a workspace could sit with no channel connected and nothing saying
          that was why nothing published. */}
      <FirstRun state={setup} base={base} workspaceId={workspaceId} />

      {/* What's on your mind today? (WP53) — the six real things the Studio can make, not a
          tool catalogue invented for the occasion: STUDIO_KINDS is the exact list Studio's
          own picker reads, so a card here and the card it opens never disagree. The art is
          the same mechanism Studio's picker already used — whatever the team has dropped
          into public/art (real generated images, never stock), gradient where there is
          none — so Home gained nothing make-believe to get this. */}
      <section aria-labelledby="studio-kinds-heading" className="flex flex-col gap-3">
        <h2 id="studio-kinds-heading" className="text-title font-display font-semibold text-ink">
          {t('kindsHeading')}
        </h2>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {STUDIO_KINDS.map((k, i) => (
            <li key={k.key}>
              <Link
                href={`${base}/studio?kind=${k.key}`}
                title={t(`kind_${k.key}_hint` as 'kind_script_hint')}
                style={artStyle(i, art)}
                className="group relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-2xl border border-line/80 p-3 ring-1 ring-transparent transition-colors duration-base ease-standard hover:border-accent/60 hover:ring-accent/30"
              >
                {/* Keeps the label readable on any art, same scrim Studio's own tiles use. */}
                <span
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
                />
                <span className="relative flex items-center gap-1.5 text-body font-medium text-white">
                  <k.Icon width={16} height={16} aria-hidden />
                  {t(`kind_${k.key}_label` as 'kind_script_label')}
                </span>
                <span className="relative text-caption leading-4 text-white/75">
                  {t(`kind_${k.key}_hint` as 'kind_script_hint')}
                </span>
                {/* The arrow the reference uses on hover — colour only, no movement, no
                    scale: both are ruled out for hover states (docs/ui-overhaul.md §8). */}
                <ArrowUpRightIcon
                  aria-hidden
                  className="absolute right-3 top-3 text-white/0 transition-colors duration-base ease-standard group-hover:text-white/80"
                />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        {/* A touch more presence than a plain Card: the ring sits outside the border, the
            glow outside the box, so neither one touches a background a letter sits on.
            `!shadow-floating` because Card's own `shadow-raised` sets the same property and
            `cx` is a plain joiner with no Tailwind-merge — without `!` the two utilities race
            on generated-CSS order (alphabetical: "raised" sorts after "floating" and wins)
            rather than on the order the classes are written in. */}
        <Card className="!shadow-floating ring-1 ring-accent/10">
          <CardHeader title={t('balance')} note={t('balanceNote')} />
          <CardBody className="flex flex-col gap-4">
            <p className="text-4xl font-semibold tracking-tight font-mono tabular-nums text-ink">
              {workspace.creditBalance.toLocaleString(tag)}
              <span className="ml-2 text-base font-normal text-muted">{t('creditsUnit')}</span>
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Tile
                label={t('credits')}
                value={workspace.creditBalance.toLocaleString(tag)}
                accent="bg-accent"
              />
              <Tile
                label={t('videoSeconds')}
                value={workspace.videoSecondsBalance.toLocaleString(tag)}
                accent="bg-hot"
              />
            </div>
          </CardBody>
        </Card>

        {/* Ink on orange, not white: #ff5a1f is bright enough that white body text measures
            2.47:1 against it, and the same ink is what every amber control already uses. The
            glow is an external drop-shadow, so it adds presence without touching the flat
            bg-hot the text sits on — nothing here can move a ratio WP49 already measured. */}
        <section className="relative overflow-hidden rounded-2xl border-2 border-cyan-400 bg-transparent p-5 text-white shadow-[0_0_20px_rgba(34,211,238,0.3),_inset_0_0_15px_rgba(34,211,238,0.15)]">
          {/* Neon Border Glow Effect */}
          <div className="pointer-events-none absolute inset-0 rounded-2xl border border-cyan-400 opacity-50 blur-[2px]" />

          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-medium text-cyan-300/80">{t('nextSevenDays')}</h2>
              <p className="mt-1 text-3xl font-semibold tracking-tight text-white drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">
                {digest.scheduled === 0
                  ? t('nothingScheduled')
                  : digest.scheduled === 1
                    ? t('postsScheduledOne')
                    : t('postsScheduled', { n: digest.scheduled })}
              </p>
              <p className="mt-1 max-w-md text-sm text-cyan-100/70">
                {digest.emptyDays === 0
                  ? t('everyDayFilled')
                  : digest.emptyDays === 1
                    ? t('emptyDaysOne')
                    : t('emptyDays', { n: digest.emptyDays })}
              </p>
            </div>
            <Link
              href={`${base}/calendar`}
              aria-label={t('openCalendar')}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-cyan-400/10 border border-cyan-400/30 text-cyan-300 transition duration-base ease-standard hover:bg-cyan-400/30 hover:text-white hover:shadow-[0_0_10px_rgba(34,211,238,0.5)]"
            >
              <ArrowUpRightIcon className="size-5" />
            </Link>
          </div>
          <ol className="mt-6 grid grid-cols-7 gap-1 sm:gap-2">
            {digest.days.map((day) => (
              <Day
                key={day.startsAt}
                day={day}
                base={base}
                timezone={workspace.timezone}
                t={t}
                tag={tag}
              />
            ))}
          </ol>
        </section>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader
            title={t('accountHealth')}
            action={
              <Link
                href={`${base}/accounts`}
                className="tap-target text-xs text-muted hover:text-ink"
              >
                {t('manage')}
              </Link>
            }
          />
          <CardBody>
            <ul className="flex flex-col gap-2">
              {digest.accounts.map((account) => (
                <li
                  key={account.platform}
                  className="flex items-center justify-between rounded-xl border border-line bg-raised px-4 py-3 transition-colors duration-base ease-standard hover:border-faint"
                >
                  <span className="min-w-0">
                    <span className="block text-sm text-ink">{NAMES[account.platform]}</span>
                    <span className="block truncate text-xs text-muted">
                      {account.connected
                        ? account.expiresInDays === null
                          ? account.displayName
                          : account.expiresInDays < 0
                            ? t('tokenExpired', { name: account.displayName ?? '' })
                            : t('daysLeft', { name: account.displayName ?? '', n: account.expiresInDays })
                        : t('connectFirst')}
                    </span>
                  </span>
                  {/* A state that needs doing something about is a link to the place it is
                      done; one that does not is a badge and nothing more (WP47). */}
                  {!account.connected || account.needsAttention ? (
                    <Link href={`${base}/accounts`}>
                      <Badge tone={account.connected ? 'bad' : 'neutral'}>
                        {account.connected ? t('needsAttention') : t('notConnected')}
                      </Badge>
                    </Link>
                  ) : (
                    <Badge tone="good">{t('connected')}</Badge>
                  )}
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={t('workspace')} />
          <CardBody className="grid grid-cols-2 gap-3">
            <Tile label={t('name')} value={workspace.name} />
            <Tile label={t('timezone')} value={workspace.timezone} />
          </CardBody>
        </Card>
      </div>
    </Screen>
  );
}

function Tile({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="rounded-xl border border-line bg-raised px-4 py-3">
      <p className="flex items-center gap-2 text-xs text-faint">
        {accent ? <span className={cx('h-3 w-0.5 rounded-full', accent)} aria-hidden /> : null}
        {label}
      </p>
      <p className="mt-1 truncate text-lg font-semibold font-mono tabular-nums text-ink">{value}</p>
    </div>
  );
}
