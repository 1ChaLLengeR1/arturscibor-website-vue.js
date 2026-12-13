export interface SiteNavLink {
  /** Klucz tłumaczenia etykiety. */
  labelKey: string;
  /** Nazwa trasy w routerze. */
  routeName: string;
  /** Wyróżniony link (kolor akcentu także poza stanem aktywnym). */
  accent?: boolean;
}

/**
 * Kolejność jak w makiecie. Docelowo linki przewijają do sekcji strony głównej;
 * do czasu jej przebudowy prowadzą do istniejących podstron. „Pasje" dojdą razem z sekcją.
 */
export const SITE_NAV_LINKS: SiteNavLink[] = [
  { labelKey: "nav.work", routeName: "work" },
  { labelKey: "nav.projects", routeName: "projects" },
  { labelKey: "nav.tools", routeName: "tools" },
  { labelKey: "nav.about", routeName: "home" },
  { labelKey: "nav.contact", routeName: "contact" },
  { labelKey: "nav.demo", routeName: "signin", accent: true },
];
