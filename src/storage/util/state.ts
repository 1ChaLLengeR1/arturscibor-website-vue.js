export interface InformationObject {
  error: string;
  information: string;
}

/** `guest` = próba zapisu na koncie demo; treść bierze komponent z tłumaczeń. */
export type NotificationType = "success" | "error" | "info" | "guest";

export interface NotificationBox {
  information: string | null;
  /** Stary przełącznik: true = sukces, false = błąd. Zostaje dla istniejących wywołań. */
  class: boolean | null;
  offNotification: boolean;
  /** Pominięty = wynika z `class`. */
  type?: NotificationType;
  /** Rośnie z każdym powiadomieniem — klucz komponentu, żeby kolejne zrestartowało licznik. */
  id?: number;
}

export interface ConfirmDialogState {
  message: string;
  confirmLabel: string | null;
  onConfirm: () => void;
}

export interface UtilState {
  loadingSpinner: boolean;
  navigationAdmin: boolean;
  informationObject: InformationObject | null;
  notificationBox: NotificationBox;
  confirmDialog: ConfirmDialogState | null;
  /** Kotwica (z `#`) sekcji strony głównej widocznej na ekranie; `null` = hero albo inna podstrona. */
  activeSection: string | null;
}

export function state(): UtilState {
  return {
    loadingSpinner: false,
    navigationAdmin: true,
    informationObject: null,
    notificationBox: {
      information: null,
      class: null,
      offNotification: false,
    },
    confirmDialog: null,
    activeSection: null,
  };
}
