import type { GetterTree } from "vuex";
import type { FileItemData, PaginationData } from "../../api/common/file/types";
import type { RootState } from "../common/types";
import type { FilesState } from "./state";

const getters: GetterTree<FilesState, RootState> = {
  items(state): FileItemData[] {
    return state.items;
  },
  pagination(state): PaginationData | null {
    return state.pagination;
  },
  /** Liczba plików spełniających ostatnio użyte filtry (nie tylko na bieżącej stronie). */
  total(state): number {
    return state.pagination?.total ?? 0;
  },
  loading(state): boolean {
    return state.loading;
  },
  uploading(state): boolean {
    return state.uploading;
  },
};

export default getters;
