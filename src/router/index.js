import { createRouter, createWebHistory } from "vue-router";

//DefaultPanel
import Home from "../views/home/page.vue";
import SignIn from "../views/signin/page.vue";
import Page404 from "../views/Page404.vue";
import Project from "../views/project/page.vue";

//Vuex
import store from "../storage";

//Admin Panel
import AdminDashboard from "../views/admin/dashboard/page.vue";
import AdminCv from "../views/admin/cv/page.vue";
import AdminFiles from "../views/admin/files/page.vue";
import AdminHome from "../views/admin/AdminHome.vue";
import AdminTools from "../views/admin/tools/page.vue";
import AdminProjects from "../views/admin/projects/page.vue";
import AdminMessages from "../views/admin/messages/page.vue";
import AdminWork from "../views/admin/experience/page.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      name: "pass",
      path: "/",
      component: Home,
    },
    {
      name: "home",
      path: "/home",
      component: Home,
    },
    {
      // Doświadczenie jest sekcją strony głównej; stary adres i linki po nazwie dalej działają.
      name: "work",
      path: "/work",
      redirect: { name: "pass", hash: "#experience" },
    },
    {
      name: "tools",
      path: "/tools",
      // Narzędzia są sekcją strony głównej; stary adres i linki po nazwie dalej działają.
      redirect: { name: "pass", hash: "#tools" },
    },
    {
      name: "projects",
      path: "/projects",
      // Lista projektów jest sekcją strony głównej; stary adres i linki po nazwie dalej działają.
      redirect: { name: "pass", hash: "#projects" },
    },
    {
      name: "contact",
      path: "/contact",
      // Kontakt jest sekcją strony głównej; stary adres i linki po nazwie dalej działają.
      redirect: { name: "pass", hash: "#contact" },
    },
    {
      name: "signin",
      path: "/signin",
      component: SignIn,
    },
    {
      name: "singleproject",
      path: '/projects/project/:id',
      component: Project
    },
    {
      name: "admindashboard",
      path: "/admin-dashboard",
      component: AdminDashboard,
      meta: { auth: true },
    },
    {
      name: "adminhome",
      path: "/admin-about",
      component: AdminHome,
      meta: { auth: true },
    },
    {
      name: "admintools",
      path: "/admin-tools",
      component: AdminTools,
      meta: { auth: true },
    },
    {
      name: "adminprojects",
      path: "/admin-projects",
      component: AdminProjects,
      meta: { auth: true },
    },
    {
      name: 'admincontact',
      path: "/admin-messages",
      component: AdminMessages,
      meta: {auth: true}
    },
    {
      name: "adminwork",
      path: "/admin-experience",
      component: AdminWork,
      meta: { auth: true },
    },
    {
      name: "admincv",
      path: "/admin-cv",
      component: AdminCv,
      meta: { auth: true },
    },
    {
      name: "adminfiles",
      path: "/admin-files",
      component: AdminFiles,
      meta: { auth: true },
    },
    {
      name: "not-found",
      path: "/:pathMatch(.*)*",
      component: Page404,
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
  linkActiveClass: "active-link",
  linkExactActiveClass: "exact-active-link",
});

// Sesja jest w Vuex (resetuje się przy każdym odświeżeniu strony), ale localStorage
// pamięta zalogowanego użytkownika - trzeba ją przywrócić raz, zanim ta strażniczka
// oceni pierwszą nawigację, inaczej po odświeżeniu na dowolnej stronie (nie tylko
// /signin) admin wygląda jak wylogowany, dopóki nie trafi ręcznie na /signin.
let sessionRestored = null;
function ensureSessionRestored() {
  if (!sessionRestored) {
    sessionRestored = store.dispatch("auth/apiRestoreSession");
  }
  return sessionRestored;
}

router.beforeEach(async (to, from, next) => {
  await ensureSessionRestored();

  const options = store.getters["auth/optionsTokens"];

  if (
    to.meta.auth &&
    options.id_user === null &&
    options.type === null &&
    options.access_token === null &&
    options.refresh_token === null
  ) {
    next("/signin");
  } else {
    next();
  }
});

export default router;
