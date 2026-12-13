import { apiGet } from "../common/fetch";
import type { ProjectCollectionResult, ProjectResult } from "./types";

export function getProjectsCollection(lang?: string): Promise<ProjectCollectionResult> {
  return apiGet("/api/v1/projects/collection", { query: { lang } });
}

/** `idOrSlug` — UUID projektu albo jego `slug`. */
export function getProject(idOrSlug: string, lang?: string): Promise<ProjectResult> {
  return apiGet(`/api/v1/projects/${encodeURIComponent(idOrSlug)}`, { query: { lang } });
}
