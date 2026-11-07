import { redirect } from 'next/navigation';
import { AuthFrame } from '@/components/auth-frame';
import { getT } from '@/i18n/server';
import { currentUser } from '@/server/session';
import { signInPageMessages } from './sign-in.messages';
import { SignInForm } from './sign-in-form';

export async function generateMetadata() {
  const t = await getT(signInPageMessages);
  return { title: t('metaTitle') };
}

/** See the comment on the root page: a route with no dynamic segment must say this itself. */
export const dynamic = 'force-dynamic';

export default async function SignInPage() {
  if (await currentUser()) redirect('/');
  const t = await getT(signInPageMessages);
  return (
    <AuthFrame>
      <h1 className="text-display font-display font-semibold text-ink">{t('title')}</h1>
      <p className="mt-2 text-sm text-muted">
        {t('subtitle')}
      </p>
      <div className="mt-8">
        <SignInForm />
      </div>
    </AuthFrame>
  );
}
