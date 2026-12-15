"use client";

import { useEffect, useRef } from "react";
import { brandHue } from "@/components/marketing/brand-cycle";

type Tier = "off" | "lite" | "full";
interface Dot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
}

const LINK = 120; // px between two dots before a line joins them (full tier only)
const tierOf = (): Tier => (document.documentElement.dataset.fx as Tier) || "lite";

/**
 * Drifting dots behind the hero, joined by faint lines when close, in the brand colour.
 * How much it does depends on the device:
 *  - full: up to ~110 dots by screen area, lines, and dots that ease away from the pointer;
 *  - lite (phones, touch, weak or slow devices): about a third as many, slower, no lines;
 *  - off (reduced motion): one still frame.
 * It also halves itself if frames start taking longer than ~24 ms, and stops drawing while
 * off screen or in a background tab.
 */
export function ParticleField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const hero = canvas?.closest<HTMLElement>(".hero");
    if (!canvas || !ctx || !hero) return;

    let tier = tierOf();
    let dots: Dot[] = [];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let frame = 0;
    let visible = true;
    let last = 0;
    let slow = 0;
    let budget = 1; // drops to 0.5 if the device can't keep up
    const pointer = { x: -1e4, y: -1e4 };
    const dark = () => document.documentElement.classList.contains("dark");

    const seed = () => {
      const base = tier === "full" ? (w * h) / 13000 : (w * h) / 36000;
      const count = Math.round(Math.min(tier === "full" ? 110 : 40, Math.max(14, base)) * budget);
      const speed = tier === "full" ? 0.22 : 0.12;
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
        r: Math.random() * 1.4 + 0.8,
        a: Math.random() * 0.5 + 0.35,
      }));
    };

    const size = () => {
      const box = canvas.getBoundingClientRect();
      w = box.width;
      h = box.height;
      dpr = Math.min(window.devicePixelRatio || 1, tier === "full" ? 1.5 : 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const draw = () => {
      const hue = brandHue.value;
      const light = dark() ? 0.8 : 0.55;
      ctx.clearRect(0, 0, w, h);
      // Fade the dots out towards the bottom, where the content sits.
      for (const d of dots) {
        const fade = Math.max(0, 1 - d.y / (h * 0.95));
        ctx.fillStyle = `oklch(${light} 0.14 ${hue} / ${d.a * fade})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (tier !== "full" || budget < 1) return;
      ctx.lineWidth = 1;
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 > LINK * LINK) continue;
          const fade = Math.max(0, 1 - Math.max(a.y, b.y) / (h * 0.95));
          ctx.strokeStyle = `oklch(${light} 0.12 ${hue} / ${(1 - Math.sqrt(dist2) / LINK) * 0.22 * fade})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    };

    const step = (now: number) => {
      frame = 0;
      if (!visible || document.hidden || tier === "off") return;
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;
      // If frames keep running long, halve the work once.
      if (budget === 1) {
        slow = dt > 24 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 90) {
          budget = 0.5;
          seed();
        }
      }
      const k = dt / 16;
      for (const d of dots) {
        if (tier === "full") {
          const dx = d.x - pointer.x;
          const dy = d.y - pointer.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < 140 * 140 && dist2 > 1) {
            const push = (1 - Math.sqrt(dist2) / 140) * 0.6;
            d.x += (dx / Math.sqrt(dist2)) * push * k;
            d.y += (dy / Math.sqrt(dist2)) * push * k;
          }
        }
        d.x += d.vx * k;
        d.y += d.vy * k;
        if (d.x < -10) d.x = w + 10;
        else if (d.x > w + 10) d.x = -10;
        if (d.y < -10) d.y = h + 10;
        else if (d.y > h + 10) d.y = -10;
      }
      draw();
      frame = requestAnimationFrame(step);
    };

    const start = () => {
      if (!frame && visible && !document.hidden && tier !== "off") {
        last = 0;
        frame = requestAnimationFrame(step);
      }
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    size();
    draw();
    start();

    const resize = new ResizeObserver(() => {
      size();
      draw();
    });
    resize.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    seen.observe(canvas);
    // The tier and theme can change after mount (the FPS sample, a settings change, the toggle).
    const watch = new MutationObserver(() => {
      const next = tierOf();
      if (next !== tier) {
        tier = next;
        size();
        stop();
      }
      draw();
      start();
    });
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-fx", "class"] });
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    const fine = window.matchMedia("(pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -1e4;
    };
    if (fine) {
      hero.addEventListener("pointermove", onMove, { passive: true });
      hero.addEventListener("pointerleave", onLeave);
    }
    // In the still (off) tier the colour can still change with the theme, so redraw slowly.
    const idle = window.setInterval(() => tier === "off" && draw(), 2000);

    return () => {
      stop();
      resize.disconnect();
      seen.disconnect();
      watch.disconnect();
      window.clearInterval(idle);
      document.removeEventListener("visibilitychange", onVisibility);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="particles absolute inset-0 size-full" />;
}
