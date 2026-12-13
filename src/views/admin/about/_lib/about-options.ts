import { emptyTranslated, type Translated } from "@/utils/content-language";

/**
 * Treść formularzy „Hero" i „Długi opis". Imię i nazwisko jest wspólne dla obu języków,
 * pozostałe pola są osobne dla każdego.
 */
export interface ProfileDraft {
  name: string;
  jobTitles: Translated;
  headlines: Translated;
  shortDescriptions: Translated;
  bodies: Translated;
}

export function emptyProfileDraft(): ProfileDraft {
  return {
    name: "",
    jobTitles: emptyTranslated(),
    headlines: emptyTranslated(),
    shortDescriptions: emptyTranslated(),
    bodies: emptyTranslated(),
  };
}

/** Treść formularza karty. Tytuł, podtytuł i opis są osobne dla każdego języka. */
export interface CardDraft {
  /** Klucz ikony (`utils/about-cards`). */
  icon: string;
  titles: Translated;
  subtitles: Translated;
  descriptions: Translated;
  /** Tekst z pola liczbowego. */
  order: string;
}

export function emptyCardDraft(): CardDraft {
  return {
    icon: "",
    titles: emptyTranslated(),
    subtitles: emptyTranslated(),
    descriptions: emptyTranslated(),
    order: "",
  };
}
