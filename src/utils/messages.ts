import type { SupportedLocale } from "./i18n";

/** Np. „dziś, 23:40", „wczoraj, 9:05" albo „12.12.2026". Etykiety dni podaje wywołujący (i18n). */
export function formatMessageDate(
  iso: string,
  locale: SupportedLocale,
  labels: { today: string; yesterday: string },
  now: Date = new Date()
): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const startOfDay = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate());
  const days = Math.round((startOfDay(now).getTime() - startOfDay(date).getTime()) / 86_400_000);
  const time = date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });

  if (days === 0) return `${labels.today}, ${time}`;
  if (days === 1) return `${labels.yesterday}, ${time}`;
  return date.toLocaleDateString(locale, { day: "2-digit", month: "2-digit", year: "numeric" });
}

/** Pełna data z godziną, np. „9 grudnia 2026, 23:40". */
export function formatMessageDateLong(iso: string, locale: SupportedLocale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const day = date.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });
  const time = date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  return `${day}, ${time}`;
}

/** Inicjały do awatara: pierwsze litery dwóch pierwszych słów. */
export function initials(name: string | null): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("") || "?";
}
