import { AuthFrame } from '@/components/auth-frame';
import { getT } from '@/i18n/server';
import { requireUser } from '@/server/session';
import { setupMessages } from './setup.messages';
import { SetupForm } from './setup-form';

export async function generateMetadata() {
  const t = await getT(setupMessages);
  return { title: t('metaTitle') };
}

/** See the comment on the root page: a route with no dynamic segment must say this itself. */
export const dynamic = 'force-dynamic';

/** S-02: establish the tenant. Who the workspace is for comes later, in onboarding. */
export default async function SetupPage() {
  const user = await requireUser();
  const t = await getT(setupMessages);
  return (
    <AuthFrame>
      <h1 className="text-display font-display font-semibold text-ink">{t('title')}</h1>
      <p className="mt-2 text-sm text-muted">
        {t('signedInAs')} <span className="text-ink">{user.email}</span>
        {t('holds')}
      </p>
      <div className="mt-8">
        <SetupForm />
      </div>
    </AuthFrame>
  );
}
