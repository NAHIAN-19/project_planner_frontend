"use client";

import { CalendarDaysIcon, KanbanSquareIcon, ShieldCheckIcon, UsersIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ThemedPicture } from "@/components/marketing/themed-picture";
import { Carousel, type CarouselApi, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

const SLIDES = [
  { key: "board", icon: KanbanSquareIcon, title: "Board", body: "Move work from To do to Done. Priorities and due dates stay on every card.", alt: "Board view with To do, In progress and Done columns of task cards" },
  { key: "calendar", icon: CalendarDaysIcon, title: "Calendar", body: "Every due date across your projects, a month at a time.", alt: "Calendar view of December with tasks on their due dates" },
  { key: "roles", icon: ShieldCheckIcon, title: "Roles", body: "Rank your roles and switch each permission on or off.", alt: "Roles ranked from Owner to Viewer, with a permission switch for each role" },
  { key: "team", icon: UsersIcon, title: "Team", body: "See who's around right now and what changed while you were away.", alt: "Team list with who is active now, and a feed of recent activity" },
] as const;
const INTERVAL = 6000;

/**
 * A carousel of the app's four main views. It moves on by itself every six seconds, except
 * with motion off, while the pointer or keyboard focus is on it, or while it's off screen.
 */
export function Tour() {
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const onSelect = useCallback((a: NonNullable<CarouselApi>) => setIndex(a.selectedScrollSnap()), []);
  useEffect(() => {
    if (!api) return;
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api, onSelect]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!api || paused || !onScreen) return;
    const id = window.setInterval(() => {
      if (document.hidden || document.documentElement.dataset.fx === "off") return;
      if (api.canScrollNext()) api.scrollNext();
      else api.scrollTo(0);
    }, INTERVAL);
    return () => window.clearInterval(id);
  }, [api, paused, onScreen]);

  return (
    <div
      ref={box}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="min-w-0"
    >
      <Carousel setApi={setApi} opts={{ loop: true, duration: 28 }} aria-label="Product tour">
        <CarouselContent>
          {SLIDES.map((slide, i) => (
            <CarouselItem key={slide.key} aria-label={`${i + 1} of ${SLIDES.length}: ${slide.title}`}>
              <div className="squircle overflow-hidden rounded-3xl border bg-card shadow-[0_2px_4px_rgb(0_0_0/0.03),0_24px_48px_-28px_rgb(0_0_0/0.3)]">
                <ThemedPicture
                  name={`tour-${slide.key}`}
                  alt={slide.alt}
                  width={3200}
                  height={2000}
                  sizes="(min-width: 1280px) 680px, (min-width: 1024px) 58vw, 100vw"
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="top-auto -bottom-14 left-auto right-12 translate-y-0 bg-background" />
        <CarouselNext className="top-auto -bottom-14 right-0 translate-y-0 bg-background" />
      </Carousel>

      {/* Tabs double as captions and dots: the active one shows its line and a fill that runs while it waits. */}
      <div role="tablist" aria-label="Views" className="mt-4 grid grid-cols-4 gap-1.5 pr-24 sm:gap-2">
        {SLIDES.map((slide, i) => {
          const Icon = slide.icon;
          const active = i === index;
          return (
            <button
              key={slide.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => api?.scrollTo(i)}
              className={cn(
                "group relative flex min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-xl px-2 py-2 text-xs font-medium transition-colors duration-200 sm:justify-start sm:text-sm",
                active ? "bg-[var(--brand-soft)] text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className={cn("size-4 shrink-0 transition-colors", active && "text-[var(--brand)]")} />
              <span className="hidden truncate min-[400px]:inline">{slide.title}</span>
              {active && !paused && onScreen && (
                <span aria-hidden key={index} className="tour-fill absolute inset-x-2 bottom-1 h-0.5 origin-left rounded-full bg-[var(--brand)]" style={{ animationDuration: `${INTERVAL}ms` }} />
              )}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-3 min-h-10 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{SLIDES[index].title}.</span> {SLIDES[index].body}
      </p>
    </div>
  );
}
