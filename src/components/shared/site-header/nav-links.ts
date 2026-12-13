export interface SiteNavLink {
  /** Klucz tłumaczenia etykiety. */
  labelKey: string;
  /** Nazwa trasy w routerze. */
  routeName: string;
  /** Kotwica sekcji strony głównej (z `#`) — link przewija do sekcji zamiast zmieniać podstronę. */
  hash?: string;
  /** Wyróżniony link (kolor akcentu także poza stanem aktywnym). */
  accent?: boolean;
}

/** Trasa strony głównej, na której leżą sekcje z kotwicami. */
export const HOME_ROUTE = "pass";

/**
 * Kolejność jak w makiecie. Linki z `hash` przewijają do sekcji strony głównej.
 */
export const SITE_NAV_LINKS: SiteNavLink[] = [
  { labelKey: "nav.work", routeName: HOME_ROUTE, hash: "#experience" },
  { labelKey: "nav.projects", routeName: HOME_ROUTE, hash: "#projects" },
  { labelKey: "nav.tools", routeName: HOME_ROUTE, hash: "#tools" },
  { labelKey: "nav.about", routeName: HOME_ROUTE, hash: "#about" },
  { labelKey: "nav.contact", routeName: HOME_ROUTE, hash: "#contact" },
  { labelKey: "nav.demo", routeName: "signin", accent: true },
];
