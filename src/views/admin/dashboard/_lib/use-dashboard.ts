import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import type { ContactResponseData } from "@/api/contact/types";
import type { DashboardResponseData } from "@/api/dashboard/types";
import type { ProjectResponseData } from "@/api/projects/types";
import type { ToolResponseData } from "@/api/tools/types";
import type { IconName } from "@/components/ui/app-icon/icons";
import type { SupportedLocale } from "@/utils/i18n";
import { pluralForm } from "@/utils/plural";

export interface DashboardStat {
  key: string;
  icon: IconName;
  label: string;
  value: number | null;
  caption: string;
}

/**
 * Dane Dashboardu: liczniki z `/admin/dashboard`, a podpisy kafli „Projekty" i „Narzędzia"
 * (wsparcie, kategorie) z publicznych list — tych liczb endpoint dashboardu nie zwraca.
 */
export function useDashboard() {
  const store = useStore();
  const { t, locale } = useI18n();

  store.dispatch("dashboard/apiGetDashboard");
  store.dispatch("projects/apiGetProjectsCollection", locale.value);
  store.dispatch("tools/apiGetToolsCollection", locale.value);

  const data = computed<DashboardResponseData | null>(() => store.getters["dashboard/data"]);
  const messages = computed<ContactResponseData[]>(() => store.getters["dashboard/recentMessages"]);
  const projects = computed<ProjectResponseData[]>(() => store.getters["projects/collection"]);
  const tools = computed<ToolResponseData[]>(() => store.getters["tools/collection"]);

  const stats = computed<DashboardStat[]>(() => {
    const lang = locale.value as SupportedLocale;
    const content = data.value?.content;
    const plural = (key: string, count: number) =>
      t(`admin.dashboard.stats.${key}.${pluralForm(count, lang)}`, { count });

    const supported = projects.value.filter((project) => project.is_support).length;
    const categories = new Set(tools.value.map((tool) => tool.category).filter(Boolean)).size;

    return [
      {
        key: "projects",
        icon: "folder",
        label: t("admin.nav.projects"),
        value: content?.projects ?? null,
        caption: supported ? plural("supported", supported) : "",
      },
      {
        key: "work",
        icon: "briefcase",
        label: t("admin.nav.work"),
        value: content?.work ?? null,
        caption: content ? `${plural("companies", content.work)} · ${plural("positions", content.work_items)}` : "",
      },
      {
        key: "tools",
        icon: "wrench",
        label: t("admin.nav.tools"),
        value: content?.tools ?? null,
        caption: categories ? plural("categories", categories) : "",
      },
      {
        key: "messages",
        icon: "mail",
        label: t("admin.nav.messages"),
        value: data.value?.contact.unread ?? null,
        caption: data.value ? plural("unread", data.value.contact.unread) : "",
      },
    ];
  });

  return { data, stats, messages };
}
