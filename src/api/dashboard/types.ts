import type { ApiResult } from "../common/types";
import type { ContactResponseData } from "../contact/types";

export interface DashboardContentData {
  projects: number;
  tools: number;
  work: number;
  work_items: number;
  about_me_cards: number;
}

export interface DashboardContactData {
  total: number;
  unread: number;
}

/** `key` to status pliku albo katalog; `size` w bajtach. Każdy klucz jest zawsze na liście, także z zerami. */
export interface DashboardFilesGroupData {
  key: string;
  count: number;
  size: number;
}

export interface DashboardFilesData {
  total: number;
  total_size: number;
  by_status: DashboardFilesGroupData[];
  by_directory: DashboardFilesGroupData[];
}

export interface DashboardResponseData {
  content: DashboardContentData;
  contact: DashboardContactData;
  files: DashboardFilesData;
  /** 5 najnowszych wiadomości; dla konta `guest` zamaskowane. */
  recent_messages: ContactResponseData[];
}

export type DashboardResult = ApiResult<DashboardResponseData>;
