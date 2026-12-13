import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetail } from "./project-detail";

export const metadata: Metadata = { title: "Project" };

export default async function ProjectPage({ params }: PageProps<"/projects/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  return <ProjectDetail id={id} />;
}
