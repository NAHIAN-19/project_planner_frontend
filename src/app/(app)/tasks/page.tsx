import type { Metadata } from "next";
import { TASK_STATUSES } from "@/components/status-options";
import type { TaskStatus } from "@/lib/types";
import { TaskList } from "./task-list";

export const metadata: Metadata = { title: "Tasks" };

export default async function TasksPage({ searchParams }: PageProps<"/tasks">) {
  const { status, view, mine } = await searchParams;
  const initialStatus = TASK_STATUSES.find((s) => s === status) ?? "";
  return (
    <TaskList
      initialStatus={initialStatus as TaskStatus | ""}
      initialView={view === "board" || view === "calendar" ? view : "list"}
      initialMine={mine === "true"}
    />
  );
}
