import type { MutationTree } from "vuex";
import type { CurriculumVitaeResponseData } from "../../api/cv/types";
import type { CvState } from "./state";

const mutations: MutationTree<CvState> = {
  setItems(state, payload: CurriculumVitaeResponseData[]) {
    state.items = payload;
  },
  /** Podmienia jedną wersję językową (po wgraniu albo usunięciu pliku). */
  setItem(state, payload: CurriculumVitaeResponseData) {
    const index = state.items.findIndex((item) => item.lang === payload.lang);
    if (index === -1) state.items.push(payload);
    else state.items.splice(index, 1, payload);
  },
  setLoading(state, payload: boolean) {
    state.loading = payload;
  },
  setUploading(state, payload: boolean) {
    state.uploading = payload;
  },
};

export default mutations;
