import { LayersIcon } from "lucide-react";
import Link from "next/link";
import { FadeIn } from "@/components/app/motion";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-muted/40 px-4 py-10">
      <FadeIn className="w-full max-w-sm">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2 font-semibold tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <LayersIcon className="size-4" />
          </span>
          Project Planner
        </Link>
        <div className="rounded-xl border bg-card p-6 shadow-xs sm:p-8">{children}</div>
      </FadeIn>
    </main>
  );
}
