import type { SupportedLocale } from "@/utils/i18n";

/** Limit rozmiaru jednego pliku — odwzorowuje backend (`MAX_FILE_SIZE_BYTES`), który go egzekwuje. */
export const MAX_FILE_SIZE_MB = 25;

const UNITS = ["B", "KB", "MB", "GB"] as const;

/** Np. „486 KB", „1,2 MB". Zero (plik niewgrany) to „—". */
export function formatFileSize(bytes: number, locale: SupportedLocale): string {
  if (!bytes || bytes < 0) return "—";

  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  // Bajty i kilobajty w całości, większe jednostki z jednym miejscem po przecinku.
  const digits = unit >= 2 ? 1 : 0;
  const number = value.toLocaleString(locale, { maximumFractionDigits: digits });
  return `${number} ${UNITS[unit]}`;
}
