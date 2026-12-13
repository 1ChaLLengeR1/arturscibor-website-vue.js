import archive from "@/assets/icons/archive.svg";
import arrowLeft from "@/assets/icons/arrow-left.svg";
import arrowRight from "@/assets/icons/arrow-right.svg";
import arrowUpRight from "@/assets/icons/arrow-up-right.svg";
import back from "@/assets/icons/back.svg";
import book from "@/assets/icons/book.svg";
import briefcase from "@/assets/icons/briefcase.svg";
import checkSmall from "@/assets/icons/check-small.svg";
import chevronDown from "@/assets/icons/chevron-down.svg";
import chevronLeft from "@/assets/icons/chevron-left.svg";
import chevronRight from "@/assets/icons/chevron-right.svg";
import clock from "@/assets/icons/clock.svg";
import close from "@/assets/icons/close.svg";
import cloud from "@/assets/icons/cloud.svg";
import code from "@/assets/icons/code.svg";
import dashboard from "@/assets/icons/dashboard.svg";
import download from "@/assets/icons/download.svg";
import eye from "@/assets/icons/eye.svg";
import external from "@/assets/icons/external.svg";
import file from "@/assets/icons/file.svg";
import folder from "@/assets/icons/folder.svg";
import facebook from "@/assets/icons/facebook.svg";
import github from "@/assets/icons/github.svg";
import instagram from "@/assets/icons/instagram.svg";
import layers from "@/assets/icons/layers.svg";
import linkedin from "@/assets/icons/linkedin.svg";
import lock from "@/assets/icons/lock.svg";
import logout from "@/assets/icons/logout.svg";
import mail from "@/assets/icons/mail.svg";
import menu from "@/assets/icons/menu.svg";
import openNew from "@/assets/icons/open-new.svg";
import pen from "@/assets/icons/pen.svg";
import phone from "@/assets/icons/phone.svg";
import search from "@/assets/icons/search.svg";
import send from "@/assets/icons/send.svg";
import trash from "@/assets/icons/trash.svg";
import plus from "@/assets/icons/plus.svg";
import pencil from "@/assets/icons/pencil.svg";
import calendar from "@/assets/icons/calendar.svg";
import server from "@/assets/icons/server.svg";
import upload from "@/assets/icons/upload.svg";
import user from "@/assets/icons/user.svg";
import wrench from "@/assets/icons/wrench.svg";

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
  server: { url: server, box: 24, x: 1, y: 1, width: 22, height: 22 },
  cloud: { url: cloud, box: 24, x: 1, y: 4, width: 22, height: 16 },
  layers: { url: layers, box: 24, x: 1, y: 1, width: 22, height: 22 },
  book: { url: book, box: 24, x: 1, y: 2, width: 22, height: 20 },
  code: { url: code, box: 22, x: 0.917, y: 4.583, width: 20.167, height: 12.833 },
  pen: { url: pen, box: 22, x: 1.833, y: 1.721, width: 18.333, height: 17.528 },
  send: { url: send, box: 20, x: 0.833, y: 0.833, width: 18.333, height: 18.333 },
  user: { url: user, box: 18, x: 3, y: 1.5, width: 12, height: 15 },
  lock: { url: lock, box: 18, x: 1.5, y: 0.75, width: 15, height: 16.5 },
  menu: { url: menu, box: 26, x: 3.25, y: 5.417, width: 19.5, height: 15.167 },
  dashboard: { url: dashboard, box: 20, x: 1.667, y: 1.667, width: 16.667, height: 16.667 },
  briefcase: { url: briefcase, box: 20, x: 0.833, y: 0.833, width: 18.333, height: 16.667 },
  folder: { url: folder, box: 20, x: 0.833, y: 1.667, width: 18.333, height: 15.833 },
  wrench: { url: wrench, box: 20, x: 1.665, y: 0.831, width: 17.504, height: 17.504 },
  file: { url: file, box: 20, x: 2.5, y: 0.833, width: 15, height: 18.333 },
  mail: { url: mail, box: 20, x: 0.833, y: 2.5, width: 18.333, height: 15 },
  archive: { url: archive, box: 20, x: 0.833, y: 1.667, width: 18.333, height: 16.667 },
  back: { url: back, box: 20, x: 3.333, y: 3.333, width: 13.333, height: 13.333 },
  logout: { url: logout, box: 20, x: 1.667, y: 1.667, width: 16.667, height: 16.667 },
  phone: { url: phone, box: 16, x: 0.741, y: 0.667, width: 14.593, height: 14.619 },
  clock: { url: clock, box: 16, x: 0.667, y: 0.667, width: 14.667, height: 14.667 },
  "chevron-down": { url: chevronDown, box: 18, x: 3.75, y: 6, width: 10.5, height: 6 },
  upload: { url: upload, box: 22, x: 1.833, y: 1.833, width: 18.333, height: 18.333 },
  search: { url: search, box: 16, x: 1.333, y: 1.333, width: 13.333, height: 13.333 },
  trash: { url: trash, box: 16, x: 1.333, y: 0.667, width: 13.333, height: 14.667 },
  plus: { url: plus, box: 18, x: 3, y: 3, width: 12, height: 12 },
  calendar: { url: calendar, box: 18, x: 1.5, y: 0.75, width: 15, height: 16.5 },
  pencil: { url: pencil, box: 16, x: 0.667, y: 0.667, width: 14.664, height: 14.664 },
  "open-new": { url: openNew, box: 18, x: 1.5, y: 1.5, width: 15, height: 15 },
  close: { url: close, box: 18, x: 3.75, y: 3.75, width: 10.5, height: 10.5 },
} satisfies Record<string, IconDefinition>;

export type IconName = keyof typeof ICONS;
