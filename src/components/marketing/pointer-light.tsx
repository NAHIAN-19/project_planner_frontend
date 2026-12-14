"use client";

import { useEffect, useRef } from "react";

/**
 * Lights the hero's day grid around the pointer. Listens on the hero only with a mouse or pen
 * and full effects, and writes at most one position per frame.
 */
export function PointerLight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const light = ref.current;
    const hero = light?.closest<HTMLElement>(".hero");
    if (!light || !hero || !window.matchMedia("(pointer: fine)").matches) return;

    let frame = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      frame = 0;
      light.style.setProperty("--mx", `${x}px`);
      light.style.setProperty("--my", `${y}px`);
    };
    const onMove = (event: PointerEvent) => {
      if (document.documentElement.dataset.fx !== "full") return;
      const rect = hero.getBoundingClientRect();
      x = event.clientX - rect.left;
      y = event.clientY - rect.top;
      hero.dataset.pointer = "on";
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      hero.dataset.pointer = "off";
    };
    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <div ref={ref} aria-hidden className="hero-light pointer-events-none absolute inset-0" />;
}
