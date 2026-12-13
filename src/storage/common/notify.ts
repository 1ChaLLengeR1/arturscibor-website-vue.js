import type { Commit } from "vuex";
import { GUEST_READ_ONLY_MESSAGE } from "../../api/common/guest";
import type { NotificationType } from "../util/state";

function notify(commit: Commit, type: NotificationType, message: string): void {
  commit(
    "util/notificationBox",
    { information: message, class: type === "success", offNotification: true, type },
    { root: true }
  );
}

/** Zablokowany zapis na koncie demo pokazuje się jako informacja, nie jako czerwony błąd. */
export function notifyError(commit: Commit, message: string): void {
  notify(commit, message === GUEST_READ_ONLY_MESSAGE ? "guest" : "error", message);
}

export function notifySuccess(commit: Commit, message: string): void {
  notify(commit, "success", message);
}

export function notifyInfo(commit: Commit, message: string): void {
  notify(commit, "info", message);
}

export function notifyGuestReadOnly(commit: Commit): void {
  notify(commit, "guest", GUEST_READ_ONLY_MESSAGE);
}
