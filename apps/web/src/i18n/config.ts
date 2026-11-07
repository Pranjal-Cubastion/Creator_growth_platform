/** The languages the interface can be read in. Every user-facing string exists in each. */
export const LOCALES = ['en', 'zh'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

/** Where the reader's choice is remembered, so URLs stay the same in every language. */
export const LOCALE_COOKIE = 'cgp-locale';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/** The BCP 47 tag for `<html lang>` and for Intl date/number formatting. */
export const LANGUAGE_TAG: Record<Locale, string> = { en: 'en', zh: 'zh-CN' };

/** How each language names itself in the switch. */
export const LOCALE_LABEL: Record<Locale, string> = { en: 'EN', zh: '中文' };
