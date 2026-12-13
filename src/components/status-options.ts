import { humanize } from "@/lib/format";
import type { ProjectStatus, TaskStatus } from "@/lib/types";

export const PROJECT_STATUSES: ProjectStatus[] = ["not_started", "in_progress", "on_hold", "completed", "overdue"];
export const TASK_STATUSES: TaskStatus[] = ["not_started", "in_progress", "completed", "overdue"];

export const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: humanize(value) }));
