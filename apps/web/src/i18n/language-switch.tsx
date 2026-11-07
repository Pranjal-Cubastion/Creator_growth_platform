'use client';

import { cx } from '@cgp/ui';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { setLocale } from './actions';
import { useLocale } from './client';
import { LOCALE_LABEL, LOCALES } from './config';

/** EN | 中文. Saves the choice, then re-renders the page in place — no navigation. */
export function LanguageSwitch({ className }: { className?: string }) {
  const current = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div
      role="radiogroup"
      aria-label="Language / 语言"
      className={cx(
        'inline-flex items-center rounded-full border border-line bg-canvas p-0.5 text-[11px]',
        pending && 'opacity-60',
        className,
      )}
    >
      {LOCALES.map((locale) => (
        <button
          key={locale}
          type="button"
          role="radio"
          aria-checked={locale === current}
          disabled={pending}
          onClick={() => {
            if (locale === current) return;
            startTransition(async () => {
              await setLocale(locale);
              router.refresh();
            });
          }}
          className={cx(
            'rounded-full px-2.5 py-1 font-medium transition-colors',
            locale === current ? 'bg-raised text-ink' : 'text-muted hover:text-ink',
          )}
        >
          {LOCALE_LABEL[locale]}
        </button>
      ))}
    </div>
  );
}
