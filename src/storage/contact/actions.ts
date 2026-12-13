import type { ActionTree } from "vuex";
import { getContactCollection } from "../../api/admin/contact/get";
import { deleteContact, markContactRead } from "../../api/admin/contact/post";
import { createContact } from "../../api/contact/post";
import type { ContactCollectionQuery, ContactCreatePayload } from "../../api/contact/types";
import { notifyError, notifySuccess } from "../common/notify";
import type { RootState } from "../common/types";
import type { ContactState } from "./state";

const actions: ActionTree<ContactState, RootState> = {
  /** Zwraca `true`, gdy wiadomość została zapisana — formularz czyści się tylko wtedy. */
  async apiCreateContact({ commit }, payload: ContactCreatePayload): Promise<boolean> {
    const result = await createContact(payload);
    if (result.status === "ERROR") {
      notifyError(commit, result.data.message);
      return false;
    }
    notifySuccess(commit, "Wiadomość wysłana.");
    return true;
  },

  async apiGetContactCollection({ commit }, query?: ContactCollectionQuery) {
    const result = await getContactCollection(query);
    if (result.status === "ERROR") {
      notifyError(commit, result.data.message);
      return;
    }
    commit("setCollection", result.data ?? []);
  },

  async apiDeleteContact({ commit, dispatch }, contactId: string) {
    const result = await deleteContact(contactId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data.message);
      return;
    }
    notifySuccess(commit, "Usunięto wiadomość.");
    await dispatch("apiGetContactCollection");
  },

  /**
   * Bez powiadomienia o sukcesie — wywoływane przy samym otwarciu wiadomości.
   * `isRead: false` cofa oznaczenie. Zwraca true, gdy się udało.
   */
  async apiMarkContactRead(
    { commit },
    { contactId, isRead = true }: { contactId: string; isRead?: boolean }
  ): Promise<boolean> {
    const result = await markContactRead(contactId, { is_read: isRead });
    if (result.status === "ERROR" || !result.data) {
      if (result.status === "ERROR") notifyError(commit, result.data.message);
      return false;
    }
    commit("replaceContact", result.data);
    return true;
  },
};

export default actions;
