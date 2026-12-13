import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { useStore } from "vuex";
import { LOCALE_STORAGE_KEY, SUPPORTED_LOCALES, type SupportedLocale } from "@/utils/i18n";

/**
 * Akcje Vuex zależne od języka (przyjmują `lang`) — treści z backendu są tłumaczone
 * po stronie API, więc po zmianie języka trzeba je pobrać ponownie dla bieżącej trasy.
 */
const LANG_REFRESH_ACTIONS: Record<string, string[]> = {
  pass: ["aboutme/apiGetAboutMe", "work/apiGetWorkCollection"],
  home: ["aboutme/apiGetAboutMe", "work/apiGetWorkCollection"],
  tools: ["tools/apiGetToolsCollection"],
  projects: ["projects/apiGetProjectsCollection"],
};

export function useLocaleSwitch() {
  const { locale } = useI18n();
  const route = useRoute();
  const store = useStore();

  function setLocale(code: SupportedLocale): void {
    if (locale.value === code) return;
    locale.value = code;
    localStorage.setItem(LOCALE_STORAGE_KEY, code);
    document.documentElement.setAttribute("lang", code);

    const actions = LANG_REFRESH_ACTIONS[String(route.name)] ?? [];
    actions.forEach((action) => store.dispatch(action, code));
  }

  return { locale, locales: SUPPORTED_LOCALES, setLocale };
}
