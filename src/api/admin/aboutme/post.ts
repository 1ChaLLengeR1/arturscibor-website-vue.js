import { apiDelete, apiPost, apiPut } from "../../common/post";
import type {
  AboutMeCardCreatePayload,
  AboutMeCardDeleteResult,
  AboutMeCardResult,
  AboutMeCardUpdatePayload,
  AboutMeImageAttachPayload,
  AboutMeResult,
  AboutMeUpdatePayload,
} from "../../aboutme/types";

export function updateAboutMe(payload: AboutMeUpdatePayload): Promise<AboutMeResult> {
  return apiPut("/api/v1/admin/aboutme/update", { payload, jwt: true });
}

export function attachAboutMeImage(payload: AboutMeImageAttachPayload): Promise<AboutMeResult> {
  return apiPost("/api/v1/admin/aboutme/images", { payload, jwt: true });
}

export function detachAboutMeImage(fileId: string): Promise<AboutMeResult> {
  return apiDelete(`/api/v1/admin/aboutme/images/${fileId}`, { jwt: true });
}

export function createAboutMeCard(payload: AboutMeCardCreatePayload): Promise<AboutMeCardResult> {
  return apiPost("/api/v1/admin/aboutme/cards", { payload, jwt: true });
}

export function updateAboutMeCard(
  cardId: string,
  payload: AboutMeCardUpdatePayload
): Promise<AboutMeCardResult> {
  return apiPut(`/api/v1/admin/aboutme/cards/${cardId}/update`, { payload, jwt: true });
}

export function deleteAboutMeCard(cardId: string): Promise<AboutMeCardDeleteResult> {
  return apiDelete(`/api/v1/admin/aboutme/cards/${cardId}/delete`, { jwt: true });
}
