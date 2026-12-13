import type { GetterTree } from "vuex";
import type { RootState } from "../common/types";
import type { ConfirmDialogState, NotificationState, UtilState } from "./state";

const getters: GetterTree<UtilState, RootState> = {
  confirmDialog(state): ConfirmDialogState | null {
    return state.confirmDialog;
  },
  activeSection(state): string | null {
    return state.activeSection;
  },
  notification(state): NotificationState | null {
    return state.notification;
  },
};

export default getters;
