import { api } from "@/lib/api";
import type { DashboardStats } from "@/lib/types";

export const dashboardService = {
  /** Every number on the dashboard in one request. */
  get: () => api<DashboardStats>("dashboard"),
};
