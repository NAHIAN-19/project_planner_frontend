"use client";

import { useEffect } from "react";

/**
 * The home page's brand colour moves slowly between three hues: blue, violet and rose. Each
 * holds for a while, then eases into the next. Every hue keeps white text on the light brand
 * colour, and dark text on the dark one, above 5:1.
 *
 * Writing --hue from here at about 20 frames a second, and only while a change is under way,
 * costs far less than a CSS animation on an inherited custom property, which would restyle
 * the whole page every frame. Without JavaScript, or with motion off, the page stays blue.
 */
export const HUES = [262, 295, 330] as const;
const HOLD = 7000;
const MOVE = 4500;
const STEP = HOLD + MOVE;
const CYCLE = STEP * HUES.length;

/** Shared with the particle field so the dots follow the same colour. */
export const brandHue = { value: HUES[0] as number };

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

export function hueAt(ms: number) {
  const t = ms % CYCLE;
  const i = Math.floor(t / STEP);
  const inStep = t - i * STEP;
  const from = HUES[i];
  const to = HUES[(i + 1) % HUES.length];
  if (inStep < HOLD) return { hue: from, moving: false };
  return { hue: from + (to - from) * ease((inStep - HOLD) / MOVE), moving: true };
}

export function BrandCycle({ targetId }: { targetId: string }) {
  useEffect(() => {
    const root = document.documentElement;
    const target = document.getElementById(targetId);
    if (!target) return;
    let timer = 0;
    let start = performance.now();
    let pausedAt = 0;

    const write = (hue: number) => {
      brandHue.value = hue;
      target.style.setProperty("--hue", hue.toFixed(1));
    };
    const tick = () => {
      if (root.dataset.fx === "off") {
        write(HUES[0]);
        timer = window.setTimeout(tick, 1000);
        return;
      }
      const { hue, moving } = hueAt(performance.now() - start);
      write(hue);
      // 50 ms steps while moving; while holding, sleep until the next move starts.
      const t = (performance.now() - start) % STEP;
      timer = window.setTimeout(tick, moving ? 50 : Math.max(50, HOLD - t));
    };
    const onVisibility = () => {
      if (document.hidden) {
        window.clearTimeout(timer);
        pausedAt = performance.now();
      } else {
        start += performance.now() - pausedAt;
        tick();
      }
    };
    tick();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      target.style.removeProperty("--hue");
    };
  }, [targetId]);
  return null;
}
