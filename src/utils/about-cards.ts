import type { IconName } from "@/components/ui/app-icon/icons";

/**
 * Ikony kart „O mnie". Backend przechowuje sam klucz (`card.icon`);
 * karta z nieznanym kluczem renderuje się bez ikony.
 */
const CARD_ICONS: Record<string, IconName> = {
  server: "server",
  cloud: "cloud",
  layers: "layers",
  book: "book",
  code: "code",
  pen: "pen",
};

/** Klucze ikon do wyboru w panelu. */
export const CARD_ICON_KEYS = Object.keys(CARD_ICONS);

export function cardIcon(key: string): IconName | null {
  return CARD_ICONS[key] ?? null;
}
