import type { CvLanguage } from "@/api/cv/types";

/** Wersje językowe CV w kolejności pokazywania — odwzorowuje `CV_LANGUAGES` z backendu. */
export const CV_LANGUAGES: CvLanguage[] = ["pl", "en"];

/** Język, którego CV backend oddaje, gdy w żądanym nie ma pliku. */
export const CV_FALLBACK_LANGUAGE: CvLanguage = "pl";

/** Backend przyjmuje CV wyłącznie jako dokument PDF. */
export const CV_ACCEPT = ".pdf";

export function isCvLanguage(value: string): value is CvLanguage {
  return (CV_LANGUAGES as string[]).includes(value);
}
