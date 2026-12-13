import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TaskDetail } from "./task-detail";

export const metadata: Metadata = { title: "Task" };

export default async function TaskPage({ params }: PageProps<"/tasks/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  return <TaskDetail id={id} />;
}
