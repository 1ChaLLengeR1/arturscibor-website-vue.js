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
  WorkLogoAttachPayload,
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

  async apiCreateWork({ commit, dispatch, state }, payload: WorkCreatePayload) {
    const result = await createWork(payload);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    notifySuccess(commit, "notify.success.companyAdded");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
  },

  async apiUpdateWork(
    { commit, dispatch, state },
    { workId, payload }: { workId: string; payload: WorkUpdatePayload }
  ) {
    const result = await updateWork(workId, payload);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    notifySuccess(commit, "notify.success.saved");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
  },

  async apiDeleteWork({ commit, dispatch, state }, workId: string) {
    const result = await deleteWork(workId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    notifySuccess(commit, "notify.success.companyDeleted");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
  },

  async apiAttachWorkLogo(
    { commit, dispatch, state },
    { workId, payload }: { workId: string; payload: WorkLogoAttachPayload }
  ) {
    const result = await attachWorkLogo(workId, payload);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    notifySuccess(commit, "notify.success.logoUpdated");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
  },

  /** Handshake uploadu (init -> upload -> confirm) + dopięcie loga do firmy. */
  async apiUploadWorkLogo(
    { commit, dispatch, state },
    { workId, file }: { workId: string; file: File }
  ) {
    const fileId = await uploadFileHandshake(commit, file, {
      directory: "work",
      file_type: "photo",
    });
    if (!fileId) return;

    const result = await attachWorkLogo(workId, { file_id: fileId });
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    notifySuccess(commit, "notify.success.logoUpdated");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
  },

  async apiRemoveWorkLogo({ commit, dispatch, state }, workId: string) {
    const result = await removeWorkLogo(workId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    notifySuccess(commit, "notify.success.logoDeleted");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
  },

  async apiCreateWorkItem(
    { commit, dispatch, state },
    { workId, payload }: { workId: string; payload: WorkItemCreatePayload }
  ) {
    const result = await createWorkItem(workId, payload);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    notifySuccess(commit, "notify.success.positionAdded");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
  },

  async apiUpdateWorkItem(
    { commit, dispatch, state },
    {
      workId,
      itemId,
      payload,
    }: { workId: string; itemId: string; payload: WorkItemUpdatePayload }
  ) {
    const result = await updateWorkItem(workId, itemId, payload);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    notifySuccess(commit, "notify.success.saved");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
  },

  async apiDeleteWorkItem(
    { commit, dispatch, state },
    { workId, itemId }: { workId: string; itemId: string }
  ) {
    const result = await deleteWorkItem(workId, itemId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }
    notifySuccess(commit, "notify.success.positionDeleted");
    await dispatch("apiGetWorkCollection", state.lang ?? undefined);
  },
};

export default actions;
