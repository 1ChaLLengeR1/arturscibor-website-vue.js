import type { ToolCategory } from "@/api/tools/types";
import { emptyTranslated, type Translated } from "@/utils/content-language";

/** Kategorie w kolejności z makiety — odwzorowuje enum `tool_category` z backendu. */
export const TOOL_CATEGORIES: ToolCategory[] = ["backend", "database", "devops", "frontend"];

/** Tyle wierszy pokazuje lista, zanim rozwinie ją „Pokaż wszystkie" (makieta: „8 z 24"). */
export const LIST_PREVIEW_SIZE = 8;

/** Poziom podpowiadany nowemu narzędziu. */
export const DEFAULT_PROGRESS = 50;

export function isToolCategory(value: string): value is ToolCategory {
  return (TOOL_CATEGORIES as string[]).includes(value);
}

/** Treść formularza. Nazwa i opis są osobne dla każdego języka, reszta wspólna. */
export interface ToolDraft {
  names: Translated;
  descriptions: Translated;
  category: ToolCategory | "";
  /** Tekst z pola liczbowego; pusty = bez kolejności. */
  order: string;
  link: string;
  progress: number;
}

export function emptyDraft(): ToolDraft {
  return {
    names: emptyTranslated(),
    descriptions: emptyTranslated(),
    category: "",
    order: "",
    link: "",
    progress: DEFAULT_PROGRESS,
  };
}

/** Adres bez protokołu i „www." — do pokazania w tabeli („python.org"). */
export function linkLabel(link: string): string {
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return link;
  }
}
