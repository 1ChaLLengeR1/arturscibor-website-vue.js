import { computed, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import type {
  ToolCategory,
  ToolCreatePayload,
  ToolResponseData,
  ToolUpdatePayload,
} from "@/api/tools/types";
import { requestConfirm } from "@/utils/confirm";
import {
  CONTENT_LANGUAGES,
  hasTranslation,
  translatedOrOther,
  type ContentLanguage,
} from "@/utils/content-language";
import { nextOrder, parseOrder } from "@/utils/form";
import { emptyDraft, LIST_PREVIEW_SIZE, type ToolDraft } from "./tool-options";

/** Kolejność z panelu (`numeric`); narzędzia bez niej na końcu, potem alfabetycznie. */
function byOrder(a: ToolResponseData, b: ToolResponseData): number {
  return (
    (a.numeric ?? Number.MAX_SAFE_INTEGER) - (b.numeric ?? Number.MAX_SAFE_INTEGER) ||
    (a.name ?? "").localeCompare(b.name ?? "")
  );
}

/**
 * Stan widoku narzędzi: lista z filtrem kategorii i wyszukiwarką oraz formularz dodawania /
 * edycji z treścią w dwóch językach i logo wgrywanym przy zapisie.
 */
export function useTools() {
  const store = useStore();
  const { t, locale } = useI18n();

  const isGuest = computed<boolean>(() => store.getters["auth/isGuest"]);
  const tools = computed<ToolResponseData[]>(() => store.getters["tools/collection"]);

  // Lista jest w języku interfejsu; przy jego zmianie odświeża ją przełącznik języka.
  store.dispatch("tools/apiGetToolsCollection", locale.value);

  // --- lista -----------------------------------------------------------------------------
  const category = ref<ToolCategory | "">("");
  const search = ref("");
  const showAll = ref(false);

  const filtered = computed(() => {
    const phrase = search.value.trim().toLowerCase();
    return tools.value
      .filter((tool) => !category.value || tool.category === category.value)
      .filter((tool) => !phrase || (tool.name ?? "").toLowerCase().includes(phrase))
      .sort(byOrder);
  });
  const visible = computed(() =>
    showAll.value ? filtered.value : filtered.value.slice(0, LIST_PREVIEW_SIZE)
  );

  // --- formularz -------------------------------------------------------------------------
  const mode = ref<"create" | "edit" | null>(null);
  const editingId = ref<string | null>(null);
  const draft = reactive<ToolDraft>(emptyDraft());
  const contentLang = ref<ContentLanguage>("pl");
  const pendingLogo = ref<File | null>(null);
  const saving = ref(false);
  /** Trwa pobieranie treści edytowanego narzędzia w obu językach. */
  const loadingContent = ref(false);

  /** Edytowane narzędzie w aktualnym stanie store'u (m.in. bieżące logo). */
  const editing = computed(() => tools.value.find((tool) => tool.id === editingId.value) ?? null);
  const currentLogo = computed(() => editing.value?.images[0] ?? null);

  const canSave = computed(
    () =>
      !isGuest.value &&
      !saving.value &&
      !loadingContent.value &&
      hasTranslation(draft.names)
  );

  function resetForm(): void {
    Object.assign(draft, emptyDraft());
    pendingLogo.value = null;
    contentLang.value = locale.value === "en" ? "en" : "pl";
  }

  function openCreate(): void {
    resetForm();
    draft.order = nextOrder(tools.value);
    editingId.value = null;
    mode.value = "create";
  }

  async function openEdit(tool: ToolResponseData): Promise<void> {
    resetForm();
    draft.category = tool.category ?? "";
    draft.order = tool.numeric === null ? "" : String(tool.numeric);
    draft.link = tool.link ?? "";
    draft.progress = tool.progress ?? 0;
    editingId.value = tool.id;
    mode.value = "edit";

    loadingContent.value = true;
    const translations: Record<string, ToolResponseData | null> | null = await store.dispatch(
      "tools/apiGetToolTranslations",
      { toolId: tool.id, langs: [...CONTENT_LANGUAGES] }
    );
    // W międzyczasie mogło zostać otwarte inne narzędzie albo zamknięty formularz.
    if (editingId.value !== tool.id) return;
    loadingContent.value = false;
    if (!translations) {
      close();
      return;
    }
    for (const lang of CONTENT_LANGUAGES) {
      draft.names[lang] = translations[lang]?.name ?? "";
      draft.descriptions[lang] = translations[lang]?.information ?? "";
    }
  }

  function close(): void {
    mode.value = null;
    editingId.value = null;
    loadingContent.value = false;
    pendingLogo.value = null;
  }

  function sharedFields() {
    return {
      progress: draft.progress,
      numeric: parseOrder(draft.order),
      link: draft.link.trim() || null,
      category: draft.category || null,
    };
  }

  async function save(): Promise<void> {
    if (!canSave.value || !mode.value) return;
    saving.value = true;

    let toolId = editingId.value;
    let saved = false;
    if (mode.value === "create") {
      const description = translatedOrOther(draft.descriptions, "pl");
      const payload: ToolCreatePayload = {
        name: { pl: translatedOrOther(draft.names, "pl"), en: translatedOrOther(draft.names, "en") },
        information: description
          ? { pl: description, en: translatedOrOther(draft.descriptions, "en") }
          : null,
        ...sharedFields(),
      };
      const created: ToolResponseData | null = await store.dispatch("tools/apiCreateTool", payload);
      toolId = created?.id ?? null;
      saved = created !== null;
    } else if (toolId) {
      const payloads: ToolUpdatePayload[] = CONTENT_LANGUAGES.map((lang) => ({
        language_code: lang,
        name: translatedOrOther(draft.names, lang),
        // Opisu nie uzupełniamy drugim językiem — pusty czyści tłumaczenie.
        information: draft.descriptions[lang].trim() || null,
        ...sharedFields(),
      }));
      saved = await store.dispatch("tools/apiUpdateTool", { toolId, payloads });
    }

    if (saved && toolId && pendingLogo.value) {
      await store.dispatch("tools/apiSetToolLogo", {
        toolId,
        file: pendingLogo.value,
        replacedFileIds: (editing.value?.images ?? []).map((image) => image.file_id),
      });
    }
    saving.value = false;
    if (saved) close();
  }

  function removeLogo(): void {
    const toolId = editingId.value;
    const logo = currentLogo.value;
    if (!toolId || !logo) return;
    requestConfirm(store, {
      message: t("admin.tools.confirmRemoveLogo"),
      onConfirm: () =>
        store.dispatch("tools/apiDetachToolImage", { toolId, fileId: logo.file_id }),
    });
  }

  function remove(tool: ToolResponseData): void {
    requestConfirm(store, {
      message: t("admin.tools.confirmDeleteTool", { name: tool.name ?? "" }),
      onConfirm: async () => {
        const deleted: boolean = await store.dispatch("tools/apiDeleteTool", tool.id);
        if (deleted && editingId.value === tool.id) close();
      },
    });
  }

  return {
    isGuest,
    total: computed(() => tools.value.length),
    filtered,
    visible,
    category,
    search,
    showAll,
    mode,
    editingId,
    draft,
    contentLang,
    pendingLogo,
    currentLogo,
    saving,
    loadingContent,
    canSave,
    openCreate,
    openEdit,
    close,
    save,
    removeLogo,
    remove,
  };
}
