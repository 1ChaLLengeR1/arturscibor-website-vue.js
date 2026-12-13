import type { GetterTree } from "vuex";
import type { ContactResponseData } from "../../api/contact/types";
import type { DashboardResponseData } from "../../api/dashboard/types";
import type { RootState } from "../common/types";
import type { DashboardState } from "./state";

const getters: GetterTree<DashboardState, RootState> = {
  data(state): DashboardResponseData | null {
    return state.data;
  },
  recentMessages(state): ContactResponseData[] {
    return state.data?.recent_messages ?? [];
  },
};

export default getters;
