import type { GetterTree } from "vuex";
import type { AboutMeCardData, AboutMeResponseData } from "../../api/aboutme/types";
import type { RootState } from "../common/types";
import type { AboutMeState } from "./state";

const getters: GetterTree<AboutMeState, RootState> = {
  data(state): AboutMeResponseData | null {
    return state.data;
  },
  /** Karty panelu — z `GET /admin/aboutme/cards/collection`. */
  cards(state): AboutMeCardData[] {
    return state.cards;
  },
};

export default getters;
