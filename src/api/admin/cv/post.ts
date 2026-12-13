import { apiDelete, apiPut } from "../../common/post";
import type { CvDeleteResult, CvLanguage, CvUploadPayload, CvUploadResult } from "../../cv/types";

export function uploadCv(payload: CvUploadPayload): Promise<CvUploadResult> {
  return apiPut("/api/v1/admin/cv/upload", { payload, jwt: true });
}

/** Odpina CV w danym języku i kasuje jego plik. */
export function deleteCv(lang: CvLanguage): Promise<CvDeleteResult> {
  return apiDelete(`/api/v1/admin/cv/${lang}/delete`, { jwt: true });
}
