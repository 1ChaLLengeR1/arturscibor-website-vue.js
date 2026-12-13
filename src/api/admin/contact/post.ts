import { apiDelete, apiPatch } from "../../common/post";
import type {
  ContactDeleteResult,
  ContactReadPayload,
  ContactReadResult,
} from "../../contact/types";

export function deleteContact(contactId: string): Promise<ContactDeleteResult> {
  return apiDelete(`/api/v1/admin/contact/${contactId}/delete`, { jwt: true });
}

/** Bez `payload` oznacza wiadomość jako przeczytaną. */
export function markContactRead(
  contactId: string,
  payload?: ContactReadPayload
): Promise<ContactReadResult> {
  return apiPatch(`/api/v1/admin/contact/${contactId}/read`, { payload, jwt: true });
}
