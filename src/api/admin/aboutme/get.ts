import { apiGet } from "../../common/fetch";
import type { AboutMeCardCollectionResult } from "../../aboutme/types";

/** Te same karty są też w `GET /aboutme` (`cards`) — ten endpoint jest dla panelu. */
export function getAboutMeCardCollection(lang?: string): Promise<AboutMeCardCollectionResult> {
  return apiGet("/api/v1/admin/aboutme/cards/collection", { query: { lang }, jwt: true });
}
