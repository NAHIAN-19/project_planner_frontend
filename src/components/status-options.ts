import { humanize } from "@/lib/format";
import type { ProjectStatus, TaskPriority, TaskStatus } from "@/lib/types";

export const PROJECT_STATUSES: ProjectStatus[] = ["not_started", "in_progress", "on_hold", "completed", "overdue"];
export const TASK_STATUSES: TaskStatus[] = ["not_started", "in_progress", "completed", "overdue"];
/** Highest first, the order people scan for. */
export const TASK_PRIORITIES: TaskPriority[] = ["urgent", "high", "medium", "low"];

export const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: humanize(value) }));
