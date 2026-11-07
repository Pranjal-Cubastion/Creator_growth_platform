import { listTrendsView } from '@cgp/core';
import { Screen } from '@/components/screen';
import { getDb } from '@/server/runtime';
import { getT } from '@/i18n/server';
import { requireWorkspace } from '@/server/session';
import { TrendsView } from './trends-view';
import { trendsPageMessages } from './trends-view.messages';

export async function generateMetadata() {
  const t = await getT(trendsPageMessages);
  return { title: t('metaTitle') };
}

/** S-?? Trend Radar (WP61): what is rising right now, read once on arrival; the niche filter
 *  and bookmarking re-fetch from the client from here. */
export default async function TrendsPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  const { user } = await requireWorkspace(workspaceId);
  const initial = await listTrendsView(getDb(), workspaceId, user.id);
  const t = await getT(trendsPageMessages);

  return (
    <Screen title={t('title')} description={t('description')}>
      <TrendsView workspaceId={workspaceId} initial={initial} />
    </Screen>
  );
}
