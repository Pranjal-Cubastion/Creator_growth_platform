'use client';

import { useEffect } from 'react';
import { Trouble } from '@/components/trouble';
import { useT } from '@/i18n/client';
import { shellMessages } from './shell.messages';

/**
 * A screen inside the workspace threw (WP51). The shell around it stays, so the rail and the
 * balances still work and the person can simply go somewhere else.
 */
export default function WorkspaceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT(shellMessages);
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Trouble
      title={t('errorTitle')}
      action={
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 cursor-pointer items-center rounded-xl bg-accent px-5 text-body font-medium text-accent-ink transition duration-base ease-standard hover:opacity-90"
        >
          {t('retry')}
        </button>
      }
    >
      <p>
        {t('errorBody')}
      </p>
      {error.digest ? (
        <p className="mt-2 text-caption text-faint">{t('reference', { digest: error.digest })}</p>
      ) : null}
    </Trouble>
  );
}
