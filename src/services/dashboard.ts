import { api } from "@/lib/api";
import type { DashboardStats, StatusEnvelope } from "@/lib/types";

export const dashboardService = {
  /** Every number on the dashboard in one request. */
  get: async () => (await api<StatusEnvelope<DashboardStats>>("dashboard")).data,
};
