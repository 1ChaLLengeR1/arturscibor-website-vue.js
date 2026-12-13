import type { ActionTree } from "vuex";
import {
  attachToolImage,
  createTool,
  deleteTool,
  detachToolImage,
  updateTool,
} from "../../api/admin/tools/post";
import { getToolsCollection } from "../../api/tools/get";
import type {
  ToolCreatePayload,
  ToolResponseData,
  ToolUpdatePayload,
} from "../../api/tools/types";
import { uploadFileHandshake } from "../common/fileUpload";
import { notifyError, notifySuccess } from "../common/notify";
import type { RootState } from "../common/types";
import type { ToolsState } from "./state";

const actions: ActionTree<ToolsState, RootState> = {
  async apiGetToolsCollection({ commit }, lang?: string) {
    const result = await getToolsCollection(lang);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    commit("setLang", lang ?? null);
    commit("setCollection", result.data ?? []);
  },

  /**
   * Jedno narzędzie w podanych językach (lista zwraca treści tylko w jednym języku naraz).
   * Nie zmienia store'u. `null`, gdy któregoś języka nie udało się pobrać.
   */
  async apiGetToolTranslations(
    { commit },
    { toolId, langs }: { toolId: string; langs: string[] }
  ): Promise<Record<string, ToolResponseData | null> | null> {
    const results = await Promise.all(langs.map((lang) => getToolsCollection(lang)));
    const translations: Record<string, ToolResponseData | null> = {};
    for (const [index, result] of results.entries()) {
      if (result.status === "ERROR") {
        notifyError(commit, result.data);
        return null;
      }
      translations[langs[index]] = result.data?.find((tool) => tool.id === toolId) ?? null;
    }
    return translations;
  },

  /** Zwraca utworzone narzędzie (potrzebne do dopięcia logo) albo `null`. */
  async apiCreateTool(
    { commit, dispatch, state },
    payload: ToolCreatePayload
  ): Promise<ToolResponseData | null> {
    const result = await createTool(payload);
    if (result.status === "ERROR" || !result.data) {
      if (result.status === "ERROR") notifyError(commit, result.data);
      return null;
    }
    notifySuccess(commit, "notify.success.toolAdded");
    await dispatch("apiGetToolsCollection", state.lang ?? undefined);
    return result.data;
  },

  /**
   * Zapisuje narzędzie — po jednym zapytaniu na język treści (backend aktualizuje tłumaczenie
   * wskazane przez `language_code`). Zwraca true, gdy zapisały się wszystkie.
   */
  async apiUpdateTool(
    { commit, dispatch, state },
    { toolId, payloads }: { toolId: string; payloads: ToolUpdatePayload[] }
  ): Promise<boolean> {
    for (const payload of payloads) {
      const result = await updateTool(toolId, payload);
      if (result.status === "ERROR") {
        notifyError(commit, result.data);
        return false;
      }
    }
    notifySuccess(commit, "notify.success.saved");
    await dispatch("apiGetToolsCollection", state.lang ?? undefined);
    return true;
  },

  async apiDeleteTool({ commit, dispatch, state }, toolId: string): Promise<boolean> {
    const result = await deleteTool(toolId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return false;
    }
    notifySuccess(commit, "notify.success.toolDeleted");
    await dispatch("apiGetToolsCollection", state.lang ?? undefined);
    return true;
  },

  /**
   * Ustawia logo narzędzia: handshake uploadu (init -> upload -> confirm), dopięcie nowego
   * obrazka i dopiero potem odpięcie dotychczasowych — przy błędzie stare logo zostaje.
   */
  async apiSetToolLogo(
    { commit, dispatch, state },
    { toolId, file, replacedFileIds }: { toolId: string; file: File; replacedFileIds: string[] }
  ): Promise<boolean> {
    const fileId = await uploadFileHandshake(commit, file, {
      directory: "tools",
      file_type: "photo",
    });
    if (!fileId) return false;

    const attached = await attachToolImage(toolId, { file_id: fileId });
    if (attached.status === "ERROR") {
      notifyError(commit, attached.data);
      return false;
    }
    for (const replacedId of replacedFileIds) {
      const detached = await detachToolImage(toolId, replacedId);
      if (detached.status === "ERROR") notifyError(commit, detached.data);
    }
    notifySuccess(commit, "notify.success.logoUpdated");
    await dispatch("apiGetToolsCollection", state.lang ?? undefined);
    return true;
  },

  async apiDetachToolImage(
    { commit, dispatch, state },
    { toolId, fileId }: { toolId: string; fileId: string }
  ): Promise<boolean> {
    const result = await detachToolImage(toolId, fileId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return false;
    }
    notifySuccess(commit, "notify.success.logoDeleted");
    await dispatch("apiGetToolsCollection", state.lang ?? undefined);
    return true;
  },
};

export default actions;
