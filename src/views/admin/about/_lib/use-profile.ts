import { computed, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import type {
  AboutMeImageData,
  AboutMeResponseData,
  AboutMeUpdatePayload,
} from "@/api/aboutme/types";
import { requestConfirm } from "@/utils/confirm";
import { CONTENT_LANGUAGES, type ContentLanguage } from "@/utils/content-language";
import { emptyProfileDraft, type ProfileDraft } from "./about-options";

/**
 * Formularze „Hero" i „Długi opis": treść w dwóch językach pobierana przy wejściu, zapis
 * osobno dla każdej karty, zdjęcia wgrywane przy zapisie „Hero".
 */
export function useProfile() {
  const store = useStore();
  const { t, locale } = useI18n();

  const isGuest = computed<boolean>(() => store.getters["auth/isGuest"]);
  const data = computed<AboutMeResponseData | null>(() => store.getters["aboutme/data"]);
  const images = computed<AboutMeImageData[]>(() =>
    [...(data.value?.images ?? [])].sort((a, b) => a.sort_order - b.sort_order)
  );

  const draft = reactive<ProfileDraft>(emptyProfileDraft());
  /** Ostatnio pobrana / zapisana treść — do niej wraca „Anuluj". */
  let saved: ProfileDraft = emptyProfileDraft();

  const initialLang: ContentLanguage = locale.value === "en" ? "en" : "pl";
  const heroLang = ref<ContentLanguage>(initialLang);
  const bodyLang = ref<ContentLanguage>(initialLang);
  const pendingImages = ref<File[]>([]);
  const loading = ref(true);
  /** Treści nie udało się pobrać — zapis nadpisałby ją pustymi polami. */
  const loaded = ref(false);
  const savingHero = ref(false);
  const savingBody = ref(false);

  const canSave = computed(() => !isGuest.value && loaded.value);
  const canSaveHero = computed(() => canSave.value && !savingHero.value);
  const canSaveBody = computed(() => canSave.value && !savingBody.value);

  function snapshot(): ProfileDraft {
    return JSON.parse(JSON.stringify(draft));
  }

  async function load(): Promise<void> {
    // Zdjęcia (wspólne dla języków) siedzą w store; lista jest odświeżana po zmianach.
    store.dispatch("aboutme/apiGetAboutMe", locale.value);
    const translations: Record<string, AboutMeResponseData | null> | null = await store.dispatch(
      "aboutme/apiGetAboutMeTranslations",
      [...CONTENT_LANGUAGES]
    );
    loading.value = false;
    if (!translations) return;
    draft.name = translations.pl?.name ?? translations.en?.name ?? "";
    for (const lang of CONTENT_LANGUAGES) {
      draft.jobTitles[lang] = translations[lang]?.job_title ?? "";
      draft.headlines[lang] = translations[lang]?.headline ?? "";
      draft.shortDescriptions[lang] = translations[lang]?.short_description ?? "";
      draft.bodies[lang] = translations[lang]?.body_markdown ?? "";
    }
    saved = snapshot();
    loaded.value = true;
  }
  load();

  /** Cofa niezapisane zmiany w „Hero" (długi opis zostaje). */
  function resetHero(): void {
    draft.name = saved.name;
    Object.assign(draft.jobTitles, saved.jobTitles);
    Object.assign(draft.headlines, saved.headlines);
    Object.assign(draft.shortDescriptions, saved.shortDescriptions);
    pendingImages.value = [];
  }

  async function saveHero(): Promise<void> {
    if (!canSaveHero.value) return;
    savingHero.value = true;
    // Pusty tekst czyści pole w danym języku.
    const payloads: AboutMeUpdatePayload[] = CONTENT_LANGUAGES.map((lang) => ({
      language_code: lang,
      name: draft.name.trim() || null,
      job_title: draft.jobTitles[lang].trim() || null,
      headline: draft.headlines[lang].trim() || null,
      short_description: draft.shortDescriptions[lang].trim() || null,
    }));
    const ok: boolean = await store.dispatch("aboutme/apiSaveAboutMe", payloads);
    if (ok) {
      saved = { ...snapshot(), bodies: saved.bodies };
      if (pendingImages.value.length) {
        await store.dispatch("aboutme/apiUploadAboutMeImages", pendingImages.value);
        // To, co się wgrało, jest już na liście zdjęć; reszty nie ponawiamy po cichu.
        pendingImages.value = [];
      }
    }
    savingHero.value = false;
  }

  async function saveBody(): Promise<void> {
    if (!canSaveBody.value) return;
    savingBody.value = true;
    const payloads: AboutMeUpdatePayload[] = CONTENT_LANGUAGES.map((lang) => ({
      language_code: lang,
      body_markdown: draft.bodies[lang].trim() || null,
    }));
    const ok: boolean = await store.dispatch("aboutme/apiSaveAboutMe", payloads);
    if (ok) saved = { ...saved, bodies: { ...draft.bodies } };
    savingBody.value = false;
  }

  function removeImage(fileId: string): void {
    requestConfirm(store, {
      message: t("admin.about.confirmRemoveImage"),
      onConfirm: () => store.dispatch("aboutme/apiDetachAboutMeImage", fileId),
    });
  }

  return {
    isGuest,
    draft,
    images,
    pendingImages,
    heroLang,
    bodyLang,
    loading,
    savingHero,
    savingBody,
    canSaveHero,
    canSaveBody,
    resetHero,
    saveHero,
    saveBody,
    removeImage,
  };
}
