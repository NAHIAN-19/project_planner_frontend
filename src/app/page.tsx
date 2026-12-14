import { LayersIcon } from "lucide-react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { Features } from "@/components/marketing/features";
import { FxTierSetter } from "@/components/marketing/fx-tier";
import { Hero } from "@/components/marketing/hero";
import { Pricing } from "@/components/marketing/pricing";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { unwrap } from "@/lib/envelope";
import { API_ROOT } from "@/lib/server/config";
import type { Plan } from "@/lib/types";

export const metadata: Metadata = {
  title: { absolute: "Project Planner · Plan the work, keep everyone in step" },
  description: "Projects, tasks, roles with real ranks and live presence, in one calm workspace. Free to start.",
  openGraph: {
    title: "Project Planner",
    description: "Projects, tasks, roles with real ranks and live presence, in one calm workspace.",
    type: "website",
    images: [{ url: "/marketing/og.png", width: 1200, height: 630, alt: "Project Planner: plan the work, keep everyone in step" }],
  },
  twitter: { card: "summary_large_image", images: ["/marketing/og.png"] },
};

/** Public plans from the API, cached for five minutes. Null when the API can't be reached. */
async function loadPlans(): Promise<Plan[] | null> {
  try {
    const res = await fetch(`${API_ROOT}/subscriptions/plans/`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    return unwrap<Plan[]>(await res.json());
  } catch {
    return null;
  }
}

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold">
      <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <LayersIcon className="size-4" />
      </span>
      Project Planner
    </Link>
  );
}

function Section({ id, eyebrow, title, intro, children }: { id: string; eyebrow: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24">
      <div className="reveal mx-auto mb-10 max-w-2xl text-center sm:mb-14">
        <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>
        <h2 id={`${id}-title`} className="mt-2 text-3xl font-semibold sm:text-4xl">
          {title}
        </h2>
        {intro && <p className="mt-4 text-muted-foreground">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

export default async function Home() {
  const [store, plans] = await Promise.all([cookies(), loadPlans()]);
  const signedIn = store.has("pp_refresh");

  return (
    <div className="flex min-h-svh flex-col">
      <FxTierSetter />
      <header className="header-solid sticky top-0 z-30 border-b border-transparent bg-background/70 backdrop-blur-lg supports-[backdrop-filter]:bg-background/55">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-4 px-5 sm:px-8">
          <Logo />
          <nav aria-label="Sections" className="ml-6 hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#pricing" className="transition-colors hover:text-foreground">
              Pricing
            </a>
            <a href="#features" className="transition-colors hover:text-foreground">
              Features
            </a>
          </nav>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            {signedIn ? (
              <Button asChild size="sm">
                <Link href="/dashboard" prefetch>
                  Open dashboard
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild size="sm" variant="ghost" className="max-[359px]:hidden">
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/register">Start free</Link>
                </Button>
              </>
            )}
          </div>
        </div>
        <div aria-hidden className="scroll-progress absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-[var(--brand-blue)] via-[var(--brand-violet)] to-[var(--brand-teal)]" />
      </header>

      <main className="flex-1">
        <Hero signedIn={signedIn} />

        <Section id="pricing" eyebrow="Pricing" title="Start free. Grow when the team does." intro="Every plan has every feature. Plans differ only in how many projects and people you can have.">
          <Pricing plans={plans} signedIn={signedIn} />
        </Section>

        <div className="border-y bg-muted/30">
          <Section id="features" eyebrow="Features" title="Everything a small team needs, nothing it doesn't">
            <Features />
          </Section>
        </div>

        <section aria-labelledby="cta-title" className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <div className="reveal squircle relative isolate overflow-hidden rounded-3xl border px-6 py-12 text-center sm:px-12 sm:py-16">
            <div aria-hidden className="bg-mesh animate-mesh absolute inset-0 -z-10" />
            <h2 id="cta-title" className="text-3xl font-semibold sm:text-4xl">
              Your next project starts here
            </h2>
            <p className="mx-auto mt-3 max-w-md text-muted-foreground">Set up a project, invite your team and assign the first task in a couple of minutes.</p>
            <Button asChild size="lg" className="mt-8">
              <Link href={signedIn ? "/dashboard" : "/register"}>{signedIn ? "Open dashboard" : "Create your free account"}</Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:px-8">
          <Logo />
          <nav aria-label="Footer" className="flex gap-5">
            <a href="#pricing" className="hover:text-foreground">
              Pricing
            </a>
            <Link href="/login" className="hover:text-foreground">
              Sign in
            </Link>
            <Link href="/support" className="hover:text-foreground">
              Support
            </Link>
          </nav>
          <p>© {new Date().getFullYear()} Project Planner</p>
        </div>
      </footer>
    </div>
  );
}
