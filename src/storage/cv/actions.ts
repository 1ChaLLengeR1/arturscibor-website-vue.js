import type { ActionTree } from "vuex";
import { getCvCollection } from "../../api/admin/cv/get";
import { deleteCv, uploadCv } from "../../api/admin/cv/post";
import { getCv } from "../../api/cv/get";
import type { CvLanguage } from "../../api/cv/types";
import { uploadFileHandshake } from "../common/fileUpload";
import { notifyError, notifySuccess } from "../common/notify";
import type { RootState } from "../common/types";
import type { CvState } from "./state";

const actions: ActionTree<CvState, RootState> = {
  async apiGetCvCollection({ commit }) {
    commit("setLoading", true);
    const result = await getCvCollection();
    commit("setLoading", false);

    if (result.status === "ERROR" || !result.data) {
      if (result.status === "ERROR") notifyError(commit, result.data);
      return;
    }
    commit("setItems", result.data);
  },

  /** Pobiera CV w podanym języku (bez pliku w tym języku backend oddaje wersję polską). */
  async apiDownloadCv({ commit }, lang?: CvLanguage) {
    const result = await getCv(lang);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return;
    }

    const anchor = document.createElement("a");
    anchor.href = window.URL.createObjectURL(result.blob);
    anchor.download = result.fileName ?? "cv.pdf";
    anchor.click();
    window.URL.revokeObjectURL(anchor.href);
  },

  /**
   * Handshake uploadu (init -> upload -> confirm) + podmiana CV w danym języku.
   * Zwraca true, gdy nowe CV jest podpięte.
   */
  async apiUploadCv(
    { commit },
    { file, lang }: { file: File; lang: CvLanguage }
  ): Promise<boolean> {
    commit("setUploading", true);
    const fileId = await uploadFileHandshake(commit, file, {
      directory: "cv",
      file_type: "document",
    });
    const result = fileId ? await uploadCv({ file_id: fileId, lang }) : null;
    commit("setUploading", false);

    if (!result) return false;
    if (result.status === "ERROR" || !result.data) {
      if (result.status === "ERROR") notifyError(commit, result.data);
      return false;
    }

    notifySuccess(commit, "notify.success.cvUpdated");
    commit("setItem", result.data);
    return true;
  },

  /** Odpina CV w danym języku i kasuje jego plik. */
  async apiDeleteCv({ commit }, lang: CvLanguage): Promise<boolean> {
    const result = await deleteCv(lang);
    if (result.status === "ERROR" || !result.data) {
      if (result.status === "ERROR") notifyError(commit, result.data);
      return false;
    }

    notifySuccess(commit, "notify.success.cvDeleted");
    commit("setItem", result.data);
    return true;
  },
};

export default actions;
