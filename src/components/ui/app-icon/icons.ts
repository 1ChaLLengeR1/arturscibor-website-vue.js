import arrowLeft from "@/assets/icons/arrow-left.svg";
import arrowRight from "@/assets/icons/arrow-right.svg";
import arrowUpRight from "@/assets/icons/arrow-up-right.svg";
import checkSmall from "@/assets/icons/check-small.svg";
import chevronLeft from "@/assets/icons/chevron-left.svg";
import chevronRight from "@/assets/icons/chevron-right.svg";
import download from "@/assets/icons/download.svg";
import eye from "@/assets/icons/eye.svg";
import external from "@/assets/icons/external.svg";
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
  "arrow-left": { url: arrowLeft, box: 18, x: 3, y: 3, width: 12, height: 12 },
  "chevron-left": { url: chevronLeft, box: 20, x: 6.667, y: 4.167, width: 6.667, height: 11.667 },
  "chevron-right": { url: chevronRight, box: 20, x: 6.667, y: 4.167, width: 6.667, height: 11.667 },
  "check-small": { url: checkSmall, box: 16, x: 2, y: 3.333, width: 12, height: 8.667 },
  eye: { url: eye, box: 20, x: 0.833, y: 3.333, width: 18.333, height: 13.333 },
  external: { url: external, box: 20, x: 5, y: 5, width: 10, height: 10 },
  "arrow-up-right": { url: arrowUpRight, box: 22, x: 5.5, y: 5.5, width: 11, height: 11 },
  github: { url: github, box: 22, x: 0.917, y: 0.917, width: 18.344, height: 20.167 },
  linkedin: { url: linkedin, box: 22, x: 0.917, y: 0.917, width: 20.167, height: 19.25 },
  instagram: { url: instagram, box: 22, x: 0.917, y: 0.917, width: 20.167, height: 20.167 },
  facebook: { url: facebook, box: 22, x: 5.5, y: 0.917, width: 11.917, height: 20.167 },
} satisfies Record<string, IconDefinition>;

export type IconName = keyof typeof ICONS;
