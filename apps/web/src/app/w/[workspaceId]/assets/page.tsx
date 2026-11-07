import { Screen } from '@/components/screen';
import { getT } from '@/i18n/server';
import { requireWorkspace } from '@/server/session';
import { AssetsGallery } from './assets-gallery';
import { assetsPageMessages } from './assets-gallery.messages';

export async function generateMetadata() {
  const t = await getT(assetsPageMessages);
  return { title: t('metaTitle') };
}

/** Assets (WP64 reskin): the workspace's own library of generations, newest first, in a
 *  Pinterest-style feed — the same tiles Studio's canvas shows, as a destination of its own. */
export default async function AssetsPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  await requireWorkspace(workspaceId);
  const t = await getT(assetsPageMessages);

  return (
    <Screen title={t('title')} description={t('description')}>
      <AssetsGallery workspaceId={workspaceId} />
    </Screen>
  );
}
