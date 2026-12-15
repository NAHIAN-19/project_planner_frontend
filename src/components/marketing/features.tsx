import { Face } from "@/components/marketing/face";
import { BellIcon, CalendarDaysIcon, ShieldCheckIcon, SmartphoneIcon } from "lucide-react";

const FEATURES = [
  {
    icon: ShieldCheckIcon,
    title: "Roles with real ranks",
    body: "Make your own roles, order them, and pick what each can do. Nobody can manage someone ranked above them.",
    visual: (
      <ol aria-hidden className="space-y-1.5 text-xs">
        {[
          ["Owner", "w-full"],
          ["Lead", "w-4/5"],
          ["Editor", "w-3/5"],
          ["Viewer", "w-2/5"],
        ].map(([role, width], i) => (
          <li key={role} className="flex items-center gap-2">
            <span className="w-5 text-right text-muted-foreground tabular-nums">{i + 1}</span>
            <span className={`flex h-6 items-center rounded-md bg-foreground/[0.06] px-2 font-medium ${width}`}>{role}</span>
          </li>
        ))}
      </ol>
    ),
  },
  {
    icon: BellIcon,
    title: "Know who's around",
    body: "See who's active right now and when others were last in, and get told the moment something changes.",
    visual: (
      <div aria-hidden className="flex items-center gap-3 text-xs">
        {(
          [
            ["ar", "bg-success", "Active now"],
            ["mk", "bg-warning", "5 min ago"],
            ["js", "bg-muted-foreground/40", "Yesterday"],
          ] as const
        ).map(([who, dot, when]) => (
          <span key={who} className="flex flex-col items-center gap-1.5">
            <span className="relative flex">
              <Face who={who} size={36} />
              <span className={`absolute right-0 bottom-0 size-2.5 rounded-full ring-2 ring-card ${dot}`} />
            </span>
            <span className="text-muted-foreground">{when}</span>
          </span>
        ))}
      </div>
    ),
  },
  {
    icon: CalendarDaysIcon,
    title: "Three ways to see the work",
    body: "A list for detail, a board for flow and a calendar for dates. Filters and sorting carry across.",
    visual: (
      <div aria-hidden className="grid grid-cols-3 gap-1.5">
        {[3, 2, 1].map((n, col) => (
          <div key={col} className="space-y-1.5 rounded-lg bg-muted/70 p-1.5">
            {Array.from({ length: n }, (_, i) => (
              <span key={i} className="block h-4 rounded bg-card shadow-xs first:bg-[var(--brand-soft)]" />
            ))}
          </div>
        ))}
      </div>
    ),
  },
  {
    icon: SmartphoneIcon,
    title: "Built for every screen",
    body: "Works from a 350px phone to a wide monitor, installs like an app, and calms its animations on slower devices.",
    visual: (
      <div aria-hidden className="flex items-end gap-2">
        <span className="h-14 w-8 rounded-lg border-2 border-foreground/20" />
        <span className="h-16 w-12 rounded-lg border-2 border-foreground/20" />
        <span className="h-20 w-28 rounded-lg border-2 border-foreground/20" />
      </div>
    ),
  },
];

export function Features() {
  return (
    <ul className="reveal-children grid gap-4 sm:grid-cols-2">
      {FEATURES.map(({ icon: Icon, title, body, visual }) => (
        <li key={title} className="squircle flex flex-col justify-between gap-8 rounded-3xl border bg-card p-6 sm:p-7">
          <div className="flex h-24 items-center justify-center rounded-2xl bg-muted/40 px-4">{visual}</div>
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold">
              <Icon className="size-4 text-[var(--brand)] transition-colors" />
              {title}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">{body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
