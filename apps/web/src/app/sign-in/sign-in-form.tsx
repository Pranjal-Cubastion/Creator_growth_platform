'use client';

import { Button, Field, Input, MailIcon } from '@cgp/ui';
import { useState, type FormEvent } from 'react';
import { useT } from '@/i18n/client';
import { authClient } from '@/lib/auth-client';
import { signInFormMessages } from './sign-in-form.messages';

type Mode = 'magic' | 'login' | 'signup';

type State =
  | { status: 'idle' | 'sending' }
  | { status: 'sent'; email: string }
  | { status: 'error'; message: string };

const TABS: Array<{ mode: Mode; label: keyof typeof signInFormMessages.en }> = [
  { mode: 'login', label: 'tabLogin' },
  { mode: 'signup', label: 'tabSignup' },
  { mode: 'magic', label: 'tabMagic' },
];

export function SignInForm() {
  const t = useT(signInFormMessages);
  const [mode, setMode] = useState<Mode>('login');
  const [state, setState] = useState<State>({ status: 'idle' });

  function switchMode(next: Mode) {
    setMode(next);
    setState({ status: 'idle' });
  }

  async function onSubmitMagicLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get('email');
    if (typeof email !== 'string' || email.length === 0) return;

    setState({ status: 'sending' });
    const { error } = await authClient.signIn.magicLink({ email, callbackURL: '/' });
    setState(
      error
        ? {
            status: 'error',
            // Anyone can sign up (A12), so a failure here is the mail not going, not the
            // address being unknown.
            message: t('magicFailed'),
          }
        : { status: 'sent', email },
    );
  }

  async function onSubmitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = data.get('email');
    const password = data.get('password');
    if (typeof email !== 'string' || typeof password !== 'string') return;

    setState({ status: 'sending' });
    const { error } =
      mode === 'signup'
        ? await authClient.signUp.email({
            email,
            password,
            name: (data.get('name') as string) || email.split('@')[0] || email,
            callbackURL: '/',
          })
        : await authClient.signIn.email({ email, password, callbackURL: '/' });
    if (error) {
      setState({ status: 'error', message: error.message ?? t('genericFailed') });
      return;
    }
    window.location.href = '/';
  }

  if (state.status === 'sent') {
    return (
      <div className="rounded-2xl border border-line bg-raised p-5">
        <span className="grid size-10 place-items-center rounded-full bg-accent/15 text-accent">
          <MailIcon />
        </span>
        <p className="mt-4 font-medium text-ink">{t('checkEmail')}</p>
        <p className="mt-1 text-sm text-muted">
          {t('sentBefore')} <span className="text-ink">{state.email}</span>
          {t('sentAfter')}
        </p>
        <Button variant="quiet" className="-ml-3 mt-3" onClick={() => switchMode('login')}>
          {t('differentMethod')}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex gap-1 rounded-xl border border-line bg-raised p-1">
        {TABS.map((tab) => (
          <button
            key={tab.mode}
            type="button"
            onClick={() => switchMode(tab.mode)}
            className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              mode === tab.mode ? 'bg-accent/15 text-accent' : 'text-muted hover:text-ink'
            }`}
          >
            {t(tab.label)}
          </button>
        ))}
      </div>

      {mode === 'magic' ? (
        <form
          onSubmit={(event) => {
            void onSubmitMagicLink(event);
          }}
          className="flex flex-col gap-4"
        >
          <Field label={t('email')} htmlFor="email" hideLabel>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder={t('emailPlaceholder')}
              icon={<MailIcon />}
            />
          </Field>
          {state.status === 'error' ? <p className="text-sm text-bad">{state.message}</p> : null}
          <Button type="submit" disabled={state.status === 'sending'} className="mt-2 w-full">
            {state.status === 'sending' ? t('sendingLink') : t('sendLink')}
          </Button>
          <p className="mt-2 text-center text-xs text-faint">
            {t('newHere')}
          </p>
        </form>
      ) : (
        <form
          onSubmit={(event) => {
            void onSubmitPassword(event);
          }}
          className="flex flex-col gap-4"
        >
          {mode === 'signup' ? (
            <Field label={t('name')} htmlFor="name" hideLabel>
              <Input id="name" name="name" type="text" autoComplete="name" placeholder={t('namePlaceholder')} />
            </Field>
          ) : null}
          <Field label={t('email')} htmlFor="email" hideLabel>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder={t('emailPlaceholder')}
              icon={<MailIcon />}
            />
          </Field>
          <Field label={t('password')} htmlFor="password" hideLabel>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              required
              minLength={mode === 'signup' ? 8 : undefined}
              placeholder={mode === 'signup' ? t('passwordNewPlaceholder') : t('passwordPlaceholder')}
            />
          </Field>
          {state.status === 'error' ? <p className="text-sm text-bad">{state.message}</p> : null}
          <Button type="submit" disabled={state.status === 'sending'} className="mt-2 w-full">
            {state.status === 'sending'
              ? mode === 'signup'
                ? t('creatingAccount')
                : t('loggingIn')
              : mode === 'signup'
                ? t('createAccount')
                : t('logIn')}
          </Button>
        </form>
      )}
    </div>
  );
}
