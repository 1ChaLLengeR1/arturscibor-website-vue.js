import type { GetterTree } from "vuex";
import type { ContactResponseData } from "../../api/contact/types";
import type {
  DashboardContactData,
  DashboardContentData,
  DashboardFilesData,
  DashboardResponseData,
} from "../../api/dashboard/types";
import type { RootState } from "../common/types";
import type { DashboardState } from "./state";

const getters: GetterTree<DashboardState, RootState> = {
  data(state): DashboardResponseData | null {
    return state.data;
  },
  content(state): DashboardContentData | null {
    return state.data?.content ?? null;
  },
  contact(state): DashboardContactData | null {
    return state.data?.contact ?? null;
  },
  files(state): DashboardFilesData | null {
    return state.data?.files ?? null;
  },
  recentMessages(state): ContactResponseData[] {
    return state.data?.recent_messages ?? [];
  },
  unreadCount(state): number {
    return state.data?.contact.unread ?? 0;
  },
  loading(state): boolean {
    return state.loading;
  },
  fetchedAt(state): number | null {
    return state.fetchedAt;
  },
};

export default getters;
