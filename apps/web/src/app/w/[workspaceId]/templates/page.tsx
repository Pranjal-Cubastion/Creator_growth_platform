import { EmptyState, TemplateIcon } from '@cgp/ui';
import { Screen } from '@/components/screen';
import { getT } from '@/i18n/server';
import { requireWorkspace } from '@/server/session';
import { templatesMessages } from './templates.messages';

export async function generateMetadata() {
  const t = await getT(templatesMessages);
  return { title: t('metaTitle') };
}

/** Templates: its own rail stop now, ahead of the library it will hold — Studio's existing
 *  per-generator template picker is the real thing today; this page is where adding, browsing
 *  and managing templates directly will live once that's built. */
export default async function TemplatesPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  await requireWorkspace(workspaceId);
  const t = await getT(templatesMessages);

  return (
    <Screen title={t('title')} description={t('description')}>
      <div className="rounded-2xl border border-line bg-surface">
        <EmptyState
          title={t('comingSoon')}
          description={t('comingSoonDescription')}
          action={
            <span className="flex items-center gap-1.5 text-sm text-faint">
              <TemplateIcon width={16} height={16} aria-hidden />
              {t('library')}
            </span>
          }
        />
      </div>
    </Screen>
  );
}
