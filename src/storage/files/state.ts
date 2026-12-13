import type { FileItemData, PaginationData } from "../../api/common/file/types";

export interface FilesState {
  /** Jedna strona listy — ta, którą ostatnio pobrano. */
  items: FileItemData[];
  pagination: PaginationData | null;
  loading: boolean;
  uploading: boolean;
}

export function state(): FilesState {
  return {
    items: [],
    pagination: null,
    loading: false,
    uploading: false,
  };
}
