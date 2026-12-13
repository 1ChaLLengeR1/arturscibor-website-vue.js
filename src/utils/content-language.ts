import type { MultiLangText } from "@/api/common/types";

/** Języki treści: backend trzyma tłumaczone pola osobno dla każdego z nich. */
export const CONTENT_LANGUAGES = ["pl", "en"] as const;
export type ContentLanguage = (typeof CONTENT_LANGUAGES)[number];

export type Translated = Record<ContentLanguage, string>;

export function isContentLanguage(value: string): value is ContentLanguage {
  return (CONTENT_LANGUAGES as readonly string[]).includes(value);
}

export function emptyTranslated(): Translated {
  return { pl: "", en: "" };
}

/** Tekst w danym języku; pusty uzupełnia pierwszy niepusty z pozostałych. */
export function translatedOrOther(values: Translated, lang: ContentLanguage): string {
  return (
    values[lang].trim() ||
    CONTENT_LANGUAGES.map((other) => values[other].trim()).find(Boolean) ||
    ""
  );
}

/** Czy w którymkolwiek języku coś wpisano. */
export function hasTranslation(values: Translated): boolean {
  return CONTENT_LANGUAGES.some((lang) => values[lang].trim() !== "");
}

/** Tłumaczenia do utworzenia rekordu: pusty język uzupełnia drugi; nic nie wpisano → `null`. */
export function toMultiLang(values: Translated): MultiLangText | null {
  if (!hasTranslation(values)) return null;
  return { pl: translatedOrOther(values, "pl"), en: translatedOrOther(values, "en") };
}
