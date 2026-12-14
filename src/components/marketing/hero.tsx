import { ArrowRightIcon, CalendarClockIcon } from "lucide-react";
import Link from "next/link";
import { PointerLight } from "@/components/marketing/pointer-light";
import { ProductMock } from "@/components/marketing/product-mock";
import { RotatingWord } from "@/components/marketing/rotating-word";
import { Showcase } from "@/components/marketing/showcase";
import { Button } from "@/components/ui/button";

const WORDS = ["launch", "sprint", "rebrand", "move", "release"];
const FACES = [
  { initials: "MK", color: "var(--brand-violet)" },
  { initials: "JS", color: "var(--brand-teal)" },
  { initials: "AR", color: "var(--brand-blue)" },
];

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
      {FACES.map((face, n) => (
        <span
          key={face.initials}
          className="flex size-[0.82em] items-center justify-center rounded-full text-[0.26em] font-semibold text-white ring-[0.05em] ring-background"
          style={{ background: face.color, marginLeft: n ? "-0.22em" : 0 }}
        >
          {face.initials}
        </span>
      ))}
      <span className="absolute -right-[0.04em] bottom-[0.02em] size-[0.2em]">
        <span className="live-ring absolute inset-0 rounded-full bg-success" />
        <span className="absolute inset-0 rounded-full bg-success ring-[0.04em] ring-background" />
      </span>
    </span>
  );
}

/** Day columns, colour fields and a moving "now" line. All decorative and behind the content. */
function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="bg-mesh absolute inset-0" />
      <div className="aurora aurora-a top-[-18%] left-[-10%] size-[46rem] bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand-blue)_22%,transparent),transparent)]" />
      <div className="aurora aurora-b top-[-24%] right-[-12%] size-[40rem] bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand-violet)_20%,transparent),transparent)]" />
      <div className="aurora aurora-c top-[30%] left-[30%] size-[36rem] bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand-teal)_16%,transparent),transparent)]" />
      <div className="hero-grid absolute inset-0" />
      <div className="hero-now absolute top-0 h-[70%] w-px bg-gradient-to-b from-[var(--brand-blue)] to-transparent opacity-50">
        <span className="absolute -top-px -left-[3px] size-[7px] rounded-full bg-[var(--brand-blue)]" />
      </div>
      <PointerLight />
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
            <Word i={2} mark="var(--brand-blue)">
              <RotatingWord words={WORDS} />
            </Word>
            <Word i={3}>.</Word>
          </span>
          <span className="block">
            <Word i={4}>Keep</Word> <Faces i={5} /> <Word i={6} mark="var(--brand-violet)">everyone</Word> <Word i={7}>in</Word>{" "}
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

        {/* The stage: a picture of the dashboard that tilts flat as you scroll, with the working mock over its corner. */}
        <div className="relative mt-14 pb-12 sm:mt-16 md:pb-20">
          <FloatingCard className="drift -top-6 left-[6%] [--drift:-70px]">
            <span className="relative flex size-8 items-center justify-center rounded-full bg-[var(--brand-violet)] text-xs font-semibold text-white">
              MK
              <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full bg-success ring-2 ring-card" />
            </span>
            <span>
              <span className="block font-medium">Maya is editing</span>
              <span className="block text-xs text-muted-foreground">Review pricing page</span>
            </span>
          </FloatingCard>
          <FloatingCard className="drift top-[38%] -left-8 [--drift:-36px]">
            <CalendarClockIcon className="size-4 text-[var(--brand-amber)]" />
            <span>
              <span className="block font-medium">2 tasks due today</span>
              <span className="block text-xs text-muted-foreground">Website relaunch</span>
            </span>
          </FloatingCard>

          <div className="stage-screen squircle hidden overflow-hidden rounded-3xl border bg-card shadow-[0_2px_4px_rgb(0_0_0/0.04),0_40px_80px_-40px_rgb(0_0_0/0.35)] md:block">
            <Showcase />
          </div>
          <div className="drift mx-auto max-w-md [--drift:-56px] md:absolute md:right-4 md:bottom-0 md:w-[360px] lg:-right-6 lg:w-[400px]">
            <ProductMock />
          </div>
        </div>
      </div>
    </section>
  );
}
