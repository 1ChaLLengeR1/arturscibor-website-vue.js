import { computed, reactive, ref, watch, type ComputedRef } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import type {
  WorkItemCreatePayload,
  WorkItemResponseData,
  WorkItemUpdatePayload,
  WorkResponseData,
} from "@/api/work/types";
import { requestConfirm } from "@/utils/confirm";
import {
  CONTENT_LANGUAGES,
  hasTranslation,
  toMultiLang,
  translatedOrOther,
  type ContentLanguage,
} from "@/utils/content-language";
import { sortPositions } from "@/utils/work";
import { emptyPositionDraft, type PositionDraft } from "./experience-options";

/**
 * Stanowiska wybranej firmy: lista oraz formularz dodawania / edycji z treścią w dwóch
 * językach. Zmiana firmy zamyka formularz.
 */
export function usePositions(company: ComputedRef<WorkResponseData | null>) {
  const store = useStore();
  const { t, locale } = useI18n();

  const isGuest = computed<boolean>(() => store.getters["auth/isGuest"]);
  const positions = computed(() => sortPositions(company.value?.items ?? []));

  const mode = ref<"create" | "edit" | null>(null);
  const editingId = ref<string | null>(null);
  const draft = reactive<PositionDraft>(emptyPositionDraft());
  const contentLang = ref<ContentLanguage>("pl");
  const saving = ref(false);
  /** Trwa pobieranie treści edytowanego stanowiska w obu językach. */
  const loadingContent = ref(false);

  const canSave = computed(
    () =>
      !isGuest.value && !saving.value && !loadingContent.value && hasTranslation(draft.titles)
  );

  function close(): void {
    mode.value = null;
    editingId.value = null;
    loadingContent.value = false;
  }

  watch(() => company.value?.id, close);

  function resetForm(): void {
    Object.assign(draft, emptyPositionDraft());
    contentLang.value = locale.value === "en" ? "en" : "pl";
  }

  function openCreate(): void {
    resetForm();
    editingId.value = null;
    mode.value = "create";
  }

  async function openEdit(item: WorkItemResponseData): Promise<void> {
    const workId = company.value?.id;
    if (!workId) return;
    resetForm();
    draft.type = item.employment_type ?? "";
    draft.dateFrom = item.date_from ?? "";
    draft.dateTo = item.date_to ?? "";
    draft.skills = [...(item.skills ?? [])];
    editingId.value = item.id;
    mode.value = "edit";

    loadingContent.value = true;
    const translations: Record<string, WorkResponseData[]> | null = await store.dispatch(
      "work/apiGetWorkTranslations",
      [...CONTENT_LANGUAGES]
    );
    // W międzyczasie mogło zostać otwarte inne stanowisko albo zamknięty formularz.
    if (editingId.value !== item.id) return;
    loadingContent.value = false;
    if (!translations) {
      close();
      return;
    }
    for (const lang of CONTENT_LANGUAGES) {
      const translated = translations[lang]
        ?.find((work) => work.id === workId)
        ?.items.find((candidate) => candidate.id === item.id);
      draft.titles[lang] = translated?.title ?? "";
      draft.locations[lang] = translated?.location ?? "";
      draft.bodies[lang] = translated?.body_markdown ?? "";
    }
  }

  function sharedFields() {
    return {
      employment_type: draft.type || null,
      date_from: draft.dateFrom || null,
      date_to: draft.dateTo || null,
      skills: draft.skills.length ? [...draft.skills] : null,
    };
  }

  async function save(): Promise<void> {
    const workId = company.value?.id;
    if (!canSave.value || !mode.value || !workId) return;
    saving.value = true;

    let saved = false;
    if (mode.value === "create") {
      const payload: WorkItemCreatePayload = {
        ...sharedFields(),
        title: {
          pl: translatedOrOther(draft.titles, "pl"),
          en: translatedOrOther(draft.titles, "en"),
        },
        location: toMultiLang(draft.locations),
        body_markdown: toMultiLang(draft.bodies),
      };
      saved = await store.dispatch("work/apiCreateWorkItem", { workId, payload });
    } else if (editingId.value) {
      // Tytuł jest wymagany, więc pusty uzupełnia drugi język; pusta lokalizacja i opis
      // czyszczą tłumaczenie.
      const payloads: WorkItemUpdatePayload[] = CONTENT_LANGUAGES.map((lang) => ({
        language_code: lang,
        ...sharedFields(),
        title: translatedOrOther(draft.titles, lang),
        location: draft.locations[lang].trim() || null,
        body_markdown: draft.bodies[lang].trim() || null,
      }));
      saved = await store.dispatch("work/apiUpdateWorkItem", {
        workId,
        itemId: editingId.value,
        payloads,
      });
    }
    saving.value = false;
    if (saved) close();
  }

  function remove(item: WorkItemResponseData): void {
    const workId = company.value?.id;
    if (!workId) return;
    requestConfirm(store, {
      message: t("admin.experience.confirmDeletePosition", { name: item.title ?? "" }),
      onConfirm: async () => {
        const deleted: boolean = await store.dispatch("work/apiDeleteWorkItem", {
          workId,
          itemId: item.id,
        });
        if (deleted && editingId.value === item.id) close();
      },
    });
  }

  return {
    positions,
    mode,
    editingId,
    draft,
    contentLang,
    saving,
    loadingContent,
    canSave,
    openCreate,
    openEdit,
    close,
    save,
    remove,
  };
}
