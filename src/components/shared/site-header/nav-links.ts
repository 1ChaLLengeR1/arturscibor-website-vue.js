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
 * Kolejność jak w makiecie. Sekcje już przeniesione na stronę główną mają `hash`;
 * pozostałe linki prowadzą do starych podstron, dopóki ich sekcje nie powstaną.
 * „Pasje" dojdą razem z sekcją.
 */
export const SITE_NAV_LINKS: SiteNavLink[] = [
  { labelKey: "nav.work", routeName: HOME_ROUTE, hash: "#experience" },
  { labelKey: "nav.projects", routeName: HOME_ROUTE, hash: "#projects" },
  { labelKey: "nav.tools", routeName: HOME_ROUTE, hash: "#tools" },
  { labelKey: "nav.about", routeName: "home" },
  { labelKey: "nav.contact", routeName: "contact" },
  { labelKey: "nav.demo", routeName: "signin", accent: true },
];
