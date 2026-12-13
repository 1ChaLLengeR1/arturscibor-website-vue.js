import type { ApiErrorResponse, ApiResult } from "../common/types";

/** Języki, w których backend trzyma CV (`CV_LANGUAGES` w modelu). */
export type CvLanguage = "pl" | "en";

/** Jedna wersja językowa CV. Pola pliku są `null`, dopóki w tym języku nic nie wgrano. */
export interface CurriculumVitaeResponseData {
  id: string;
  lang: string;
  file_id: string | null;
  url: string | null;
  original_name: string | null;
  size: number | null;
  mime_type: string | null;
  created_at: string;
  updated_at: string;
}

export interface CvUploadPayload {
  file_id: string;
  lang?: CvLanguage;
}

export type CvCollectionResult = ApiResult<CurriculumVitaeResponseData[]>;
export type CvUploadResult = ApiResult<CurriculumVitaeResponseData>;
export type CvDeleteResult = ApiResult<CurriculumVitaeResponseData>;

export interface CvDownloadSuccess {
  status: "SUCCESS";
  blob: Blob;
  fileName: string | null;
}

/** GET /cv nie zwraca koperty ApiResponse na sukces (200 = surowy plik), tylko na błąd (404/500). */
export type CvDownloadResult = CvDownloadSuccess | ApiErrorResponse;
