import { apiGet } from "../../common/fetch";
import type { CvCollectionResult } from "../../cv/types";

/** Wszystkie wersje językowe CV — także te bez pliku. */
export function getCvCollection(): Promise<CvCollectionResult> {
  return apiGet("/api/v1/admin/cv/collection", { jwt: true });
}
