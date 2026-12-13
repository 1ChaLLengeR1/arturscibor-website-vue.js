import type { ApiResult, MultiLangText } from "../common/types";

export interface AboutMeImageData {
  file_id: string;
  url: string | null;
  sort_order: number;
}

/** Karta (sześciokąt) sekcji „O mnie". `icon` to klucz ikony, nie tekst do tłumaczenia. */
export interface AboutMeCardData {
  id: string;
  icon: string;
  title: string | null;
  subtitle: string | null;
  description: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface AboutMeResponseData {
  id: string;
  name: string | null;
  job_title: string | null;
  body_markdown: string | null;
  /** Nagłówek hero — markdown, `**tekst**` to fragment wyróżniony kolorem, `\n` to nowa linia. */
  headline: string | null;
  short_description: string | null;
  images: AboutMeImageData[];
  /** Posortowane rosnąco po `sort_order`. */
  cards: AboutMeCardData[];
  created_at: string;
  updated_at: string;
}

export interface AboutMeUpdatePayload {
  language_code?: string;
  name?: string | null;
  job_title?: string | null;
  body_markdown?: string | null;
  headline?: string | null;
  short_description?: string | null;
}

/** Tworzenie karty: teksty od razu w obu językach. */
export interface AboutMeCardCreatePayload {
  icon: string;
  title: MultiLangText;
  subtitle?: MultiLangText | null;
  description?: MultiLangText | null;
  sort_order?: number;
}

/** Edycja karty: teksty tylko w języku `language_code` (domyślnie `pl`). */
export interface AboutMeCardUpdatePayload {
  language_code?: string;
  icon?: string | null;
  title?: string | null;
  subtitle?: string | null;
  description?: string | null;
  sort_order?: number | null;
}

export interface AboutMeImageAttachPayload {
  file_id: string;
}

export type AboutMeResult = ApiResult<AboutMeResponseData>;
export type AboutMeCardResult = ApiResult<AboutMeCardData>;
export type AboutMeCardCollectionResult = ApiResult<AboutMeCardData[]>;
export type AboutMeCardDeleteResult = ApiResult<null>;
