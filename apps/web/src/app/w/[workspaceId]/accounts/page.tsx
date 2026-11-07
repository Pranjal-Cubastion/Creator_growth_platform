import type { TargetPlatform } from '@cgp/contracts';
import { listAccounts } from '@cgp/core';
import { findSharedDemoAccount } from '@cgp/db';
import { Badge, Card, CardHeader } from '@cgp/ui';
import { Screen } from '@/components/screen';
import { LANGUAGE_TAG } from '@/i18n/config';
import type { Translate } from '@/i18n/define';
import { getLocale, getT } from '@/i18n/server';
import { getDb, getEnv } from '@/server/runtime';
import { oauthApp } from '@/server/oauth';
import { requireWorkspace } from '@/server/session';
import { accountsMessages } from './accounts.messages';
import { connectDemoAccountAction } from './actions';

type AccountsKey = keyof (typeof accountsMessages)['en'] & string;
type AccountsT = Translate<(typeof accountsMessages)['en']>;

const NAMES: Record<TargetPlatform, string> = { instagram: 'Instagram', linkedin: 'LinkedIn' };

/**
 * What each connection can and cannot do, said plainly (S-03, S-19: "capability limits stated
 * honestly"). A creator finding out at publish time that their reel cannot go out is a worse
 * experience than reading it here.
 */
const LIMITS: Record<TargetPlatform, { can: AccountsKey; cannot: AccountsKey; needs: AccountsKey }> =
  {
    instagram: { can: 'instagramCan', cannot: 'instagramCannot', needs: 'instagramNeeds' },
    linkedin: { can: 'linkedinCan', cannot: 'linkedinCannot', needs: 'linkedinNeeds' },
  };

/** What the round trip left in the address bar, in words. */
const OUTCOMES: Record<string, { tone: 'good' | 'bad'; message: AccountsKey }> = {
  connected: { tone: 'good', message: 'outcomeConnected' },
  refused: { tone: 'bad', message: 'outcomeRefused' },
  bad_state: { tone: 'bad', message: 'outcomeBadState' },
  not_configured: { tone: 'bad', message: 'outcomeNotConfigured' },
  exchange_failed: { tone: 'bad', message: 'outcomeExchangeFailed' },
  demo_connected: { tone: 'good', message: 'outcomeDemoConnected' },
  demo_unavailable: { tone: 'bad', message: 'outcomeDemoUnavailable' },
};

function expiry(iso: string | null, t: AccountsT, tag: string): string {
  if (!iso) return t('expiryUnknown');
  const at = new Date(iso);
  const days = Math.round((at.getTime() - Date.now()) / 86_400_000);
  const when = at.toLocaleDateString(tag, { day: 'numeric', month: 'short', year: 'numeric' });
  return days < 0
    ? t('expired', { when })
    : days === 1
      ? t('expiresOne', { when })
      : t('expires', { when, n: days });
}

export async function generateMetadata() {
  const t = await getT(accountsMessages);
  return { title: t('metaTitle') };
}

