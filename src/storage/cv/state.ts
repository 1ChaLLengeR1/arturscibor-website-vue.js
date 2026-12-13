import type { CurriculumVitaeResponseData } from "../../api/cv/types";

export interface CvState {
  /** Wersje językowe CV z panelu (także te bez pliku). */
  items: CurriculumVitaeResponseData[];
  loading: boolean;
  uploading: boolean;
}

export function state(): CvState {
  return {
    items: [],
    loading: false,
    uploading: false,
  };
}
