import { computed, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import type {
  AboutMeCardCreatePayload,
  AboutMeCardData,
  AboutMeCardUpdatePayload,
} from "@/api/aboutme/types";
import { CARD_ICON_KEYS } from "@/utils/about-cards";
import { requestConfirm } from "@/utils/confirm";
import {
  CONTENT_LANGUAGES,
  hasTranslation,
  toMultiLang,
  translatedOrOther,
  type ContentLanguage,
} from "@/utils/content-language";
import { parseOrder } from "@/utils/form";
import { emptyCardDraft, type CardDraft } from "./about-options";

/**
 * Karty sekcji „O mnie": lista oraz formularz dodawania / edycji z treścią w dwóch językach.
 */
export function useCards() {
  const store = useStore();
  const { t, locale } = useI18n();

  const isGuest = computed<boolean>(() => store.getters["auth/isGuest"]);
  const collection = computed<AboutMeCardData[]>(() => store.getters["aboutme/cards"]);
  const cards = computed(() => [...collection.value].sort((a, b) => a.sort_order - b.sort_order));

  // Lista jest w języku interfejsu; przy jego zmianie odświeża ją przełącznik języka.
  store.dispatch("aboutme/apiGetAboutMeCards", locale.value);

  const mode = ref<"create" | "edit" | null>(null);
  const editingId = ref<string | null>(null);
  const draft = reactive<CardDraft>(emptyCardDraft());
  const contentLang = ref<ContentLanguage>("pl");
  const saving = ref(false);
  /** Trwa pobieranie treści edytowanej karty w obu językach. */
  const loadingContent = ref(false);

  const canSave = computed(
    () =>
      !isGuest.value &&
      !saving.value &&
      !loadingContent.value &&
      draft.icon !== "" &&
      hasTranslation(draft.titles)
  );

  function resetForm(): void {
    Object.assign(draft, emptyCardDraft());
    contentLang.value = locale.value === "en" ? "en" : "pl";
  }

  function close(): void {
    mode.value = null;
    editingId.value = null;
    loadingContent.value = false;
  }

  function openCreate(): void {
    resetForm();
    draft.icon = CARD_ICON_KEYS[0];
    draft.order = String(Math.max(0, ...collection.value.map((card) => card.sort_order)) + 1);
    editingId.value = null;
    mode.value = "create";
  }

  async function openEdit(card: AboutMeCardData): Promise<void> {
    resetForm();
    draft.icon = card.icon;
    draft.order = String(card.sort_order);
    editingId.value = card.id;
    mode.value = "edit";

    loadingContent.value = true;
    const translations: Record<string, AboutMeCardData[]> | null = await store.dispatch(
      "aboutme/apiGetAboutMeCardTranslations",
      [...CONTENT_LANGUAGES]
    );
    // W międzyczasie mogła zostać otwarta inna karta albo zamknięty formularz.
    if (editingId.value !== card.id) return;
    loadingContent.value = false;
    if (!translations) {
      close();
      return;
    }
    for (const lang of CONTENT_LANGUAGES) {
      const translated = translations[lang]?.find((candidate) => candidate.id === card.id);
      draft.titles[lang] = translated?.title ?? "";
      draft.subtitles[lang] = translated?.subtitle ?? "";
      draft.descriptions[lang] = translated?.description ?? "";
    }
  }

  async function save(): Promise<void> {
    if (!canSave.value || !mode.value) return;
    saving.value = true;

    const sortOrder = parseOrder(draft.order) ?? 0;
    let saved = false;
    if (mode.value === "create") {
      const payload: AboutMeCardCreatePayload = {
        icon: draft.icon,
        title: {
          pl: translatedOrOther(draft.titles, "pl"),
          en: translatedOrOther(draft.titles, "en"),
        },
        subtitle: toMultiLang(draft.subtitles),
        description: toMultiLang(draft.descriptions),
        sort_order: sortOrder,
      };
      saved = await store.dispatch("aboutme/apiCreateAboutMeCard", payload);
    } else if (editingId.value) {
      // Tytuł jest wymagany, więc pusty uzupełnia drugi język; pusty podtytuł i opis
      // czyszczą tłumaczenie.
      const payloads: AboutMeCardUpdatePayload[] = CONTENT_LANGUAGES.map((lang) => ({
        language_code: lang,
        icon: draft.icon,
        title: translatedOrOther(draft.titles, lang),
        subtitle: draft.subtitles[lang].trim() || null,
        description: draft.descriptions[lang].trim() || null,
        sort_order: sortOrder,
      }));
      saved = await store.dispatch("aboutme/apiUpdateAboutMeCard", {
        cardId: editingId.value,
        payloads,
      });
    }
    saving.value = false;
    if (saved) close();
  }

  function remove(card: AboutMeCardData): void {
    requestConfirm(store, {
      message: t("admin.about.confirmDeleteCard", { name: card.title ?? "" }),
      onConfirm: async () => {
        const deleted: boolean = await store.dispatch("aboutme/apiDeleteAboutMeCard", card.id);
        if (deleted && editingId.value === card.id) close();
      },
    });
  }

  return {
    cards,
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
