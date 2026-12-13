import type { MutationTree } from "vuex";
import type { DashboardResponseData } from "../../api/dashboard/types";
import type { DashboardState } from "./state";

const mutations: MutationTree<DashboardState> = {
  setDashboard(state, payload: DashboardResponseData | null) {
    state.data = payload;
  },
};

export default mutations;
