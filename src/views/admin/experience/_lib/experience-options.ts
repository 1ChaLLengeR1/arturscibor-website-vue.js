import type { EmploymentType } from "@/api/work/types";
import { emptyTranslated, type Translated } from "@/utils/content-language";

/** Formy zatrudnienia w kolejności listy wyboru — odwzorowuje enum backendu. */
export const EMPLOYMENT_TYPES: EmploymentType[] = [
  "full_time",
  "part_time",
  "contract",
  "b2b",
  "internship",
  "volunteer",
];

export function isEmploymentType(value: string): value is EmploymentType {
  return (EMPLOYMENT_TYPES as string[]).includes(value);
}

/** Treść formularza firmy. */
export interface CompanyDraft {
  name: string;
  /** Tekst z pola liczbowego; pusty = bez kolejności. */
  order: string;
}

export function emptyCompanyDraft(): CompanyDraft {
  return { name: "", order: "" };
}

/**
 * Treść formularza stanowiska. Tytuł, lokalizacja i opis są osobne dla każdego języka,
 * reszta pól jest wspólna.
 */
export interface PositionDraft {
  titles: Translated;
  locations: Translated;
  bodies: Translated;
  type: EmploymentType | "";
  /** Daty w formacie pola daty (`RRRR-MM-DD`); puste = brak (data „do": trwa do dziś). */
  dateFrom: string;
  dateTo: string;
  skills: string[];
}

export function emptyPositionDraft(): PositionDraft {
  return {
    titles: emptyTranslated(),
    locations: emptyTranslated(),
    bodies: emptyTranslated(),
    type: "",
    dateFrom: "",
    dateTo: "",
    skills: [],
  };
}
