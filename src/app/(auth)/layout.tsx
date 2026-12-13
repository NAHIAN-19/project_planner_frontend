import { CheckIcon, LayersIcon } from "lucide-react";
import Link from "next/link";
import { FadeIn } from "@/components/app/motion";

const POINTS = [
  "Projects, tasks and due dates in one place",
  "Roles with clear ranks, so the right people decide",
  "See who is around before you ask",
];

/** A static preview of the product for the side panel. Decorative only. */
function Preview() {
  const rows = [
    { name: "Write launch copy", tag: "High", tone: "bg-warning", done: true },
    { name: "Review pricing page", tag: "Urgent", tone: "bg-destructive", done: false },
    { name: "Pick final fonts", tag: "Medium", tone: "bg-info", done: false },
  ];
  return (
    <div aria-hidden className="w-full max-w-sm rounded-xl border bg-card p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium">Website relaunch</p>
        <span className="flex -space-x-1.5">
          {["bg-foreground/80", "bg-foreground/50", "bg-foreground/25"].map((tone) => (
            <span key={tone} className={`size-5 rounded-full ring-2 ring-card ${tone}`} />
          ))}
        </span>
      </div>
      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full w-2/3 rounded-full bg-foreground" />
      </div>
      <ul className="space-y-2">
        {rows.map((row) => (
          <li key={row.name} className="flex items-center gap-2.5 rounded-md border px-2.5 py-2 text-sm">
            <span
              className={`flex size-4 items-center justify-center rounded-full border ${row.done ? "border-foreground bg-foreground text-background" : ""}`}
            >
              {row.done && <CheckIcon className="size-3" />}
            </span>
            <span className={`flex-1 truncate ${row.done ? "text-muted-foreground line-through" : ""}`}>{row.name}</span>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className={`size-1.5 rounded-full ${row.tone}`} />
              {row.tag}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-svh lg:grid-cols-[1fr_minmax(28rem,36rem)]">
      <aside className="relative hidden overflow-hidden border-r bg-muted/40 lg:flex lg:flex-col lg:justify-between lg:p-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
        />
        <Link href="/" className="relative flex w-fit items-center gap-2 font-semibold tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <LayersIcon className="size-4" />
          </span>
          Project Planner
        </Link>
        <FadeIn delay={0.05} className="relative space-y-8">
          <div className="space-y-4">
            <h2 className="max-w-md text-3xl font-semibold tracking-tight text-balance">
              Plan the work. Keep everyone in step.
            </h2>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              {POINTS.map((point) => (
                <li key={point} className="flex items-center gap-2.5">
                  <CheckIcon className="size-4 shrink-0 text-foreground" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <Preview />
        </FadeIn>
        <p className="relative text-xs text-muted-foreground">© {new Date().getFullYear()} Project Planner</p>
      </aside>

      <section className="flex flex-col items-center justify-center px-5 py-10 sm:px-10">
        <FadeIn className="w-full max-w-sm">
          <Link href="/" className="mb-8 flex items-center justify-center gap-2 font-semibold tracking-tight lg:hidden">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <LayersIcon className="size-4" />
            </span>
            Project Planner
          </Link>
          {children}
        </FadeIn>
      </section>
    </main>
  );
}
