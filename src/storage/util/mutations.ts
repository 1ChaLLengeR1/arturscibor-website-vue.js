import type { MutationTree } from "vuex";
import type { ConfirmDialogState, NotificationType, UtilState } from "./state";

const mutations: MutationTree<UtilState> = {
  confirmDialog(state, payload: ConfirmDialogState | null) {
    state.confirmDialog = payload;
  },
  activeSection(state, payload: string | null) {
    state.activeSection = payload;
  },
  /** Pokazuje powiadomienie; kolejne zastępuje poprzednie. */
  showNotification(state, payload: { type: NotificationType; message: string }) {
    state.notificationSeq += 1;
    state.notification = { ...payload, id: state.notificationSeq };
  },
  hideNotification(state) {
    state.notification = null;
  },
};

export default mutations;
