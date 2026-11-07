import type { Locale } from './config';

/**
 * A group of interface strings, English and Chinese side by side. The Chinese object must carry
 * every key the English one has — a missing translation is a type error, so a new screen cannot
 * ship English-only by accident.
 *
 * Placeholders are written `{name}` and filled by `t(key, { name })`.
 */
export type Messages<E extends Record<string, string>> = { [L in Locale]: { [K in keyof E]: string } };

export function defineMessages<const E extends Record<string, string>>(
  en: E,
  zh: { [K in keyof E]: string },
): Messages<E> {
  return { en, zh };
}

export type Vars = Record<string, string | number>;

export type Translate<E extends Record<string, string>> = (key: keyof E & string, vars?: Vars) => string;

export function format(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

export function translator<E extends Record<string, string>>(
  messages: Messages<E>,
  locale: Locale,
): Translate<E> {
  const table = messages[locale];
  return (key, vars) => format(table[key] ?? messages.en[key] ?? key, vars);
}
