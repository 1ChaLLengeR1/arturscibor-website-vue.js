import type { IconName } from "@/components/ui/app-icon/icons";
import { SOCIAL_LINKS } from "./social-links";

export interface ContactLinkItem {
  key: string;
  icon: IconName;
  title: string;
  /** Podpis: gotowy tekst albo klucz tłumaczenia. */
  caption?: string;
  captionKey?: string;
  url: string;
}

function socialUrl(name: string): string {
  return SOCIAL_LINKS.find((link) => link.name === name)?.url ?? "";
}

/** Kolejność jak w makiecie. Linki są stałe — backend ich nie przechowuje. */
export const CONTACT_LINKS: ContactLinkItem[] = [
  {
    key: "cocoricoders",
    icon: "code",
    title: "Cocoricoders",
    captionKey: "home.contact.links.cocoricoders",
    url: "https://cocoricoders.com",
  },
  {
    key: "designer",
    icon: "pen",
    title: "Ksawery Kondrat",
    captionKey: "home.contact.links.designer",
    url: "https://kkondrat.com",
  },
  { key: "linkedin", icon: "linkedin", title: "LinkedIn", caption: "Artur Ścibor", url: socialUrl("LinkedIn") },
  { key: "github", icon: "github", title: "GitHub", caption: "1ChaLLengeR1", url: socialUrl("GitHub") },
];
