import type { DashboardResponseData } from "../../api/dashboard/types";

export interface DashboardState {
  data: DashboardResponseData | null;
}

export function state(): DashboardState {
  return { data: null };
}
