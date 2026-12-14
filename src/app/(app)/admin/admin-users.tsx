"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DataPagination } from "@/components/app/data-pagination";
import { ListToolbar } from "@/components/app/entity-list";
import { FilterSelect } from "@/components/app/filter-select";
import { SearchInput } from "@/components/app/search-input";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { useAuth } from "@/components/auth-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAction } from "@/hooks/use-action";
import { useListState } from "@/hooks/use-list-state";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { adminService } from "@/services/admin";

const ROLES = [
  { value: "admin", label: "Admins" },
  { value: "user", label: "Users" },
];
const ACTIVE = [
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

export function AdminUsers() {
  const { user: me } = useAuth();
  const queryClient = useQueryClient();
  const list = useListState({ role: "", is_active: "" });
  const paramsFor = (page: number) => ({ page, search: list.debouncedSearch, ...list.filters });
  const optionsFor = (page: number) => ({
    queryKey: ["admin", "users", paramsFor(page)],
    queryFn: () => adminService.users(paramsFor(page)),
  });
  const query = useQuery({ ...optionsFor(list.page), placeholderData: (prev) => prev });

  const setActive = useAction(({ id, active }: { id: number; active: boolean }) => adminService.setUsersActive([id], active), {
    success: (res) => res.status,
    invalidate: [["admin", "users"]],
  });

  return (
    <>
      <ListToolbar>
        <SearchInput value={list.search} onChange={list.setSearch} placeholder="Search username or email" />
        <FilterSelect label="Filter by role" allLabel="All roles" value={list.filters.role} onChange={(v) => list.setFilter("role", v)} options={ROLES} />
        <FilterSelect
          label="Filter by status"
          allLabel="Any status"
          value={list.filters.is_active}
          onChange={(v) => list.setFilter("is_active", v)}
          options={ACTIVE}
        />
      </ListToolbar>
      {query.isLoading ? (
        <ListSkeleton />
      ) : query.error ? (
        <ErrorState error={query.error} />
      ) : !query.data?.results.length ? (
        <EmptyState
          illustration={list.isFiltered ? "search" : "people"}
          title="No users found"
          description={list.isFiltered ? "Try another search, role or status." : undefined}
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
                  <TableHead className="pl-4">User</TableHead>
                  <TableHead className="hidden sm:table-cell">Role</TableHead>
                  <TableHead className="hidden sm:table-cell">Status</TableHead>
                  <TableHead className="pr-4 text-right">Active</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data.results.map((u) => {
                  const pending = setActive.isPending && setActive.variables?.id === u.id;
                  const checked = pending ? !!setActive.variables?.active : u.is_active;
                  return (
                    <TableRow key={u.id}>
                      <TableCell className="pl-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-8">
                            <AvatarFallback className="text-xs">{initials(u.username)}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="flex items-center gap-2 truncate font-medium">
                              {u.username}
                              {u.role === "admin" && (
                                <Badge variant="secondary" className="font-normal sm:hidden">
                                  Admin
                                </Badge>
                              )}
                            </p>
                            <p className="max-w-[12rem] truncate text-muted-foreground sm:max-w-xs">{u.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge variant={u.role === "admin" ? "secondary" : "outline"} className="font-normal capitalize">
                          {u.role}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <StatusBadge value={u.is_active ? "completed" : "overdue"} label={u.is_active ? "Active" : "Inactive"} />
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <Switch
                          aria-label={`${u.is_active ? "Deactivate" : "Activate"} ${u.username}`}
                          checked={checked}
                          disabled={setActive.isPending || u.id === me?.id}
                          onCheckedChange={(active) => setActive.mutate({ id: u.id, active })}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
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
    </>
  );
}
