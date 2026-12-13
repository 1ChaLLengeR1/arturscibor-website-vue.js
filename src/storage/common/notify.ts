import type { Commit } from "vuex";
import { GUEST_READ_ONLY_KEY } from "../../api/common/guest";
import type { ApiErrorData } from "../../api/common/types";
import { i18n } from "../../utils/i18n";
import type { NotificationType } from "../util/state";

type MessageParams = Record<string, unknown>;

const { t, te } = i18n.global;

function notify(commit: Commit, type: NotificationType, message: string): void {
  commit(
    "util/notificationBox",
    { information: message, class: type === "success", offNotification: true, type },
    { root: true }
  );
}

/**
 * Treść błędu w języku interfejsu. Backend opisuje błędy po angielsku i technicznie, więc
 * tłumaczymy po `key_type_error` (`notify.errors.<klucz>`); nieznany klucz pokazuje jego opis.
 */
function errorMessage(error: ApiErrorData): string {
  const key = `notify.errors.${error.key_type_error}`;
  return te(key) ? t(key) : error.message;
}

/**
 * Błąd z API (`result.data`) albo — dla błędu bez odpowiedzi serwera — klucz tłumaczenia.
 * Zablokowany zapis na koncie demo pokazuje się jako informacja, nie jako czerwony błąd.
 */
export function notifyError(commit: Commit, error: ApiErrorData | string): void {
  if (typeof error === "string") {
    notify(commit, "error", t(error));
    return;
  }
  notify(commit, error.key_type_error === GUEST_READ_ONLY_KEY ? "guest" : "error", errorMessage(error));
}

/** `key` to klucz tłumaczenia (np. `notify.success.saved`), `params` — jego parametry. */
export function notifySuccess(commit: Commit, key: string, params: MessageParams = {}): void {
  notify(commit, "success", t(key, params));
}

export function notifyInfo(commit: Commit, key: string, params: MessageParams = {}): void {
  notify(commit, "info", t(key, params));
}

export function notifyGuestReadOnly(commit: Commit): void {
  notify(commit, "guest", t(`notify.errors.${GUEST_READ_ONLY_KEY}`));
}
