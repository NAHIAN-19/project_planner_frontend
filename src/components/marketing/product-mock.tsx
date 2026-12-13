"use client";

import { CalendarDaysIcon, CheckIcon, KanbanSquareIcon, LayersIcon, ListIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

type View = "list" | "board" | "calendar";
type Status = "todo" | "doing" | "done";

interface MockTask {
  id: number;
  name: string;
  priority: "Urgent" | "High" | "Medium";
  who: string;
  day: number;
  status: Status;
}

const START: MockTask[] = [
  { id: 1, name: "Write launch copy", priority: "High", who: "AR", day: 3, status: "done" },
  { id: 2, name: "Review pricing page", priority: "Urgent", who: "MK", day: 4, status: "doing" },
  { id: 3, name: "Pick final fonts", priority: "Medium", who: "JS", day: 9, status: "doing" },
  { id: 4, name: "QA on small phones", priority: "High", who: "AR", day: 11, status: "todo" },
  { id: 5, name: "Send beta invites", priority: "Medium", who: "MK", day: 16, status: "todo" },
];

const DOT: Record<MockTask["priority"], string> = { Urgent: "bg-destructive", High: "bg-warning", Medium: "bg-info" };
const COLUMNS: { key: Status; label: string }[] = [
  { key: "todo", label: "To do" },
  { key: "doing", label: "In progress" },
  { key: "done", label: "Done" },
];
const VIEWS: { key: View; label: string; icon: typeof ListIcon }[] = [
  { key: "list", label: "List", icon: ListIcon },
  { key: "board", label: "Board", icon: KanbanSquareIcon },
  { key: "calendar", label: "Calendar", icon: CalendarDaysIcon },
];
const NEXT: Record<Status, Status> = { todo: "doing", doing: "done", done: "todo" };

function Check({ task, onToggle }: { task: MockTask; onToggle: (id: number) => void }) {
  const done = task.status === "done";
  return (
    <button
      type="button"
      onClick={() => onToggle(task.id)}
      aria-label={done ? `Mark "${task.name}" as not done` : `Mark "${task.name}" as done`}
      aria-pressed={done}
      className={cn(
        "flex size-4 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,transform] duration-150 active:scale-90",
        done ? "border-foreground bg-foreground text-background" : "border-input hover:border-foreground/60",
      )}
    >
      <CheckIcon className={cn("size-3 transition-opacity duration-150", done ? "opacity-100" : "opacity-0")} />
    </button>
  );
}

function Who({ initials }: { initials: string }) {
  return (
    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[9px] font-medium text-muted-foreground">
      {initials}
    </span>
  );
}

/**
 * A working miniature of the app for the home page: switch views, tick tasks off and move
 * them across the board. Everything is local state; nothing is sent anywhere.
 */
export function ProductMock() {
  const [view, setView] = useState<View>("board");
  const [tasks, setTasks] = useState(START);

  const toggle = (id: number) =>
    setTasks((all) => all.map((t) => (t.id === id ? { ...t, status: t.status === "done" ? "todo" : "done" } : t)));
  const advance = (id: number) => setTasks((all) => all.map((t) => (t.id === id ? { ...t, status: NEXT[t.status] } : t)));
  const done = tasks.filter((t) => t.status === "done").length;
  const progress = Math.round((done / tasks.length) * 100);

  return (
    <figure
      aria-label="Interactive preview of Project Planner"
      className="squircle overflow-hidden rounded-3xl border bg-card/90 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_24px_48px_-24px_rgb(0_0_0/0.18)] backdrop-blur"
    >
      {/* window bar */}
      <div className="flex items-center gap-2 border-b px-4 py-2.5">
        <span aria-hidden className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
        </span>
        <span className="mx-auto flex items-center gap-1.5 text-xs text-muted-foreground">
          <LayersIcon className="size-3.5" />
          Website relaunch
        </span>
        <span aria-hidden className="w-10" />
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium">Website relaunch</p>
            <p className="text-xs text-muted-foreground tabular-nums">
              {done} of {tasks.length} done
            </p>
          </div>
          <div role="tablist" aria-label="View" className="flex rounded-lg bg-muted p-0.5">
            {VIEWS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={view === key}
                onClick={() => setView(key)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-[background-color,color,box-shadow] duration-150",
                  view === key ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" />
                <span className="hidden min-[400px]:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-foreground transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="min-h-[15.5rem]">
          {view === "list" && (
            <ul className="divide-y rounded-xl border">
              {tasks.map((task) => (
                <li key={task.id} className="flex items-center gap-2.5 px-3 py-2.5 text-sm">
                  <Check task={task} onToggle={toggle} />
                  <span className={cn("min-w-0 flex-1 truncate transition-colors", task.status === "done" && "text-muted-foreground line-through")}>
                    {task.name}
                  </span>
                  <span className="hidden items-center gap-1.5 text-xs text-muted-foreground min-[400px]:flex">
                    <span className={cn("size-1.5 rounded-full", DOT[task.priority])} />
                    {task.priority}
                  </span>
                  <Who initials={task.who} />
                </li>
              ))}
            </ul>
          )}

          {view === "board" && (
            <div className="grid grid-cols-3 gap-2">
              {COLUMNS.map((column) => {
                const items = tasks.filter((t) => t.status === column.key);
                return (
                  <div key={column.key} className="min-w-0 rounded-xl bg-muted/60 p-1.5">
                    <p className="flex items-center justify-between px-1.5 pt-0.5 pb-2 text-[11px] font-medium text-muted-foreground">
                      {column.label}
                      <span className="tabular-nums">{items.length}</span>
                    </p>
                    <ul className="space-y-1.5">
                      {items.map((task) => (
                        <li key={task.id}>
                          <button
                            type="button"
                            onClick={() => advance(task.id)}
                            aria-label={`Move "${task.name}" to ${COLUMNS.find((c) => c.key === NEXT[task.status])?.label}`}
                            className="group w-full rounded-lg border bg-card p-2 text-left shadow-xs transition-[border-color,box-shadow,transform] duration-150 hover:border-foreground/20 hover:shadow-sm active:scale-[0.98]"
                          >
                            <span className={cn("line-clamp-2 text-xs leading-snug", task.status === "done" && "text-muted-foreground line-through")}>
                              {task.name}
                            </span>
                            <span className="mt-2 flex items-center justify-between">
                              <span className={cn("size-1.5 rounded-full", DOT[task.priority])} />
                              <Who initials={task.who} />
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}

          {view === "calendar" && (
            <div className="grid grid-cols-7 overflow-hidden rounded-xl border text-[10px]">
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <span key={i} className="border-b bg-muted/50 py-1 text-center font-medium text-muted-foreground">
                  {d}
                </span>
              ))}
              {Array.from({ length: 21 }, (_, i) => i + 1).map((day) => {
                const due = tasks.filter((t) => t.day === day);
                return (
                  <div key={day} className="min-h-12 border-r border-b p-1 [&:nth-child(7n)]:border-r-0">
                    <span className={cn("tabular-nums", day === 9 ? "font-semibold text-foreground" : "text-muted-foreground")}>{day}</span>
                    {due.map((t) => (
                      <span
                        key={t.id}
                        className={cn(
                          "mt-0.5 block truncate rounded px-1 py-0.5 text-[9px] leading-tight",
                          t.status === "done" ? "bg-muted text-muted-foreground line-through" : "bg-foreground text-background",
                        )}
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <figcaption className="text-center text-xs text-muted-foreground">
          {view === "board" ? "Tap a card to move it along." : view === "list" ? "Tick a task off." : "Due dates at a glance."}
        </figcaption>
      </div>
    </figure>
  );
}
