/** `guest` = próba zapisu na koncie demo; treść bierze komponent z tłumaczeń. */
export type NotificationType = "success" | "error" | "guest";

export interface NotificationState {
  type: NotificationType;
  message: string;
  /** Rośnie z każdym powiadomieniem — klucz komponentu, żeby kolejne zrestartowało licznik. */
  id: number;
}

export interface ConfirmDialogState {
  message: string;
  confirmLabel: string | null;
  onConfirm: () => void;
}

export interface UtilState {
  /** Powiadomienie na ekranie albo `null`. */
  notification: NotificationState | null;
  /** Licznik identyfikatorów powiadomień. */
  notificationSeq: number;
  confirmDialog: ConfirmDialogState | null;
  /** Kotwica (z `#`) sekcji strony głównej widocznej na ekranie; `null` = hero albo inna podstrona. */
  activeSection: string | null;
}

export function state(): UtilState {
  return {
    notification: null,
    notificationSeq: 0,
    confirmDialog: null,
    activeSection: null,
  };
}
