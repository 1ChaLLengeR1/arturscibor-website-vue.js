import type { IconName } from "@/components/ui/app-icon/icons";

export interface AdminNavLink {
  /** Klucz tłumaczenia etykiety. */
  labelKey: string;
  /** Nazwa trasy w routerze. */
  routeName: string;
  icon: IconName;
}

/** Trasa, na którą trafia się po zalogowaniu. */
export const ADMIN_HOME_ROUTE = "admindashboard";

export const ADMIN_DASHBOARD_LINK: AdminNavLink = {
  labelKey: "admin.nav.dashboard",
  routeName: ADMIN_HOME_ROUTE,
  icon: "dashboard",
};

/** Grupa „Treść", kolejność jak w makiecie. */
export const ADMIN_CONTENT_LINKS: AdminNavLink[] = [
  { labelKey: "admin.nav.about", routeName: "adminhome", icon: "user" },
  { labelKey: "admin.nav.work", routeName: "adminwork", icon: "briefcase" },
  { labelKey: "admin.nav.projects", routeName: "adminprojects", icon: "folder" },
  { labelKey: "admin.nav.tools", routeName: "admintools", icon: "wrench" },
  { labelKey: "admin.nav.cv", routeName: "admincv", icon: "file" },
  { labelKey: "admin.nav.messages", routeName: "admincontact", icon: "mail" },
  { labelKey: "admin.nav.files", routeName: "adminfiles", icon: "archive" },
];
