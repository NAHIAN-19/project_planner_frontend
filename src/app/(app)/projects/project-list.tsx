"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DataPagination } from "@/components/app/data-pagination";
import { EntityList, EntityRow, ListToolbar } from "@/components/app/entity-list";
import { FilterSelect } from "@/components/app/filter-select";
import { FormDialog } from "@/components/app/form-dialog";
import { PageHeader } from "@/components/app/page-header";
import { SearchInput } from "@/components/app/search-input";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { ProjectForm } from "@/components/projects/project-form";
import { PROJECT_STATUSES, toOptions } from "@/components/status-options";
import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { useListState } from "@/hooks/use-list-state";
import { dueLabel } from "@/lib/format";
import { projectQueries } from "@/lib/queries";
import type { ProjectStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { projectsService } from "@/services/projects";

const STATUS_OPTIONS = toOptions(PROJECT_STATUSES);

export function ProjectList() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);
  const list = useListState({ status: "" as ProjectStatus | "" });

  const filtersFor = (page: number) => ({ page, search: list.debouncedSearch, status: list.filters.status, ordering: "-created_at" });
  const query = useQuery(projectQueries.list(filtersFor(list.page)));

  const create = useAction(projectsService.create, {
    success: "Project created.",
    invalidate: [["projects", "list"], ["dashboard"]],
    onSuccess: (project) => router.push(`/projects/${project.id}`),
  });

  const newButton = (
    <Button onClick={() => setCreating(true)}>
      <PlusIcon /> New project
    </Button>
  );

  return (
    <>
      <PageHeader title="Projects" description="Projects you own or belong to." actions={newButton} />

      <ListToolbar>
        <SearchInput value={list.search} onChange={list.setSearch} placeholder="Search projects" />
        <FilterSelect
          label="Filter by status"
          allLabel="All statuses"
          value={list.filters.status}
          onChange={(v) => list.setFilter("status", v as ProjectStatus | "")}
          options={STATUS_OPTIONS}
        />
      </ListToolbar>

      {query.isLoading ? (
        <ListSkeleton />
      ) : query.error ? (
        <ErrorState error={query.error} />
      ) : !query.data?.results.length ? (
        <EmptyState
          illustration={list.isFiltered ? "search" : "projects"}
          title={list.isFiltered ? "No projects match" : "No projects yet"}
          description={list.isFiltered ? "Try another search or status." : "Create a project to start planning."}
          action={
            list.isFiltered ? (
              <Button variant="outline" onClick={list.reset}>
                Clear filters
              </Button>
            ) : (
              newButton
            )
          }
        />
      ) : (
        <div className={cn("transition-opacity duration-150", query.isPlaceholderData && "opacity-60")}>
          <EntityList>
            {query.data.results.map((project) => (
              <EntityRow
                key={project.id}
                href={`/projects/${project.id}`}
                title={project.name}
                subtitle={project.description}
                onPrefetch={() => queryClient.prefetchQuery(projectQueries.detail(project.id))}
                meta={
                  <>
                    <span className="tabular-nums">{dueLabel(project.due_date)}</span>
                    <StatusBadge value={project.status} />
                  </>
                }
              />
            ))}
          </EntityList>
          <DataPagination
            page={list.page}
            count={query.data.count}
            onPageChange={list.setPage}
            onPrefetch={(page) => queryClient.prefetchQuery(projectQueries.list(filtersFor(page)))}
          />
        </div>
      )}

      <FormDialog open={creating} onOpenChange={setCreating} title="New project" description="You can invite people once it's created.">
        <ProjectForm submitLabel="Create project" loading={create.isPending} onSubmit={(input) => create.mutate(input)} onCancel={() => setCreating(false)} />
      </FormDialog>
    </>
  );
}
