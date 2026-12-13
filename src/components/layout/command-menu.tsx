"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDaysIcon, FolderKanbanIcon, KanbanSquareIcon, SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { PriorityIcon } from "@/components/app/priority";
import { StatusBadge } from "@/components/app/status-badge";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Spinner } from "@/components/ui/spinner";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { projectQueries, taskQueries } from "@/lib/queries";
import { ACCOUNT_NAV, ADMIN_NAV, WORKSPACE_NAV } from "./nav";

const QUICK_VIEWS = [
  { href: "/tasks?view=calendar", label: "Task calendar", icon: CalendarDaysIcon },
  { href: "/tasks?view=board&mine=true", label: "My task board", icon: KanbanSquareIcon },
];

const RESULTS = 5;

/** Ctrl/Cmd+K: jump to a page, a project or a task. Searches only once you type two letters. */
export function CommandMenu() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const term = useDebouncedValue(query.trim(), 250);
  const searching = open && term.length >= 2;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const projects = useQuery({ ...projectQueries.list({ search: term, page_size: RESULTS }), enabled: searching });
  const tasks = useQuery({ ...taskQueries.list({ search: term, page_size: RESULTS }), enabled: searching });

  const pages = [...WORKSPACE_NAV, ...QUICK_VIEWS, ...ACCOUNT_NAV, ...(user?.role === "admin" ? [ADMIN_NAV] : [])];
  const needle = query.trim().toLowerCase();
  const matchedPages = needle ? pages.filter((page) => page.label.toLowerCase().includes(needle)) : pages;
  const projectHits = searching ? (projects.data?.results ?? []) : [];
  const taskHits = searching ? (tasks.data?.results ?? []) : [];
  const loading = searching && (projects.isFetching || tasks.isFetching);

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="h-8 gap-2 px-2 text-muted-foreground sm:w-56 sm:justify-start sm:px-3"
        aria-label="Search"
      >
        <SearchIcon className="size-4" />
        <span className="hidden sm:inline">Search…</span>
        <kbd className="pointer-events-none ml-auto hidden rounded border bg-muted px-1.5 font-mono text-[10px] font-medium sm:inline">
          Ctrl K
        </kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
          if (!value) setQuery("");
        }}
        title="Search"
        description="Jump to a page, project or task"
        className="top-[15%] translate-y-0 sm:max-w-xl"
        showCloseButton={false}
      >
        <Command shouldFilter={false}>
          <CommandInput value={query} onValueChange={setQuery} placeholder="Search pages, projects and tasks…" />
          <CommandList>
            <CommandEmpty>
              {loading ? <Spinner className="mx-auto size-4" /> : searching ? "Nothing matches that." : "Type two letters to search."}
            </CommandEmpty>
            {matchedPages.length > 0 && (
              <CommandGroup heading="Go to">
                {matchedPages.map((page) => (
                  <CommandItem key={page.href} value={`page:${page.href}`} onSelect={() => go(page.href)}>
                    <page.icon />
                    {page.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {projectHits.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading="Projects">
                  {projectHits.map((project) => (
                    <CommandItem
                      key={project.id}
                      value={`project:${project.id}`}
                      onSelect={() => go(`/projects/${project.id}`)}
                      onPointerEnter={() => queryClient.prefetchQuery(projectQueries.detail(project.id))}
                    >
                      <FolderKanbanIcon />
                      <span className="truncate">{project.name}</span>
                      <StatusBadge value={project.status} className="ml-auto shrink-0" />
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
            {taskHits.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading="Tasks">
                  {taskHits.map((task) => (
                    <CommandItem
                      key={task.id}
                      value={`task:${task.id}`}
                      onSelect={() => go(`/tasks/${task.id}`)}
                      onPointerEnter={() => queryClient.prefetchQuery(taskQueries.detail(task.id))}
                    >
                      <PriorityIcon value={task.priority} />
                      <span className="min-w-0 flex-1 truncate">{task.name}</span>
                      <CommandShortcut className="max-w-[40%] truncate tracking-normal">{task.project_name}</CommandShortcut>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
          <div className="flex items-center justify-between border-t px-3 py-2 text-xs text-muted-foreground">
            <span>↑↓ to move, Enter to open</span>
            {loading && <Spinner className="size-3" />}
          </div>
        </Command>
      </CommandDialog>
    </>
  );
}
