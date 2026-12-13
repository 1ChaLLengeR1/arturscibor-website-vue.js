import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { useStore } from "vuex";
import type { ProjectResponseData } from "@/api/projects/types";
import { sortProjects } from "@/utils/projects";

export type ProjectStatus = "loading" | "ready" | "missing";

/**
 * Projekt z adresu (`/projects/project/:id` — slug albo id) plus pozostałe projekty
 * do sekcji „Zobacz też". Pobiera dane ponownie po zmianie adresu i języka.
 */
export function useProject() {
  const route = useRoute();
  const store = useStore();
  const { locale } = useI18n();

  const status = ref<ProjectStatus>("loading");
  const param = computed(() => String(route.params.id ?? ""));

  // Store trzyma ostatnio otwarty projekt — pokazujemy go tylko, gdy pasuje do adresu,
  // żeby po przejściu do innego projektu nie mignął poprzedni.
  const project = computed<ProjectResponseData | null>(() => {
    const stored: ProjectResponseData | null = store.getters["projects/project"];
    if (!stored) return null;
    return stored.slug === param.value || stored.id === param.value ? stored : null;
  });

  const others = computed(() =>
    sortProjects(store.getters["projects/collection"] as ProjectResponseData[]).filter(
      (item) => item.id !== project.value?.id
    )
  );

  async function load(): Promise<void> {
    const requested = param.value;
    // Pusty parametr = wychodzimy z tej trasy.
    if (!requested) return;
    if (!project.value) status.value = "loading";

    await Promise.all([
      store.dispatch("projects/apiGetProject", { projectId: requested, lang: locale.value }),
      store.dispatch("projects/apiGetProjectsCollection", locale.value),
    ]);

    // W międzyczasie adres mógł się zmienić — wynik starszego zapytania pomijamy.
    if (requested !== param.value) return;
    status.value = project.value ? "ready" : "missing";
  }

  watch([param, locale], load, { immediate: true });

  return { project, others, status };
}
