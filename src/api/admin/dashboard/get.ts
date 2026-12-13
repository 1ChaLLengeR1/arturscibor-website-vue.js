import { apiGet } from "../../common/fetch";
import type { DashboardResult } from "../../dashboard/types";

export function getDashboard(): Promise<DashboardResult> {
  return apiGet("/api/v1/admin/dashboard", { jwt: true });
}
