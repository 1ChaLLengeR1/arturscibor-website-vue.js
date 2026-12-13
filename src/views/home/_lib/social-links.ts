import type { IconName } from "@/components/ui/app-icon/icons";

export interface SocialLink {
  name: string;
  icon: IconName;
  url: string;
}

/** Kolejność jak w makiecie. Linki są stałe — backend ich nie przechowuje. */
export const SOCIAL_LINKS: SocialLink[] = [
  { name: "GitHub", icon: "github", url: "https://github.com/1ChaLLengeR1" },
  {
    name: "LinkedIn",
    icon: "linkedin",
    url: "https://www.linkedin.com/in/artur-%C5%9Bcibor-9799ba276/",
  },
  { name: "Instagram", icon: "instagram", url: "https://www.instagram.com/artur.sciborr/" },
  {
    name: "Facebook",
    icon: "facebook",
    url: "https://www.facebook.com/profile.php?id=100008634312630",
  },
];
