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

export function cardIcon(key: string): IconName | null {
  return CARD_ICONS[key] ?? null;
}
