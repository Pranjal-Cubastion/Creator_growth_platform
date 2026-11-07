import 'server-only';
import { cookies } from 'next/headers';
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, type Locale } from './config';
import { translator, type Messages, type Translate } from './define';

/** The reader's chosen interface language, for server components and route handlers. */
export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** `t` for a server component: `const t = await getT(homeMessages)`. */
export async function getT<E extends Record<string, string>>(
  messages: Messages<E>,
): Promise<Translate<E>> {
  return translator(messages, await getLocale());
}
