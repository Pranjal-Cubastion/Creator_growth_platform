import { Trouble } from '@/components/trouble';
import { getT } from '@/i18n/server';
import { rootMessages } from './root.messages';

export async function generateMetadata() {
  const t = await getT(rootMessages);
  return { title: t('notFoundMeta') };
}

export default async function NotFound() {
  const t = await getT(rootMessages);
  return (
    <main className="min-h-screen bg-canvas">
      <Trouble title={t('notFoundTitle')}>
        <p>
          {t('notFoundBody')}
        </p>
      </Trouble>
    </main>
  );
}
