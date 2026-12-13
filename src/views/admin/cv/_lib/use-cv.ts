import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import type { CurriculumVitaeResponseData, CvLanguage } from "@/api/cv/types";
import { requestConfirm } from "@/utils/confirm";
import { formatFileSize } from "@/utils/files";
import type { SupportedLocale } from "@/utils/i18n";
import { resolveFileUrl } from "@/utils/url";
import { CV_LANGUAGES } from "./cv-options";

/** Jedna wersja językowa w postaci gotowej do pokazania. */
export interface CvVersion {
  lang: CvLanguage;
  /** Nazwa pliku albo `null`, gdy w tym języku nic nie wgrano. */
  name: string | null;
  /** Linia pod nazwą: typ, rozmiar, data aktualizacji. */
  meta: string;
  url: string | null;
}

/**
 * Stan widoku CV: wersje językowe z backendu, plik wybrany do wgrania, podmiana,
 * pobranie i usunięcie (po potwierdzeniu).
 */
export function useCv() {
  const store = useStore();
  const { t, locale } = useI18n();

  const isGuest = computed<boolean>(() => store.getters["auth/isGuest"]);
  const loading = computed<boolean>(() => store.getters["cv/loading"]);
  const uploading = computed<boolean>(() => store.getters["cv/uploading"]);
  const items = computed<CurriculumVitaeResponseData[]>(() => store.getters["cv/items"]);

  store.dispatch("cv/apiGetCvCollection");

  function metaOf(item: CurriculumVitaeResponseData): string {
    const language = locale.value as SupportedLocale;
    const updated = new Date(item.updated_at).toLocaleDateString(language, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return [
      item.original_name?.split(".").pop()?.toUpperCase(),
      item.size ? formatFileSize(item.size, language) : null,
      t("admin.cv.current.updated", { date: updated }),
    ]
      .filter(Boolean)
      .join(" · ");
  }

  /** Zawsze wszystkie języki, w stałej kolejności — także zanim backend odpowie. */
  const versions = computed<CvVersion[]>(() =>
    CV_LANGUAGES.map((lang) => {
      const item = items.value.find((candidate) => candidate.lang === lang);
      const hasFile = Boolean(item?.file_id);
      return {
        lang,
        name: hasFile ? item?.original_name ?? t("admin.cv.current.unnamed") : null,
        meta: item && hasFile ? metaOf(item) : "",
        url: hasFile ? resolveFileUrl(item?.url) : null,
      };
    })
  );

  // --- wgrywanie -------------------------------------------------------------------------
  const uploadLang = ref<CvLanguage>(CV_LANGUAGES[0]);
  const selectedFile = ref<File | null>(null);

  /** Czy wgranie zastąpi istniejący plik (od tego zależy etykieta przycisku). */
  const replaces = computed(() =>
    versions.value.some((version) => version.lang === uploadLang.value && version.name !== null)
  );

  async function upload(): Promise<void> {
    if (!selectedFile.value || uploading.value) return;
    const uploaded: boolean = await store.dispatch("cv/apiUploadCv", {
      file: selectedFile.value,
      lang: uploadLang.value,
    });
    if (uploaded) selectedFile.value = null;
  }

  function download(lang: CvLanguage): void {
    store.dispatch("cv/apiDownloadCv", lang);
  }

  function remove(lang: CvLanguage): void {
    requestConfirm(store, {
      message: t("admin.cv.confirmDelete", { language: t(`admin.cv.languages.${lang}`) }),
      onConfirm: () => store.dispatch("cv/apiDeleteCv", lang),
    });
  }

  return {
    isGuest,
    loading,
    uploading,
    versions,
    uploadLang,
    selectedFile,
    replaces,
    upload,
    download,
    remove,
  };
}
