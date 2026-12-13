import type { ActionTree } from "vuex";
import { getFileCollection } from "../../api/common/file/get";
import { deleteFile } from "../../api/common/file/post";
import type { FileCollectionQuery } from "../../api/common/file/types";
import { uploadFileHandshake, type FileUploadParams } from "../common/fileUpload";
import { notifyError, notifySuccess } from "../common/notify";
import type { RootState } from "../common/types";
import type { FilesState } from "./state";

/** Numer ostatnio wysłanego zapytania o listę — wolniejsza, starsza odpowiedź nie nadpisze nowszej. */
let lastRequest = 0;

const actions: ActionTree<FilesState, RootState> = {
  /** Pobiera jedną stronę listy. Zwraca true, gdy dane trafiły do store'u. */
  async apiGetFileCollection({ commit }, query: FileCollectionQuery = {}): Promise<boolean> {
    const request = ++lastRequest;
    commit("setLoading", true);

    const result = await getFileCollection(query);
    if (request !== lastRequest) return false;
    commit("setLoading", false);

    if (result.status === "ERROR" || !result.data) {
      if (result.status === "ERROR") notifyError(commit, result.data);
      return false;
    }
    commit("setCollection", result.data);
    return true;
  },

  /**
   * Wgrywa pliki po kolei (init → bajty → potwierdzenie). Błąd pojedynczego pliku zgłasza
   * handshake i nie przerywa pozostałych. Zwraca liczbę wgranych plików.
   */
  async apiUploadFiles(
    { commit },
    { files, params }: { files: File[]; params: FileUploadParams }
  ): Promise<number> {
    commit("setUploading", true);
    let uploaded = 0;
    for (const file of files) {
      const fileId = await uploadFileHandshake(commit, file, params);
      if (fileId) uploaded += 1;
    }
    commit("setUploading", false);

    if (uploaded > 0) {
      notifySuccess(
        commit,
        uploaded === 1 ? "notify.success.fileAdded" : "notify.success.filesAdded",
        { count: uploaded }
      );
    }
    return uploaded;
  },

  /** Zwraca true, gdy plik został usunięty. Listę odświeża wywołujący (zna filtry i stronę). */
  async apiDeleteFile({ commit }, fileId: string): Promise<boolean> {
    const result = await deleteFile(fileId);
    if (result.status === "ERROR") {
      notifyError(commit, result.data);
      return false;
    }
    notifySuccess(commit, "notify.success.fileDeleted");
    return true;
  },
};

export default actions;
