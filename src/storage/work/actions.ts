import type { ActionTree } from "vuex";
import {
  attachWorkLogo,
  createWork,
  createWorkItem,
  deleteWork,
  deleteWorkItem,
  removeWorkLogo,
  updateWork,
  updateWorkItem,
} from "../../api/admin/work/post";
import { getWorkCollection } from "../../api/work/get";
import type {
  WorkCreatePayload,
  WorkItemCreatePayload,
  WorkItemUpdatePayload,
  WorkResponseData,
  WorkUpdatePayload,
} from "../../api/work/types";
import { uploadFileHandshake } from "../common/fileUpload";
import { notifyError, notifySuccess } from "../common/notify";
import type { RootState } from "../common/types";
import type { WorkState } from "./state";

const actions: ActionTree<WorkState, RootState> = {
  async apiGetWorkCollection({ commit }, lang?: string) {
    const result = await getWorkCollection(lang);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    commit("setLang", lang ?? null);
    commit("setCollection", result.data ?? []);
  },

  /**
   * Lista firm w podanych językach (API zwraca treści stanowisk tylko w jednym języku naraz).
   * Nie zmienia store'u. `null`, gdy któregoś języka nie udało się pobrać.
   */
  async apiGetWorkTranslations(
    { commit },
    langs: string[]
  ): Promise<Record<string, WorkResponseData[]> | null> {
    const results = await Promise.all(langs.map((lang) => getWorkCollection(lang)));
    const translations: Record<string, WorkResponseData[]> = {};
    for (const [index, result] of results.entries()) {
      if (result.status === "ERROR") {
        notifyError(commit, result.data);
        return null;
      }
      translations[langs[index]] = result.data ?? [];
    }
    return translations;
  },

  /** Zwraca utworzoną firmę (potrzebną do dopięcia logo i stanowisk) albo `null`. */
  async apiCreateWork(
    { commit, dispatch, state },
    payload: WorkCreatePayload
  ): Promise<WorkResponseData | null> {
    const result = await createWork(payload);
    if (result.status === "ERROR" || !result.data) {
      if (result.status === "ERROR") notifyError(commit, result.data);
      return null;
    }
    notifySuccess(commit, "notify.success.companyAdded");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
    return result.data;
  },

  async apiUpdateWork(
    { commit, dispatch, state },
    { workId, payload }: { workId: string; payload: WorkUpdatePayload }
  ): Promise<boolean> {
    const result = await updateWork(workId, payload);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return false;
    }
    notifySuccess(commit, "notify.success.saved");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
    return true;
  },

  async apiDeleteWork({ commit, dispatch, state }, workId: string): Promise<boolean> {
    const result = await deleteWork(workId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return false;
    }
    notifySuccess(commit, "notify.success.companyDeleted");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
    return true;
  },

  /** Handshake uploadu (init -> upload -> confirm) + ustawienie loga firmy (zastępuje poprzednie). */
  async apiUploadWorkLogo(
    { commit, dispatch, state },
    { workId, file }: { workId: string; file: File }
  ): Promise<boolean> {
    const fileId = await uploadFileHandshake(commit, file, {
      directory: "work",
      file_type: "photo",
    });
    if (!fileId) return false;

    const result = await attachWorkLogo(workId, { file_id: fileId });
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return false;
    }
    notifySuccess(commit, "notify.success.logoUpdated");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
    return true;
  },

  async apiRemoveWorkLogo({ commit, dispatch, state }, workId: string): Promise<boolean> {
    const result = await removeWorkLogo(workId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return false;
    }
    notifySuccess(commit, "notify.success.logoDeleted");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
    return true;
  },

  async apiCreateWorkItem(
    { commit, dispatch, state },
    { workId, payload }: { workId: string; payload: WorkItemCreatePayload }
  ): Promise<boolean> {
    const result = await createWorkItem(workId, payload);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return false;
    }
    notifySuccess(commit, "notify.success.positionAdded");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
    return true;
  },

  /**
   * Zapisuje stanowisko — po jednym zapytaniu na język treści (backend aktualizuje tłumaczenie
   * wskazane przez `language_code`). Zwraca true, gdy zapisały się wszystkie.
   */
  async apiUpdateWorkItem(
    { commit, dispatch, state },
    {
      workId,
      itemId,
      payloads,
    }: { workId: string; itemId: string; payloads: WorkItemUpdatePayload[] }
  ): Promise<boolean> {
    for (const payload of payloads) {
      const result = await updateWorkItem(workId, itemId, payload);
      if (result.status === "ERROR") {
        notifyError(commit, result.data);
        return false;
      }
    }
    notifySuccess(commit, "notify.success.saved");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
    return true;
  },

  async apiDeleteWorkItem(
    { commit, dispatch, state },
    { workId, itemId }: { workId: string; itemId: string }
  ): Promise<boolean> {
    const result = await deleteWorkItem(workId, itemId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return false;
    }
    notifySuccess(commit, "notify.success.positionDeleted");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
    return true;
  },
};

export default actions;
