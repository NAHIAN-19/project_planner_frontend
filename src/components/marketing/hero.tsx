import { ArrowRightIcon, CalendarClockIcon } from "lucide-react";
import Link from "next/link";
import { Face, type PersonKey } from "@/components/marketing/face";
import { ParticleField } from "@/components/marketing/particle-field";
import { RotatingWord } from "@/components/marketing/rotating-word";
import { Showcase } from "@/components/marketing/showcase";
import { Button } from "@/components/ui/button";

const WORDS = ["launch", "sprint", "rebrand", "move", "release"];
const FACES: PersonKey[] = ["mk", "js", "ar"];

function Word({ i, children, mark }: { i: number; children: React.ReactNode; mark?: string }) {
  return (
    <span className={mark ? "hero-word hero-mark inline-block" : "hero-word inline-block"} style={{ "--i": i, "--mark": mark } as React.CSSProperties}>
      {children}
    </span>
  );
}

/** Three teammates inline in the headline, with a live dot. Decorative. */
function Faces({ i }: { i: number }) {
  return (
    <span aria-hidden className="hero-word relative mx-[0.08em] inline-flex translate-y-[0.06em] align-baseline" style={{ "--i": i } as React.CSSProperties}>
      {FACES.map((who, n) => (
        <span key={who} style={{ marginLeft: n ? "-0.22em" : 0 }} className="flex">
          <Face who={who} size={96} className="size-[0.82em] ring-[0.05em] ring-background" />
        </span>
      ))}
      <span className="absolute -right-[0.04em] bottom-[0.02em] size-[0.2em]">
        <span className="live-ring absolute inset-0 rounded-full bg-success" />
        <span className="absolute inset-0 rounded-full bg-success ring-[0.04em] ring-background" />
      </span>
    </span>
  );
}

/** Soft colour fields and drifting particles in the brand colour. All decorative and behind the content. */
function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="bg-mesh absolute inset-0" />
      <div className="aurora aurora-a top-[-18%] left-[-10%] size-[46rem] bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand-blue)_22%,transparent),transparent)]" />
      <div className="aurora aurora-b top-[-24%] right-[-12%] size-[40rem] bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand-violet)_20%,transparent),transparent)]" />
      <div className="aurora aurora-c top-[30%] left-[30%] size-[36rem] bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand-rose)_14%,transparent),transparent)]" />
      <ParticleField />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background" />
    </div>
  );
}

function FloatingCard({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <div
      aria-hidden
      className={`squircle absolute z-10 hidden items-center gap-3 rounded-2xl border bg-card/90 px-3.5 py-2.5 text-sm shadow-[0_16px_40px_-20px_rgb(0_0_0/0.35)] backdrop-blur lg:flex ${className}`}
    >
      {children}
    </div>
  );
}

export function Hero({ signedIn }: { signedIn: boolean }) {
  return (
    <section aria-labelledby="hero-title" className="hero relative isolate">
      <Backdrop />
      <div className="mx-auto w-full max-w-6xl px-5 pt-12 sm:px-8 sm:pt-20 lg:pt-24">
        <a
          href="#pricing"
          className="hero-word inline-flex items-center gap-1.5 rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur transition-colors hover:text-foreground"
        >
          <span className="size-1.5 rounded-full bg-success" />
          Free for small teams
          <ArrowRightIcon className="size-3" />
        </a>
        <h1 id="hero-title" className="mt-6 max-w-4xl text-[2.6rem] leading-[1.04] font-semibold tracking-[-0.035em] min-[400px]:text-5xl sm:text-6xl lg:text-7xl lg:leading-[1.02]">
          <span className="block">
            <Word i={0}>Plan</Word> <Word i={1}>the</Word>{" "}
            <Word i={2} mark="var(--brand)">
              <span className="text-[var(--brand)]">
                <RotatingWord words={WORDS} />
              </span>
            </Word>
            <Word i={3}>.</Word>
          </span>
          <span className="block">
            <Word i={4}>Keep</Word> <Faces i={5} /> <Word i={6} mark="var(--brand)">everyone</Word> <Word i={7}>in</Word>{" "}
            <Word i={8}>step.</Word>
          </span>
        </h1>
        <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <p className="hero-word max-w-lg text-lg text-muted-foreground" style={{ "--i": 9 } as React.CSSProperties}>
            Projects, tasks and due dates, with roles that know who decides and a live view of who&apos;s around.
          </p>
          <div className="hero-word flex flex-col gap-3 min-[400px]:flex-row" style={{ "--i": 10 } as React.CSSProperties}>
            <Button asChild size="lg">
              <Link href={signedIn ? "/dashboard" : "/register"}>
                {signedIn ? "Open dashboard" : "Start free"}
                <ArrowRightIcon />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-background/60 backdrop-blur">
              <a href="#pricing">See pricing</a>
            </Button>
          </div>
        </div>

        {/* The stage: a picture of the dashboard that tilts flat as you scroll. On large screens two
            live notes hang over its top edge, placed over empty space in the picture. */}
        <div className="relative mt-14 pb-12 sm:mt-16 md:pb-20">
          <FloatingCard className="drift -top-7 left-[30%] [--drift:-60px]">
            <span className="relative flex">
              <Face who="mk" size={32} />
              <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full bg-success ring-2 ring-card" />
            </span>
            <span>
              <span className="block font-medium">Maya is editing</span>
              <span className="block text-xs text-muted-foreground">Review pricing page</span>
            </span>
          </FloatingCard>
          <FloatingCard className="drift -top-7 right-[22%] [--drift:-36px]">
            <CalendarClockIcon className="size-4 text-[var(--brand)]" />
            <span>
              <span className="block font-medium">2 tasks due today</span>
              <span className="block text-xs text-muted-foreground">Website relaunch</span>
            </span>
          </FloatingCard>

          <div className="stage-screen squircle overflow-hidden rounded-2xl border bg-card shadow-[0_2px_4px_rgb(0_0_0/0.04),0_40px_80px_-40px_rgb(0_0_0/0.35)] sm:rounded-3xl">
            <Showcase />
          </div>
        </div>
      </div>
    </section>
  );
}