export default async function AccountsPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceId: string }>;
  searchParams: Promise<{ connect?: string }>;
}) {
  const { workspaceId } = await params;
  const { connect } = await searchParams;
  await requireWorkspace(workspaceId);
  const t = await getT(accountsMessages);
  const tag = LANGUAGE_TAG[await getLocale()];
  const env = getEnv();
  const db = getDb();
  const demoSharing = env.DEMO_ACCOUNT_SHARING === 'on';
  const [accounts, demoInstagram, demoLinkedin] = await Promise.all([
    listAccounts(db, workspaceId),
    demoSharing ? findSharedDemoAccount(db, 'instagram') : undefined,
    demoSharing ? findSharedDemoAccount(db, 'linkedin') : undefined,
  ]);
  const outcome = connect ? OUTCOMES[connect] : undefined;

  const platforms = (Object.keys(NAMES) as TargetPlatform[]).map((platform) => ({
    platform,
    account: accounts.find((a) => a.platform === platform),
    configured: Boolean(oauthApp(env, platform)),
    // A shared demo account exists for this platform and this workspace is not already
    // using it under its own name (connecting it again would just re-copy the same row).
    demoAvailable:
      (platform === 'instagram' ? demoInstagram : demoLinkedin) !== undefined &&
      !accounts.some((a) => a.platform === platform && a.sharedDemo),
  }));

  return (
    <Screen title={t('title')} description={t('description')}>
      {outcome ? (
        <p
          className={
            outcome.tone === 'good'
              ? 'rounded-xl border border-good/40 bg-good/5 px-4 py-3 text-sm text-good'
              : 'rounded-xl border border-bad/40 bg-bad/5 px-4 py-3 text-sm text-bad'
          }
        >
          {t(outcome.message)}
        </p>
      ) : null}

      <Card>
        <CardHeader
          title={t('connections')}
          note={t('connectionsNote')}
        />
        <ul className="flex flex-col gap-3 px-5 py-5">
          {platforms.map(({ platform, account, configured, demoAvailable }) => (
            <li
              key={platform}
              className="flex flex-col gap-3 rounded-xl border border-line bg-raised px-4 py-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{NAMES[platform]}</p>
                  <p className="truncate text-xs text-faint">
                    {account ? account.displayName : t('notConnected')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {account ? (
                    <Badge tone={account.health === 'ok' ? 'good' : 'bad'}>
                      {account.health === 'ok' ? t('connected') : t('needsAttention')}
                    </Badge>
                  ) : null}
                  {account?.sharedDemo ? <Badge tone="warn">{t('teamDemoBadge')}</Badge> : null}
                  {configured ? (
                    // A plain link, not a fetch: the platform's consent screen is a place the
                    // browser goes, not something this page can do on anyone's behalf.
                    <a
                      href={`/api/w/${workspaceId}/accounts/connect/${platform}`}
                      className="inline-flex h-11 items-center rounded-xl bg-accent px-4 text-sm font-medium text-accent-ink transition hover:opacity-90"
                    >
                      {account ? t('reconnect') : t('connect', { platform: NAMES[platform] })}
                    </a>
                  ) : (
                    <span
                      className="rounded-xl border border-line px-4 py-2 text-sm text-muted"
                      title={t('noAppTitle', { prefix: platform.toUpperCase() })}
                    >
                      {t('noApp')}
                    </span>
                  )}
                  {demoAvailable ? (
                    // Same action either way, so a visitor who cannot complete real OAuth —
                    // both apps are still developer mode, so only the team's own test
                    // accounts can consent — has a second path to see a real post go out
                    // (WP52). A form, not a link: this is a same-site write, not a redirect
                    // to a platform's own consent screen.
                    <form action={connectDemoAccountAction.bind(null, workspaceId, platform)}>
                      <button
                        type="submit"
                        className="inline-flex h-11 cursor-pointer items-center rounded-xl border border-accent/50 px-4 text-sm font-medium text-ink transition hover:border-accent"
                      >
                        {t('useDemo')}
                      </button>
                    </form>
                  ) : null}
                </div>
              </div>

              {account?.sharedDemo ? (
                <p className="rounded-lg border border-hot/40 bg-hot/5 px-3 py-2 text-xs leading-5 text-ink">
                  {t('demoNoteBefore', { platform: NAMES[platform] })}
                  <strong>{t('demoNoteStrong')}</strong>
                  {t('demoNoteAfter')}
                </p>
              ) : null}

              {account ? (
                <p className="text-xs text-muted">
                  {expiry(account.tokenExpiresAt, t, tag)} {t('scopes')}{' '}
                  <span className="font-mono">
                    {account.scopes?.join(', ') || t('scopesUnknown')}
                  </span>
                </p>
              ) : null}

              {/* A list of what it can and cannot do, named as such, not bullets (WP51). */}
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs leading-5">
                <dt className="text-faint">{t('can')}</dt>
                <dd className="text-muted">{t(LIMITS[platform].can)}</dd>
                <dt className="text-faint">{t('cannot')}</dt>
                <dd className="text-muted">{t(LIMITS[platform].cannot)}</dd>
                <dt className="text-faint">{t('needs')}</dt>
                <dd className="text-muted">{t(LIMITS[platform].needs)}</dd>
              </dl>
            </li>
          ))}
        </ul>
      </Card>
    </Screen>
  );
}
