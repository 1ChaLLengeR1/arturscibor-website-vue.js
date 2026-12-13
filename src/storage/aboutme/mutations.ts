import type { MutationTree } from "vuex";
import type { AboutMeCardData, AboutMeResponseData } from "../../api/aboutme/types";
import type { AboutMeState } from "./state";

const mutations: MutationTree<AboutMeState> = {
  setAboutMe(state, payload: AboutMeResponseData | null) {
    state.data = payload;
  },
  setLang(state, payload: string | null) {
    state.lang = payload;
  },
  setCards(state, payload: AboutMeCardData[]) {
    state.cards = payload;
  },
  setCardsLang(state, payload: string | null) {
    state.cardsLang = payload;
  },
};

export default mutations;
