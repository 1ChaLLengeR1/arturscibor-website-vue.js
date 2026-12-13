import type { FileDirectory, FileStatus, FileType } from "@/api/common/file/types";

export const FILE_DIRECTORIES: FileDirectory[] = ["aboutme", "cv", "projects", "tools", "work"];
export const FILE_TYPES: FileType[] = ["photo", "video", "document"];
export const FILE_STATUSES: FileStatus[] = ["confirmed", "completed", "pending", "failed"];

/** Liczba wierszy na stronie listy (makieta: „1–8 z 37"). */
export const PAGE_SIZE = 8;

// Dwie stałe poniżej odwzorowują backend (`database/psql/models/file.py`:
// ALLOWED_EXTENSIONS i MAX_FILE_SIZE_BYTES) — to on ostatecznie przyjmuje albo odrzuca plik.
export const FILE_EXTENSIONS: Record<FileType, string[]> = {
  photo: ["jpg", "jpeg", "png", "webp"],
  video: ["mp4", "mov", "avi", "mkv", "webm", "m4v"],
  document: ["pdf"],
};
export const MAX_FILE_SIZE_MB = 25;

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

/** Filtry listy; pusty tekst = „wszystkie". */
export interface FileFilters {
  name: string;
  directory: FileDirectory | "";
  type: FileType | "";
  status: FileStatus | "";
}

export function emptyFilters(): FileFilters {
  return { name: "", directory: "", type: "", status: "" };
}

export function isKnownType(value: string): value is FileType {
  return (FILE_TYPES as string[]).includes(value);
}

export function isKnownStatus(value: string): value is FileStatus {
  return (FILE_STATUSES as string[]).includes(value);
}
