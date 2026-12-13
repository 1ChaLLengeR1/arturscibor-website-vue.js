import type { GetterTree } from "vuex";
import type { ContactResponseData } from "../../api/contact/types";
import type { RootState } from "../common/types";
import type { ContactState } from "./state";

const getters: GetterTree<ContactState, RootState> = {
  collection(state): ContactResponseData[] {
    return state.collection;
  },
  /** Liczone z aktualnie pobranej listy; łączną liczbę ma `dashboard/unreadCount`. */
  unreadCount(state): number {
    return state.collection.filter((item) => !item.is_read).length;
  },
};

export default getters;
