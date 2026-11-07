'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { DEFAULT_LOCALE, LANGUAGE_TAG, type Locale } from './config';
import { translator, type Messages, type Translate } from './define';

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

/** Set once, by the root layout, from the reader's cookie. */
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

/** The Intl tag for the current language, for dates and numbers: `toLocaleDateString(tag)`. */
export function useLanguageTag(): string {
  return LANGUAGE_TAG[useLocale()];
}

/** `t` for a client component: `const t = useT(storyboardMessages)`. */
export function useT<E extends Record<string, string>>(messages: Messages<E>): Translate<E> {
  const locale = useLocale();
  return useMemo(() => translator(messages, locale), [messages, locale]);
}
