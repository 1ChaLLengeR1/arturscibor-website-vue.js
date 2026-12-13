import type { ApiResult } from "../types";

export type FileType = "photo" | "video" | "document";

export type FileDirectory = "aboutme" | "cv" | "projects" | "tools" | "work";

export type FileStatus = "pending" | "completed" | "failed" | "confirmed";

/** Sekcja treści, do której plik jest podpięty (`attached_to` z listy plików). */
export type FileAttachment = "projects" | "tools" | "aboutme" | "work" | "cv";

export interface FileItemData {
  id: string;
  original_name: string;
  name: string;
  size: number;
  mime_type: string | null;
  url: string | null;
  directory: string;
  file_type: string;
  status: string;
  created_at: string;
  updated_at: string;
  /** Wypełnia lista plików; `null` = plik leży w magazynie bez połączenia. */
  attached_to?: string | null;
}

export interface PaginationData {
  total: number;
  has_more: boolean;
  limit: number;
  offset: number;
}

export interface FileCollectionResponseData {
  items: FileItemData[];
  pagination: PaginationData;
}

export interface FileCollectionQuery {
  directory?: FileDirectory;
  file_type?: FileType;
  status?: FileStatus;
  original_name?: string;
  /** true = tylko podpięte do treści, false = tylko bez połączenia. */
  attached?: boolean;
  limit?: number;
  offset?: number;
  [key: string]: string | number | boolean | undefined | null;
}

export interface FileInitPayload {
  original_name: string;
  size: number;
  directory: FileDirectory;
  file_type: FileType;
  mime_type?: string | null;
}

export interface FileInitResponseData {
  file_id: string;
  upload_url: string;
  public_url: string;
}

export interface DeleteFileResponseData {
  deleted: boolean;
  id: string;
}

export type FileInitResult = ApiResult<FileInitResponseData>;
export type FileConfirmResult = ApiResult<FileItemData>;
export type FileCollectionResult = ApiResult<FileCollectionResponseData>;
export type FileDeleteResult = ApiResult<DeleteFileResponseData>;
