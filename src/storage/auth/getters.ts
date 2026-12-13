import type { GetterTree } from "vuex";
import type { RootState } from "../common/types";
import type { AuthState, AuthTokens } from "./state";

const getters: GetterTree<AuthState, RootState> = {
  optionsTokens(state): AuthTokens {
    return state.optionsTokens;
  },
  isLoggedIn(state): boolean {
    return state.optionsTokens.access_token !== null;
  },
  isAdmin(state): boolean {
    return state.optionsTokens.type === "admin";
  },
  /** Konto demo: panel tylko do podglądu, każdy zapis jest blokowany. */
  isGuest(state): boolean {
    return state.optionsTokens.type === "guest";
  },
};

export default getters;
