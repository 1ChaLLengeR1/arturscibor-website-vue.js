import type { SupportedLocale } from "@/utils/i18n";

/** Np. „02.12.2026 18:14". */
export function formatFileDate(iso: string, locale: SupportedLocale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const day = date.toLocaleDateString(locale, { day: "2-digit", month: "2-digit", year: "numeric" });
  const time = date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  return `${day} ${time}`;
}

/**
 * Nazwa na dysku to `<uuid>_<nazwa>` — pokazujemy początek identyfikatora i nazwę:
 * „b24499bf…_profilowe.png". Inne nazwy zostają bez zmian.
 */
export function shortStoredName(name: string): string {
  const match = /^([0-9a-f]{8})-[0-9a-f-]{27}_(.+)$/i.exec(name);
  return match ? `${match[1]}…_${match[2]}` : name;
}

/** Sposób pokazania pliku w oknie podglądu. */
export function previewKind(fileType: string): "photo" | "video" | "document" {
  return fileType === "photo" || fileType === "video" ? fileType : "document";
}
