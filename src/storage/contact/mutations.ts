import type { MutationTree } from "vuex";
import type { ContactResponseData } from "../../api/contact/types";
import type { ContactState } from "./state";

const mutations: MutationTree<ContactState> = {
  setCollection(state, payload: ContactResponseData[]) {
    state.collection = payload;
  },
  /** Podmienia jedną wiadomość na liście (np. po oznaczeniu jako przeczytanej). */
  replaceContact(state, payload: ContactResponseData) {
    state.collection = state.collection.map((item) => (item.id === payload.id ? payload : item));
  },
  removeContact(state, contactId: string) {
    state.collection = state.collection.filter((item) => item.id !== contactId);
  },
};

export default mutations;
