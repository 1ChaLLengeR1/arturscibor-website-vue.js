import { createRouter, createWebHistory } from "vue-router";
import store from "@/storage";
import Home from "@/views/home/page.vue";

/**
 * Strona główna ładuje się od razu; pozostałe widoki (w tym cały panel) są osobnymi
 * paczkami pobieranymi przy wejściu, więc odwiedzający stronę publiczną nie ściąga panelu.
 * `meta.auth` = trasa panelu: wymaga sesji i dostaje szkielet z boczną nawigacją (App.vue).
 */
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { name: "pass", path: "/", component: Home },
    { name: "home", path: "/home", component: Home },
    // Dawne podstrony są dziś sekcjami strony głównej; stare adresy i linki po nazwie dalej działają.
    { name: "work", path: "/work", redirect: { name: "pass", hash: "#experience" } },
    { name: "tools", path: "/tools", redirect: { name: "pass", hash: "#tools" } },
    { name: "projects", path: "/projects", redirect: { name: "pass", hash: "#projects" } },
    { name: "contact", path: "/contact", redirect: { name: "pass", hash: "#contact" } },
    {
      name: "singleproject",
      path: "/projects/project/:id",
      component: () => import("@/views/project/page.vue"),
    },
    { name: "signin", path: "/signin", component: () => import("@/views/signin/page.vue") },
    {
      name: "admindashboard",
      path: "/admin-dashboard",
      component: () => import("@/views/admin/dashboard/page.vue"),
      meta: { auth: true },
    },
    {
      name: "adminhome",
      path: "/admin-about",
      component: () => import("@/views/admin/about/page.vue"),
      meta: { auth: true },
    },
    {
      name: "adminwork",
      path: "/admin-experience",
      component: () => import("@/views/admin/experience/page.vue"),
      meta: { auth: true },
    },
    {
      name: "adminprojects",
      path: "/admin-projects",
      component: () => import("@/views/admin/projects/page.vue"),
      meta: { auth: true },
    },
    {
      name: "admintools",
      path: "/admin-tools",
      component: () => import("@/views/admin/tools/page.vue"),
      meta: { auth: true },
    },
    {
      name: "admincv",
      path: "/admin-cv",
      component: () => import("@/views/admin/cv/page.vue"),
      meta: { auth: true },
    },
    {
      name: "admincontact",
      path: "/admin-messages",
      component: () => import("@/views/admin/messages/page.vue"),
      meta: { auth: true },
    },
    {
      name: "adminfiles",
      path: "/admin-files",
      component: () => import("@/views/admin/files/page.vue"),
      meta: { auth: true },
    },
    {
      name: "not-found",
      path: "/:pathMatch(.*)*",
      component: () => import("@/views/not-found/page.vue"),
    },
  ],
  // Kotwica (`/#experience`) przewija do sekcji pod przyklejonym nagłówkiem;
  // wstecz/dalej przywraca pozycję, a zwykła zmiana podstrony zaczyna od góry.
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) {
      const header = document.querySelector("header");
      return { el: to.hash, top: header ? header.offsetHeight : 0, behavior: "smooth" };
    }
    // Ta sama podstrona (np. logo na stronie głównej): płynny powrót na górę.
    if (to.path === from.path) return { top: 0, behavior: "smooth" };
    return { top: 0 };
  },
});

// Sesja jest w Vuex (resetuje się przy każdym odświeżeniu strony), ale localStorage pamięta
// zalogowanego użytkownika — trzeba ją przywrócić raz, zanim strażnik oceni pierwszą
// nawigację, inaczej po odświeżeniu panel wyglądałby na wylogowany.
let sessionRestored: Promise<boolean> | null = null;
function ensureSessionRestored(): Promise<boolean> {
  sessionRestored ??= store.dispatch("auth/apiRestoreSession");
  return sessionRestored;
}

router.beforeEach(async (to) => {
  await ensureSessionRestored();
  if (to.meta.auth && !store.getters["auth/isLoggedIn"]) return { name: "signin" };
  return true;
});

export default router;
