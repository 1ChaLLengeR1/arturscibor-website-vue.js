import type { GetterTree } from "vuex";
import type { CurriculumVitaeResponseData } from "../../api/cv/types";
import type { RootState } from "../common/types";
import type { CvState } from "./state";

const getters: GetterTree<CvState, RootState> = {
  items(state): CurriculumVitaeResponseData[] {
    return state.items;
  },
  loading(state): boolean {
    return state.loading;
  },
  uploading(state): boolean {
    return state.uploading;
  },
  /** Polska wersja — dla starego formularza „O mnie", do czasu jego przepisania. */
  current(state): CurriculumVitaeResponseData | null {
    return state.items.find((item) => item.lang === "pl") ?? null;
  },
};

export default getters;
