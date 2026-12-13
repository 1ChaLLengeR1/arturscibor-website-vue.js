import type { ActionTree } from "vuex";
import { getDashboard } from "../../api/admin/dashboard/get";
import { notifyError } from "../common/notify";
import type { RootState } from "../common/types";
import type { DashboardState } from "./state";

/** Jedno zapytanie w locie na raz — odświeżanie w tle nie nakłada się na poprzednie. */
let pending: Promise<boolean> | null = null;

const actions: ActionTree<DashboardState, RootState> = {
  /**
   * `silent: true` — odświeżanie w tle: bez wskaźnika ładowania i bez powiadomienia
   * o błędzie (zostają poprzednie dane). Zwraca true, gdy dane zostały pobrane.
   */
  apiGetDashboard({ commit }, options: { silent?: boolean } = {}): Promise<boolean> {
    if (pending) return pending;

    const silent = options.silent === true;
    if (!silent) commit("setLoading", true);

    pending = getDashboard()
      .then((result) => {
        if (result.status === "ERROR") {
          if (!silent) notifyError(commit, result.data.message);
          return false;
        }
        commit("setDashboard", result.data);
        return true;
      })
      .finally(() => {
        pending = null;
        if (!silent) commit("setLoading", false);
      });

    return pending;
  },

  clearDashboard({ commit }) {
    commit("setDashboard", null);
  },
};

export default actions;
