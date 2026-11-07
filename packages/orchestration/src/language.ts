import { LANGUAGES, type LanguageCode } from '@cgp/contracts';

/**
 * The routing seam (plan section 3): the language decides which compiler profiles compile a
 * request. Adding a language means adding it to LANGUAGES, a route here and `*.xx` compiler
 * profile rows, with no change to the engine.
 */
export interface LanguageRoute {
  language: LanguageCode;
  /** How the requirements name the language to the model. */
  displayName: string;
  compilerProfileKey(base: string): string;
  /**
   * How fast the language is spoken, in the unit its length limits are counted in: English is
   * counted in words (about 2.5 a second), Chinese has no spaces and is counted in characters
   * (about 4 a second at a natural pace).
   */
  spokenUnitsPerSecond: number;
}

const ROUTES: Record<LanguageCode, LanguageRoute> = {
  en: {
    language: 'en',
    displayName: 'English',
    compilerProfileKey: (base) => `${base}.en`,
    spokenUnitsPerSecond: 2.5,
  },
  zh: {
    language: 'zh',
    displayName: 'Simplified Chinese (简体中文)',
    compilerProfileKey: (base) => `${base}.zh`,
    spokenUnitsPerSecond: 4,
  },
};

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

function isLanguage(value: string): value is LanguageCode {
  return (LANGUAGES as readonly string[]).includes(value);
}

/** The route for a workspace's language, or the default when that language has no route yet. */
export function routeLanguage(requested: string | null | undefined): LanguageRoute {
  return ROUTES[requested && isLanguage(requested) ? requested : DEFAULT_LANGUAGE];
}
