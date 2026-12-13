import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import type { FileItemData, FileType, FileDirectory } from "@/api/common/file/types";
import { requestConfirm } from "@/utils/confirm";
import { formatFileSize } from "@/utils/files";
import type { SupportedLocale } from "@/utils/i18n";
import { resolveFileUrl } from "@/utils/url";
import { emptyFilters, PAGE_SIZE, type FileFilters } from "./file-options";
import { formatFileDate, previewKind } from "./format-file";

/**
 * Stan widoku plików: strona listy z filtrami, wysyłanie, usuwanie po potwierdzeniu
 * i podgląd z przechodzeniem po całej liście (także między stronami).
 */
export function useFiles() {
  const store = useStore();
  const { t, locale } = useI18n();

  const isGuest = computed<boolean>(() => store.getters["auth/isGuest"]);
  const items = computed<FileItemData[]>(() => store.getters["files/items"]);
  const total = computed<number>(() => store.getters["files/total"]);
  const loading = computed<boolean>(() => store.getters["files/loading"]);
  const uploading = computed<boolean>(() => store.getters["files/uploading"]);
  /** Przesunięcie bieżącej strony — z odpowiedzi API, czyli zawsze zgodne z tym, co widać. */
  const offset = computed<number>(() => store.getters["files/pagination"]?.offset ?? 0);

  /** Filtry użyte w ostatnim zapytaniu (formularz może mieć już wpisane inne, niezatwierdzone). */
  const applied = ref<FileFilters>(emptyFilters());

  function load(nextOffset: number): Promise<boolean> {
    const filters = applied.value;
    return store.dispatch("files/apiGetFileCollection", {
      original_name: filters.name.trim() || undefined,
      directory: filters.directory || undefined,
      file_type: filters.type || undefined,
      attached: filters.connection ? filters.connection === "attached" : undefined,
      limit: PAGE_SIZE,
      offset: nextOffset,
    });
  }

  load(0);

  const page = computed(() => Math.floor(offset.value / PAGE_SIZE) + 1);
  const pageCount = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)));
  const rangeFrom = computed(() => (items.value.length ? offset.value + 1 : 0));
  const rangeTo = computed(() => offset.value + items.value.length);

  function applyFilters(filters: FileFilters): void {
    applied.value = { ...filters };
    load(0);
  }

  function goToPage(target: number): void {
    const clamped = Math.min(Math.max(1, target), pageCount.value);
    load((clamped - 1) * PAGE_SIZE);
  }

  async function upload(files: File[], directory: FileDirectory, fileType: FileType): Promise<void> {
    const uploaded: number = await store.dispatch("files/apiUploadFiles", {
      files,
      params: { directory, file_type: fileType },
    });
    // Nowe pliki są na początku listy (sortowanie od najnowszych).
    if (uploaded > 0) await load(0);
  }

  function remove(file: FileItemData): void {
    requestConfirm(store, {
      message: t("admin.files.confirmDelete", { name: file.original_name }),
      onConfirm: async () => {
        const deleted: boolean = await store.dispatch("files/apiDeleteFile", file.id);
        if (!deleted) return;
        // Po usunięciu ostatniego wiersza strony cofamy się o stronę, żeby nie zostać na pustej.
        const lastOnPage = items.value.length === 1 && offset.value > 0;
        await load(lastOnPage ? offset.value - PAGE_SIZE : offset.value);
      },
    });
  }

  // --- podgląd ---------------------------------------------------------------------------
  // Podglądany plik trzymamy osobno (nie jako indeks strony), żeby przy doczytywaniu sąsiedniej
  // strony okno nie mignęło przypadkowym plikiem z nowej listy.
  const previewFile = ref<FileItemData | null>(null);
  /** Pozycja podglądanego pliku w całej liście (od zera). */
  const previewAt = ref(0);
  let stepping = false;

  function openPreview(file: FileItemData): void {
    const index = items.value.findIndex((item) => item.id === file.id);
    previewAt.value = offset.value + Math.max(0, index);
    previewFile.value = file;
  }

  function closePreview(): void {
    previewFile.value = null;
  }

  async function stepPreview(delta: 1 | -1): Promise<void> {
    const target = previewAt.value + delta;
    if (stepping || target < 0 || target >= total.value) return;

    const pageOffset = Math.floor(target / PAGE_SIZE) * PAGE_SIZE;
    if (pageOffset !== offset.value) {
      stepping = true;
      const loaded = await load(pageOffset);
      stepping = false;
      if (!loaded) return;
    }

    const file = items.value[target - pageOffset];
    if (!file || !previewFile.value) return;
    previewAt.value = target;
    previewFile.value = file;
  }

  const preview = computed(() => {
    const file = previewFile.value;
    if (!file) return null;

    const language = locale.value as SupportedLocale;
    return {
      name: file.original_name,
      meta: [
        file.directory,
        file.mime_type,
        file.size ? formatFileSize(file.size, language) : null,
        formatFileDate(file.created_at, language),
      ]
        .filter(Boolean)
        .join(" · "),
      url: resolveFileUrl(file.url),
      kind: previewKind(file.file_type),
      position: `${previewAt.value + 1} / ${total.value}`,
      hasPrev: previewAt.value > 0,
      hasNext: previewAt.value + 1 < total.value,
    };
  });

  return {
    isGuest,
    items,
    total,
    loading,
    uploading,
    page,
    pageCount,
    rangeFrom,
    rangeTo,
    applyFilters,
    goToPage,
    upload,
    remove,
    preview,
    openPreview,
    closePreview,
    stepPreview,
  };
}
