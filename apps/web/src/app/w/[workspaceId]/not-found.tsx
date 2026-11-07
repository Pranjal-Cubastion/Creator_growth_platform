import { Trouble } from '@/components/trouble';
import { getT } from '@/i18n/server';
import { shellMessages } from './shell.messages';

export async function generateMetadata() {
  const t = await getT(shellMessages);
  return { title: t('notFoundMeta') };
}

/** A workspace path that leads nowhere: a job, an output or a workspace that is not yours. */
export default async function WorkspaceNotFound() {
  const t = await getT(shellMessages);
  return (
    <Trouble title={t('notFoundTitle')}>
      <p>
        {t('notFoundBody')}
      </p>
    </Trouble>
  );
}
