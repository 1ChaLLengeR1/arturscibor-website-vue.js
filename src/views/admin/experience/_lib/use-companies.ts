import { computed, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useStore } from "vuex";
import type { WorkResponseData } from "@/api/work/types";
import { requestConfirm } from "@/utils/confirm";
import { nextOrder, parseOrder } from "@/utils/form";
import { sortCompanies } from "@/utils/work";
import { emptyCompanyDraft, type CompanyDraft } from "./experience-options";

/**
 * Firmy w widoku doświadczenia: lista, wybrana firma (jej stanowiska pokazuje dolna część
 * widoku) oraz formularz dodawania / edycji z logo wgrywanym przy zapisie.
 */
export function useCompanies() {
  const store = useStore();
  const { t, locale } = useI18n();

  const isGuest = computed<boolean>(() => store.getters["auth/isGuest"]);
  const collection = computed<WorkResponseData[]>(() => store.getters["work/collection"]);
  const companies = computed(() => sortCompanies(collection.value));

  // Lista jest w języku interfejsu; przy jego zmianie odświeża ją przełącznik języka.
  store.dispatch("work/apiGetWorkCollection", locale.value);

  /** Firma wskazana ołówkiem — zostaje wybrana także po zamknięciu formularza. */
  const selectedId = ref<string | null>(null);
  const selected = computed(
    () => collection.value.find((company) => company.id === selectedId.value) ?? null
  );

  const mode = ref<"create" | "edit" | null>(null);
  const draft = reactive<CompanyDraft>(emptyCompanyDraft());
  const pendingLogo = ref<File | null>(null);
  const saving = ref(false);

  const canSave = computed(() => !isGuest.value && !saving.value && draft.name.trim() !== "");

  function openCreate(): void {
    Object.assign(draft, emptyCompanyDraft());
    draft.order = nextOrder(collection.value);
    pendingLogo.value = null;
    selectedId.value = null;
    mode.value = "create";
  }

  function openEdit(company: WorkResponseData): void {
    draft.name = company.company_name;
    draft.order = company.numeric === null ? "" : String(company.numeric);
    pendingLogo.value = null;
    selectedId.value = company.id;
    mode.value = "edit";
  }

  function close(): void {
    mode.value = null;
    pendingLogo.value = null;
  }

  async function save(): Promise<void> {
    if (!canSave.value || !mode.value) return;
    saving.value = true;

    const payload = { company_name: draft.name.trim(), numeric: parseOrder(draft.order) };
    let workId = selectedId.value;
    let saved = false;
    if (mode.value === "create") {
      const created: WorkResponseData | null = await store.dispatch("work/apiCreateWork", payload);
      workId = created?.id ?? null;
      saved = created !== null;
      // Nowa firma zostaje wybrana, żeby od razu można było dodać jej stanowiska.
      if (created) selectedId.value = created.id;
    } else if (workId) {
      saved = await store.dispatch("work/apiUpdateWork", { workId, payload });
    }

    if (saved && workId && pendingLogo.value) {
      await store.dispatch("work/apiUploadWorkLogo", { workId, file: pendingLogo.value });
    }
    saving.value = false;
    if (saved) close();
  }

  function removeLogo(): void {
    const workId = selectedId.value;
    if (!workId) return;
    requestConfirm(store, {
      message: t("admin.experience.confirmRemoveLogo"),
      onConfirm: () => store.dispatch("work/apiRemoveWorkLogo", workId),
    });
  }

  function remove(company: WorkResponseData): void {
    requestConfirm(store, {
      message: t("admin.experience.confirmDeleteCompany", { name: company.company_name }),
      onConfirm: async () => {
        const deleted: boolean = await store.dispatch("work/apiDeleteWork", company.id);
        if (deleted && selectedId.value === company.id) {
          selectedId.value = null;
          close();
        }
      },
    });
  }

  return {
    isGuest,
    companies,
    selectedId,
    selected,
    mode,
    draft,
    pendingLogo,
    saving,
    canSave,
    openCreate,
    openEdit,
    close,
    save,
    removeLogo,
    remove,
  };
}
