import type { MutationTree } from "vuex";
import type { FileCollectionResponseData } from "../../api/common/file/types";
import type { FilesState } from "./state";

const mutations: MutationTree<FilesState> = {
  setCollection(state, payload: FileCollectionResponseData) {
    state.items = payload.items;
    state.pagination = payload.pagination;
  },
  setLoading(state, payload: boolean) {
    state.loading = payload;
  },
  setUploading(state, payload: boolean) {
    state.uploading = payload;
  },
};

export default mutations;
