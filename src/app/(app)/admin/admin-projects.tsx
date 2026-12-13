"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { DataPagination } from "@/components/app/data-pagination";
import { ListToolbar } from "@/components/app/entity-list";
import { FilterSelect } from "@/components/app/filter-select";
import { SearchInput } from "@/components/app/search-input";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { PROJECT_STATUSES, toOptions } from "@/components/status-options";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAction } from "@/hooks/use-action";
import { useListState } from "@/hooks/use-list-state";
import { formatDate } from "@/lib/format";
import type { AdminProject, ProjectStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { adminService } from "@/services/admin";

const STATUS_OPTIONS = toOptions(PROJECT_STATUSES);

export function AdminProjects() {
  const queryClient = useQueryClient();
  const [deleting, setDeleting] = useState<AdminProject | null>(null);
  const list = useListState({ status: "" as ProjectStatus | "" });
  const paramsFor = (page: number) => ({ page, search: list.debouncedSearch, ...list.filters });
  const optionsFor = (page: number) => ({
    queryKey: ["admin", "projects", paramsFor(page)],
    queryFn: () => adminService.projects(paramsFor(page)),
  });
  const query = useQuery({ ...optionsFor(list.page), placeholderData: (prev) => prev });

  const remove = useAction((id: number) => adminService.deleteProject(id), {
    success: "Project deleted.",
    invalidate: [["admin", "projects"], ["projects"]],
    onSuccess: () => setDeleting(null),
  });

  return (
    <>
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
          title="No projects found"
          description={list.isFiltered ? "Try another search or status." : undefined}
          action={
            list.isFiltered && (
              <Button variant="outline" onClick={list.reset}>
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <div className={cn("transition-opacity duration-150", query.isPlaceholderData && "opacity-60")}>
          <Card className="gap-0 py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Project</TableHead>
                  <TableHead className="hidden md:table-cell">Owner</TableHead>
                  <TableHead className="hidden sm:table-cell">Status</TableHead>
                  <TableHead className="hidden md:table-cell">Due</TableHead>
                  <TableHead className="w-12 pr-4" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data.results.map((p) => (
                  <TableRow key={p.id} className="group">
                    <TableCell className="max-w-[14rem] pl-4 sm:max-w-sm">
                      <Link href={`/projects/${p.id}`} className="block truncate font-medium underline-offset-4 hover:underline">
                        {p.name}
                      </Link>
                      <p className="truncate text-muted-foreground md:hidden">by {p.owner}</p>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">{p.owner}</TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <StatusBadge value={p.status} />
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground tabular-nums md:table-cell">{formatDate(p.due_date)}</TableCell>
                    <TableCell className="pr-4 text-right">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Delete ${p.name}`}
                            onClick={() => setDeleting(p)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2Icon />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Delete</TooltipContent>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <DataPagination
            page={list.page}
            count={query.data.count}
            onPageChange={list.setPage}
            onPrefetch={(page) => queryClient.prefetchQuery(optionsFor(page))}
          />
        </div>
      )}
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this project?"
        description={`"${deleting?.name ?? ""}" and all of its tasks will be deleted for everyone. This can't be undone.`}
        confirmLabel="Delete project"
        loading={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </>
  );
}
