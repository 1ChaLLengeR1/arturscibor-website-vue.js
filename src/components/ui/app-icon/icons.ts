import arrowRight from "@/assets/icons/arrow-right.svg";
import download from "@/assets/icons/download.svg";
import facebook from "@/assets/icons/facebook.svg";
import github from "@/assets/icons/github.svg";
import instagram from "@/assets/icons/instagram.svg";
import linkedin from "@/assets/icons/linkedin.svg";

/**
 * Ikony z Figmy. Plik SVG zawiera sam rysunek (bez pustego marginesu ramki), więc
 * `box` to rozmiar ramki ikony w makiecie, a `x`/`y`/`width`/`height` — położenie
 * rysunku wewnątrz tej ramki (wszystko w px).
 */
export interface IconDefinition {
  url: string;
  box: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export const ICONS = {
  download: { url: download, box: 20, x: 1.667, y: 1.667, width: 16.667, height: 16.667 },
  "arrow-right": { url: arrowRight, box: 20, x: 3.333, y: 3.333, width: 13.333, height: 13.333 },
  github: { url: github, box: 22, x: 0.917, y: 0.917, width: 18.344, height: 20.167 },
  linkedin: { url: linkedin, box: 22, x: 0.917, y: 0.917, width: 20.167, height: 19.25 },
  instagram: { url: instagram, box: 22, x: 0.917, y: 0.917, width: 20.167, height: 20.167 },
  facebook: { url: facebook, box: 22, x: 5.5, y: 0.917, width: 11.917, height: 20.167 },
} satisfies Record<string, IconDefinition>;

export type IconName = keyof typeof ICONS;
