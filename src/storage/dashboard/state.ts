import type { DashboardResponseData } from "../../api/dashboard/types";

export interface DashboardState {
  data: DashboardResponseData | null;
  /** Tylko pierwsze pobranie i ręczne odświeżenie — ciche odświeżanie w tle go nie rusza. */
  loading: boolean;
  /** Znacznik czasu (ms) ostatniego udanego pobrania. */
  fetchedAt: number | null;
}

export function state(): DashboardState {
  return {
    data: null,
    loading: false,
    fetchedAt: null,
  };
}
