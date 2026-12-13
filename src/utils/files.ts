import type { FileType } from "@/api/common/file/types";
import type { SupportedLocale } from "@/utils/i18n";

// Odwzorowuje backend (`database/psql/models/file.py`: ALLOWED_EXTENSIONS) — to on ostatecznie
// przyjmuje albo odrzuca plik.
export const FILE_EXTENSIONS: Record<FileType, string[]> = {
  photo: ["jpg", "jpeg", "png", "webp"],
  video: ["mp4", "mov", "avi", "mkv", "webm", "m4v"],
  document: ["pdf"],
};

/** Wartość atrybutu `accept` pola pliku dla danego typu. */
export function acceptFor(type: FileType): string {
  return FILE_EXTENSIONS[type].map((extension) => `.${extension}`).join(",");
}

/** Lista formatów do podpowiedzi, np. „JPG, PNG, WEBP" (bez dublującego się JPEG). */
export function formatsLabel(type: FileType): string {
  return FILE_EXTENSIONS[type]
    .filter((extension) => extension !== "jpeg")
    .map((extension) => extension.toUpperCase())
    .join(", ");
}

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

/** Nazwa pliku z adresu z backendu, bez identyfikatora dopisanego na początku. */
export function fileNameFromUrl(url: string): string {
  const name = decodeURIComponent(url.split("/").pop() ?? "");
  return name.replace(/^[0-9a-f]{8}-[0-9a-f-]{27}_/i, "");
}
