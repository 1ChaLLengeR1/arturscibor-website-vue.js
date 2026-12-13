import type { ProjectLevel, ProjectResponseData, ProjectType } from "@/api/projects/types";
import { emptyTranslated, type Translated } from "@/utils/content-language";

// Odwzorowują enumy backendu (`project_type`, `project_level`), w kolejności list wyboru.
export const PROJECT_TYPES: ProjectType[] = ["commercial", "personal", "open_source"];
export const PROJECT_LEVELS: ProjectLevel[] = ["beginner", "intermediate", "advanced", "expert"];

export function isProjectType(value: string): value is ProjectType {
  return (PROJECT_TYPES as string[]).includes(value);
}

export function isProjectLevel(value: string): value is ProjectLevel {
  return (PROJECT_LEVELS as string[]).includes(value);
}

/**
 * Treść formularza. Krótki opis, opis i rola są osobne dla każdego języka; nazwa i reszta
 * pól są wspólne.
 */
export interface ProjectDraft {
  name: string;
  type: ProjectType | "";
  level: ProjectLevel | "";
  shortDescriptions: Translated;
  descriptions: Translated;
  roles: Translated;
  /** Daty w formacie pola daty (`RRRR-MM-DD`); puste = brak. */
  startedAt: string;
  completedAt: string;
  /** Tekst z pola liczbowego; pusty = bez kolejności. */
  order: string;
  support: boolean;
  liveUrl: string;
  githubUrl: string;
  technologies: string[];
}

export function emptyDraft(): ProjectDraft {
  return {
    name: "",
    type: "",
    level: "",
    shortDescriptions: emptyTranslated(),
    descriptions: emptyTranslated(),
    roles: emptyTranslated(),
    startedAt: "",
    completedAt: "",
    order: "",
    support: false,
    liveUrl: "",
    githubUrl: "",
    technologies: [],
  };
}

/** `RRRR-MM-DD` → `MM.RRRR`. */
function monthLabel(date: string): string {
  const [year, month] = date.split("-");
  return `${month}.${year}`;
}

/**
 * Okres projektu do tabeli: „01.2026 – 03.2026"; bez daty końca — `presentLabel` („obecnie").
 * `null`, gdy projekt nie ma daty rozpoczęcia.
 */
export function periodLabel(project: ProjectResponseData, presentLabel: string): string | null {
  if (!project.started_at) return null;
  const end = project.completed_at ? monthLabel(project.completed_at) : presentLabel;
  return `${monthLabel(project.started_at)} – ${end}`;
}
