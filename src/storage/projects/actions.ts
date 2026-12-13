import type { ActionTree } from "vuex";
import {
  attachProjectImage,
  createProject,
  deleteProject,
  detachProjectImage,
  reorderProjectImages,
  updateProject,
} from "../../api/admin/projects/post";
import { getProject, getProjectsCollection } from "../../api/projects/get";
import type {
  ProjectCreatePayload,
  ProjectResponseData,
  ProjectUpdatePayload,
} from "../../api/projects/types";
import { uploadFileHandshake } from "../common/fileUpload";
import { notifyError, notifySuccess } from "../common/notify";
import type { RootState } from "../common/types";
import type { ProjectsState } from "./state";

const actions: ActionTree<ProjectsState, RootState> = {
  async apiGetProjectsCollection({ commit }, lang?: string) {
    const result = await getProjectsCollection(lang);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    commit("setLang", lang ?? null);
    commit("setCollection", result.data ?? []);
  },

  async apiGetProject({ commit }, { projectId, lang }: { projectId: string; lang?: string }) {
    const result = await getProject(projectId, lang);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    commit("setProject", result.data);
  },

  /**
   * Jeden projekt w podanych językach (lista zwraca treści tylko w jednym języku naraz).
   * Nie zmienia store'u. `null`, gdy któregoś języka nie udało się pobrać.
   */
  async apiGetProjectTranslations(
    { commit },
    { projectId, langs }: { projectId: string; langs: string[] }
  ): Promise<Record<string, ProjectResponseData> | null> {
    const results = await Promise.all(langs.map((lang) => getProject(projectId, lang)));
    const translations: Record<string, ProjectResponseData> = {};
    for (const [index, result] of results.entries()) {
      if (result.status === "ERROR" || !result.data) {
        if (result.status === "ERROR") notifyError(commit, result.data);
        return null;
      }
      translations[langs[index]] = result.data;
    }
    return translations;
  },

  /** Zwraca utworzony projekt (potrzebny do dopięcia zdjęć) albo `null`. */
  async apiCreateProject(
    { commit, dispatch, state },
    payload: ProjectCreatePayload
  ): Promise<ProjectResponseData | null> {
    const result = await createProject(payload);
    if (result.status === "ERROR" || !result.data) {
      if (result.status === "ERROR") notifyError(commit, result.data);
      return null;
    }
    notifySuccess(commit, "notify.success.projectAdded");
    await dispatch("apiGetProjectsCollection", state.lang ?? undefined);
    return result.data;
  },

  /**
   * Zapisuje projekt — po jednym zapytaniu na język treści (backend aktualizuje tłumaczenie
   * wskazane przez `language_code`). Zwraca true, gdy zapisały się wszystkie.
   */
  async apiUpdateProject(
    { commit, dispatch, state },
    { projectId, payloads }: { projectId: string; payloads: ProjectUpdatePayload[] }
  ): Promise<boolean> {
    for (const payload of payloads) {
      const result = await updateProject(projectId, payload);
      if (result.status === "ERROR") {
        notifyError(commit, result.data);
        return false;
      }
    }
    notifySuccess(commit, "notify.success.saved");
    await dispatch("apiGetProjectsCollection", state.lang ?? undefined);
    return true;
  },

  async apiDeleteProject({ commit, dispatch, state }, projectId: string): Promise<boolean> {
    const result = await deleteProject(projectId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return false;
    }
    notifySuccess(commit, "notify.success.projectDeleted");
    await dispatch("apiGetProjectsCollection", state.lang ?? undefined);
    return true;
  },

  /**
   * Wgrywa zdjęcia po kolei (handshake init -> upload -> confirm) i dopina je na koniec galerii
   * projektu. Przerywa na pierwszym błędzie; zwraca true, gdy dopięły się wszystkie.
   */
  async apiUploadProjectImages(
    { commit, dispatch, state },
    { projectId, files }: { projectId: string; files: File[] }
  ): Promise<boolean> {
    let added = 0;
    for (const file of files) {
      const fileId = await uploadFileHandshake(commit, file, {
        directory: "projects",
        file_type: "photo",
      });
      if (!fileId) break;
      const result = await attachProjectImage(projectId, { file_id: fileId });
      if (result.status === "ERROR") {
        notifyError(commit, result.data);
        break;
      }
      added += 1;
    }
    if (added === 1) notifySuccess(commit, "notify.success.photoAdded");
    if (added > 1) notifySuccess(commit, "notify.success.photosAdded", { count: added });
    if (added > 0) await dispatch("apiGetProjectsCollection", state.lang ?? undefined);
    return added === files.length;
  },

  async apiDetachProjectImage(
    { commit, dispatch, state },
    { projectId, fileId }: { projectId: string; fileId: string }
  ): Promise<boolean> {
    const result = await detachProjectImage(projectId, fileId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return false;
    }
    notifySuccess(commit, "notify.success.photoDeleted");
    await dispatch("apiGetProjectsCollection", state.lang ?? undefined);
    return true;
  },

  /**
   * `fileIds` — wszystkie zdjęcia projektu w docelowej kolejności (pierwsze = okładka).
   * Odpowiedź jest w domyślnym języku backendu, więc lista odświeża się w języku widoku.
   */
  async apiReorderProjectImages(
    { commit, dispatch, state },
    { projectId, fileIds }: { projectId: string; fileIds: string[] }
  ) {
    const result = await reorderProjectImages(projectId, { file_ids: fileIds });
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    notifySuccess(commit, "notify.success.photoOrderSaved");
    await dispatch("apiGetProjectsCollection", state.lang ?? undefined);
  },
};

export default actions;
