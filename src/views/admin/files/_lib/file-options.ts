import type { FileDirectory, FileItemData, FileStatus, FileType } from "@/api/common/file/types";

export const FILE_DIRECTORIES: FileDirectory[] = ["aboutme", "cv", "projects", "tools", "work"];
export const FILE_TYPES: FileType[] = ["photo", "video", "document"];
export const FILE_STATUSES: FileStatus[] = ["confirmed", "completed", "pending", "failed"];

/** Połączenie pliku z treścią strony — to pokazuje kolumna „Status" i tym filtruje lista. */
export type FileConnection = "attached" | "unattached";
export const FILE_CONNECTIONS: FileConnection[] = ["attached", "unattached"];

/** Liczba wierszy na stronie listy (makieta: „1–8 z 37"). */
export const PAGE_SIZE = 8;

// Odwzorowuje backend (`database/psql/models/file.py`: ALLOWED_EXTENSIONS) — to on ostatecznie
// przyjmuje albo odrzuca plik. Limit rozmiaru: `MAX_FILE_SIZE_MB` w `utils/files.ts`.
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

/** Filtry listy; pusty tekst = „wszystkie". */
export interface FileFilters {
  name: string;
  directory: FileDirectory | "";
  type: FileType | "";
  connection: FileConnection | "";
}

export function emptyFilters(): FileFilters {
  return { name: "", directory: "", type: "", connection: "" };
}

export function isKnownType(value: string): value is FileType {
  return (FILE_TYPES as string[]).includes(value);
}

export function isKnownStatus(value: string): value is FileStatus {
  return (FILE_STATUSES as string[]).includes(value);
}

/** Plik podpięty do treści jest chroniony: nie da się go usunąć z magazynu. */
export function isAttached(file: FileItemData): boolean {
  return Boolean(file.attached_to);
}

/** Wgrywanie zakończone potwierdzeniem; inne statusy to plik niedokończony albo błędny. */
export function isUploadComplete(file: FileItemData): boolean {
  return file.status === "confirmed";
}
