import { Card, CardBody, CardHeader } from '@cgp/ui';
import { Screen } from '@/components/screen';
import { getT } from '@/i18n/server';
import { requireWorkspace } from '@/server/session';
import { settingsMessages } from './settings.messages';

export async function generateMetadata() {
  const t = await getT(settingsMessages);
  return { title: t('metaTitle') };
}

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  const { workspace, membership, user } = await requireWorkspace(workspaceId);

  const t = await getT(settingsMessages);

  const rows = [
    [t('workspace'), workspace.name],
    [t('timezone'), workspace.timezone],
    [t('yourRole'), t(`role_${membership.role}`)],
    [t('signedInAs'), user.email],
  ];

  return (
    <Screen title={t('title')}>
      <Card>
        <CardHeader title={t('workspace')} />
        <CardBody>
          <dl className="grid gap-3 sm:grid-cols-2">
            {rows.map(([label, value]) => (
              <div key={label} className="rounded-xl border border-line bg-raised px-4 py-3">
                <dt className="text-xs text-faint">{label}</dt>
                <dd className="mt-1 truncate text-sm text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </CardBody>
      </Card>
    </Screen>
  );
}
