'use client';

import { useEffect } from 'react';
import { Trouble } from '@/components/trouble';
import { useT } from '@/i18n/client';
import { rootMessages } from './root.messages';

/** Something threw before a page could render, outside any workspace shell (WP51). */
export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT(rootMessages);
  useEffect(() => {
    // The stack belongs in the console, where whoever is debugging will look; the page
    // says what happened in words.
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-screen bg-canvas">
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
    </main>
  );
}
