import type { TargetPlatform } from '@cgp/contracts';
import { insights, type InsightPost } from '@cgp/core';
import { parseEncryptionKey, decryptSecret } from '@cgp/config';
import { Badge, Card, CardHeader, EmptyState, type BadgeTone } from '@cgp/ui';
import { Screen } from '@/components/screen';
import { LANGUAGE_TAG } from '@/i18n/config';
import { getLocale, getT } from '@/i18n/server';
import { getDb, getEnv, getLogger } from '@/server/runtime';
import { getProviders } from '@/server/providers';
import { requireWorkspace } from '@/server/session';
import { insightsMessages } from './insights.messages';

type InsightsKey = keyof (typeof insightsMessages)['en'] & string;

const NAMES: Record<TargetPlatform, string> = { instagram: 'Instagram', linkedin: 'LinkedIn' };

/** What each platform will and will not report, so a blank column is explained, not mysterious. */
const REPORTS: Record<TargetPlatform, InsightsKey> = {
  instagram: 'reportsInstagram',
  linkedin: 'reportsLinkedin',
};

const STANDING: Record<
  NonNullable<InsightPost['standing']>,
  { label: InsightsKey; tone: BadgeTone }
> = {
  above: { label: 'standingAbove', tone: 'good' },
  typical: { label: 'standingTypical', tone: 'neutral' },
  below: { label: 'standingBelow', tone: 'warn' },
};

function Metric({
  label,
  value,
  tag,
}: {
  label: string;
  value: number | undefined;
  tag: string;
}) {
  // An absent number is absent, never a zero: the platform did not say, which is not "none".
  return (
    <div className="min-w-16">
      <p className="text-xs text-faint">{label}</p>
      <p className="text-base font-semibold font-mono tabular-nums text-ink">
        {typeof value === 'number' ? value.toLocaleString(tag) : '—'}
      </p>
    </div>
  );
}

/**
 * S-21, Insights. Thin and real (plan section 3): the numbers are fetched from the platforms
 * when this page opens, and nothing is estimated. A post ranks against this workspace's own
 * median rather than against anyone else's account.
 */
export async function generateMetadata() {
  const t = await getT(insightsMessages);
  return { title: t('metaTitle') };
}

export default async function InsightsPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  await requireWorkspace(workspaceId);
  const t = await getT(insightsMessages);
  const tag = LANGUAGE_TAG[await getLocale()];
  const env = getEnv();
  const providers = getProviders();

  const tokenKey = env.TOKEN_ENCRYPTION_KEY;
  const view = tokenKey
    ? await insights(
        {
          db: getDb(),
          publishers: providers.publishers,
          decryptToken: (ciphertext) => decryptSecret(parseEncryptionKey(tokenKey), ciphertext),
          log: getLogger(),
        },
        workspaceId,
      )
    : { posts: [], baselines: [], silent: [] };

  return (
    <Screen
      title={t('title')}
      description={t('description')}
    >
      <Card>
        <CardHeader
          title={t('publishedPosts')}
          note={t('publishedPostsNote')}
        />
        {view.posts.length === 0 ? (
          <EmptyState
            title={t('emptyTitle')}
            description={t('emptyDescription')}
          />
        ) : (
          <ul className="flex flex-col gap-3 px-5 py-5">
            {view.posts.map((post) => (
              <li
                key={post.targetId}
                className="flex flex-col gap-3 rounded-xl border border-line bg-raised px-4 py-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted">
                      {NAMES[post.platform]} · {post.account}
                      {post.publishedAt
                        ? ` · ${new Date(post.publishedAt).toLocaleDateString(tag, {
                            day: 'numeric',
                            month: 'short',
                          })}`
                        : ''}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-ink">
                      {post.text || t('noCaption')}
                    </p>
                  </div>
                  {post.standing ? (
                    <Badge tone={STANDING[post.standing].tone}>
                      {t(STANDING[post.standing].label)}
                    </Badge>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-5">
                  <Metric label={t('reach')} value={post.metrics.reach} tag={tag} />
                  <Metric label={t('views')} value={post.metrics.views} tag={tag} />
                  <Metric label={t('likes')} value={post.metrics.likes} tag={tag} />
                  <Metric label={t('comments')} value={post.metrics.comments} tag={tag} />
                  <Metric label={t('saves')} value={post.metrics.saves} tag={tag} />
                  <Metric label={t('shares')} value={post.metrics.shares} tag={tag} />
                  {post.permalink ? (
                    <a
                      href={post.permalink}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="tap-target ml-auto self-end text-xs text-accent hover:underline"
                    >
                      {t('viewPost')}
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {view.baselines.length > 0 ? (
        <Card>
          <CardHeader
            title={t('baseline')}
            note={t('baselineNote')}
          />
          <div className="flex flex-col gap-2 px-5 py-5">
            {view.baselines.map((baseline) => (
              <p key={baseline.platform} className="text-sm text-muted">
                <span className="text-ink">{NAMES[baseline.platform]}</span>:{' '}
                {baseline.posts === 0
                  ? t('baselineNone')
                  : baseline.posts === 1
                    ? t('baselineOne')
                    : t('baselineMedian', {
                        median: baseline.median.toLocaleString(tag),
                        n: baseline.posts,
                      })}{' '}
                <span className="text-faint">{t(REPORTS[baseline.platform])}</span>
              </p>
            ))}
          </div>
        </Card>
      ) : null}
    </Screen>
  );
}
