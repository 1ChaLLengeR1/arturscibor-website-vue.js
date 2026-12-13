import { computed, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import type {
  ProjectCreatePayload,
  ProjectResponseData,
  ProjectUpdatePayload,
} from "@/api/projects/types";
import type { MultiLangText } from "@/api/common/types";
import { requestConfirm } from "@/utils/confirm";
import {
  CONTENT_LANGUAGES,
  hasTranslation,
  translatedOrOther,
  type ContentLanguage,
  type Translated,
} from "@/utils/content-language";
import { nextOrder, parseOrder } from "@/utils/form";
import { emptyDraft, type ProjectDraft } from "./project-options";

/** Kolejność z panelu (`numeric`); projekty bez niej na końcu, potem alfabetycznie. */
function byOrder(a: ProjectResponseData, b: ProjectResponseData): number {
  return (
    (a.numeric ?? Number.MAX_SAFE_INTEGER) - (b.numeric ?? Number.MAX_SAFE_INTEGER) ||
    a.name.localeCompare(b.name)
  );
}

/** Tłumaczenia do utworzenia projektu: pusty język uzupełnia drugi; nic nie wpisano → `null`. */
function toMultiLang(values: Translated): MultiLangText | null {
  if (!hasTranslation(values)) return null;
  return { pl: translatedOrOther(values, "pl"), en: translatedOrOther(values, "en") };
}

/**
 * Stan widoku projektów: lista oraz formularz dodawania / edycji z treścią w dwóch językach
 * i zdjęciami wgrywanymi przy zapisie.
 */
export function useProjects() {
  const store = useStore();
  const { t, locale } = useI18n();

  const isGuest = computed<boolean>(() => store.getters["auth/isGuest"]);
  const collection = computed<ProjectResponseData[]>(() => store.getters["projects/collection"]);
  const projects = computed(() => [...collection.value].sort(byOrder));

  // Lista jest w języku interfejsu; przy jego zmianie odświeża ją przełącznik języka.
  store.dispatch("projects/apiGetProjectsCollection", locale.value);

  const mode = ref<"create" | "edit" | null>(null);
  const editingId = ref<string | null>(null);
  const draft = reactive<ProjectDraft>(emptyDraft());
  const contentLang = ref<ContentLanguage>("pl");
  /** Zdjęcia wybrane do wgrania przy zapisie. */
  const pendingImages = ref<File[]>([]);
  const saving = ref(false);
  /** Trwa pobieranie treści edytowanego projektu w obu językach. */
  const loadingContent = ref(false);

  /** Edytowany projekt w aktualnym stanie store'u (m.in. bieżące zdjęcia). */
  const editing = computed(
    () => collection.value.find((project) => project.id === editingId.value) ?? null
  );
  const currentImages = computed(() => editing.value?.images ?? []);

  const canSave = computed(
    () => !isGuest.value && !saving.value && !loadingContent.value && draft.name.trim() !== ""
  );

  function resetForm(): void {
    Object.assign(draft, emptyDraft());
    pendingImages.value = [];
    contentLang.value = locale.value === "en" ? "en" : "pl";
  }

  function openCreate(): void {
    resetForm();
    draft.order = nextOrder(collection.value);
    editingId.value = null;
    mode.value = "create";
  }

  async function openEdit(project: ProjectResponseData): Promise<void> {
    resetForm();
    draft.name = project.name;
    draft.type = project.project_type ?? "";
    draft.level = project.level ?? "";
    draft.startedAt = project.started_at ?? "";
    draft.completedAt = project.completed_at ?? "";
    draft.order = project.numeric === null ? "" : String(project.numeric);
    draft.support = project.is_support ?? false;
    draft.liveUrl = project.live_url ?? "";
    draft.githubUrl = project.github_url ?? "";
    draft.technologies = [...project.technologies];
    editingId.value = project.id;
    mode.value = "edit";

    loadingContent.value = true;
    const translations: Record<string, ProjectResponseData> | null = await store.dispatch(
      "projects/apiGetProjectTranslations",
      { projectId: project.id, langs: [...CONTENT_LANGUAGES] }
    );
    // W międzyczasie mógł zostać otwarty inny projekt albo zamknięty formularz.
    if (editingId.value !== project.id) return;
    loadingContent.value = false;
    if (!translations) {
      close();
      return;
    }
    for (const lang of CONTENT_LANGUAGES) {
      draft.shortDescriptions[lang] = translations[lang]?.short_description ?? "";
      draft.descriptions[lang] = translations[lang]?.description ?? "";
      draft.roles[lang] = translations[lang]?.role ?? "";
    }
  }

  function close(): void {
    mode.value = null;
    editingId.value = null;
    loadingContent.value = false;
    pendingImages.value = [];
  }

  function sharedFields() {
    return {
      name: draft.name.trim(),
      level: draft.level || null,
      project_type: draft.type || null,
      technologies: draft.technologies.length ? [...draft.technologies] : null,
      github_url: draft.githubUrl.trim() || null,
      live_url: draft.liveUrl.trim() || null,
      started_at: draft.startedAt || null,
      completed_at: draft.completedAt || null,
      is_support: draft.support,
      numeric: parseOrder(draft.order),
    };
  }

  async function save(): Promise<void> {
    if (!canSave.value || !mode.value) return;
    saving.value = true;

    let projectId = editingId.value;
    let saved = false;
    if (mode.value === "create") {
      const payload: ProjectCreatePayload = {
        ...sharedFields(),
        short_description: toMultiLang(draft.shortDescriptions),
        description: toMultiLang(draft.descriptions),
        role: toMultiLang(draft.roles),
      };
      const created: ProjectResponseData | null = await store.dispatch(
        "projects/apiCreateProject",
        payload
      );
      projectId = created?.id ?? null;
      saved = created !== null;
    } else if (projectId) {
      // Przy edycji pusty tekst czyści tłumaczenie — nie uzupełniamy go drugim językiem.
      const payloads: ProjectUpdatePayload[] = CONTENT_LANGUAGES.map((lang) => ({
        language_code: lang,
        ...sharedFields(),
        short_description: draft.shortDescriptions[lang].trim() || null,
        description: draft.descriptions[lang].trim() || null,
        role: draft.roles[lang].trim() || null,
      }));
      saved = await store.dispatch("projects/apiUpdateProject", { projectId, payloads });
    }

    let imagesSaved = true;
    if (saved && projectId && pendingImages.value.length) {
      imagesSaved = await store.dispatch("projects/apiUploadProjectImages", {
        projectId,
        files: pendingImages.value,
      });
    }
    saving.value = false;
    if (!saved) return;
    if (imagesSaved) {
      close();
      return;
    }
    // Projekt jest zapisany, ale nie wszystkie zdjęcia weszły — zostawiamy formularz otwarty
    // w trybie edycji; to, co się wgrało, jest już na liście bieżących zdjęć.
    pendingImages.value = [];
    editingId.value = projectId;
    mode.value = "edit";
  }

  function removeImage(fileId: string): void {
    const projectId = editingId.value;
    if (!projectId) return;
    requestConfirm(store, {
      message: t("admin.projects.confirmRemoveImage"),
      onConfirm: () => store.dispatch("projects/apiDetachProjectImage", { projectId, fileId }),
    });
  }

  function remove(project: ProjectResponseData): void {
    requestConfirm(store, {
      message: t("admin.projects.confirmDeleteProject", { name: project.name }),
      onConfirm: async () => {
        const deleted: boolean = await store.dispatch("projects/apiDeleteProject", project.id);
        if (deleted && editingId.value === project.id) close();
      },
    });
  }

  return {
    isGuest,
    projects,
    mode,
    editingId,
    draft,
    contentLang,
    pendingImages,
    currentImages,
    saving,
    loadingContent,
    canSave,
    openCreate,
    openEdit,
    close,
    save,
    removeImage,
    remove,
  };
}
