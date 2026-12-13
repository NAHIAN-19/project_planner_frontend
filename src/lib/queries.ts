import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { peopleService, sessionsService } from "@/services/account";
import { dashboardService } from "@/services/dashboard";
import { projectsService, type ProjectFilters } from "@/services/projects";
import { tasksService, type TaskFilters } from "@/services/tasks";

/**
 * One place for query keys and fetchers, so a hover prefetch and the page
 * that later reads the data hit the same cache entry.
 */
export const projectQueries = {
  list: (filters: ProjectFilters) =>
    queryOptions({
      queryKey: ["projects", "list", filters],
      queryFn: () => projectsService.list(filters),
      placeholderData: keepPreviousData,
    }),
  detail: (id: number) =>
    queryOptions({ queryKey: ["projects", "detail", id], queryFn: () => projectsService.get(id), staleTime: 60_000 }),
  roles: (id: number) =>
    queryOptions({ queryKey: ["projects", "detail", id, "roles"], queryFn: () => projectsService.roles(id), staleTime: 60_000 }),
  invitations: (id: number) =>
    queryOptions({ queryKey: ["projects", "detail", id, "invitations"], queryFn: () => projectsService.invitations(id) }),
};

export const taskQueries = {
  list: (filters: TaskFilters) =>
    queryOptions({
      queryKey: ["tasks", "list", filters],
      queryFn: () => tasksService.list(filters),
      placeholderData: keepPreviousData,
    }),
  detail: (id: number) =>
    queryOptions({ queryKey: ["tasks", "detail", id], queryFn: () => tasksService.get(id), staleTime: 60_000 }),
};

export const dashboardQueries = {
  summary: () => queryOptions({ queryKey: ["dashboard"], queryFn: dashboardService.get, staleTime: 30_000 }),
};

export const peopleQueries = {
  profile: (username: string) =>
    queryOptions({
      queryKey: ["people", username.toLowerCase()],
      queryFn: () => peopleService.get(username),
      staleTime: 60_000,
    }),
};

export const sessionQueries = {
  list: () => queryOptions({ queryKey: ["sessions"], queryFn: sessionsService.list }),
};
