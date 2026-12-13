"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { MOTION_STORAGE_KEY as STORAGE_KEY } from "@/lib/motion-boot";

export type MotionChoice = "system" | "full" | "reduced";
export type MotionReason = "choice" | "os" | "device" | "data-saver" | "frame-rate" | null;

const loadMotionFeatures = () => import("@/lib/motion-features").then((mod) => mod.default);

const FPS_KEY = "pp-motion-fps";
/** Below this many frames a second, animations make the app feel slower, not smoother. */
const MIN_FPS = 45;
const SAMPLE_MS = 1000;

interface MotionState {
  choice: MotionChoice;
  setChoice: (choice: MotionChoice) => void;
  reduced: boolean;
  reason: MotionReason;
  fps: number | null;
}

const MotionContext = createContext<MotionState | null>(null);

interface NavigatorHints {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

/** Cheap hints that the device is low end or the user wants less. No measuring needed. */
function staticReason(): MotionReason {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "os";
  const nav = navigator as Navigator & NavigatorHints;
  if (nav.connection?.saveData) return "data-saver";
  if ((nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) || (nav.deviceMemory && nav.deviceMemory <= 2)) {
    return "device";
  }
  return null;
}

/** Frames a second over about one second, measured once per tab and kept in sessionStorage. */
function sampleFps(): Promise<number | null> {
  const cached = sessionStorage.getItem(FPS_KEY);
  if (cached) return Promise.resolve(Number(cached));
  // Background tabs throttle requestAnimationFrame, so a hidden tab can't be measured.
  if (document.visibilityState !== "visible") return Promise.resolve(null);
  return new Promise((resolve) => {
    let frames = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      frames += 1;
      if (now - start < SAMPLE_MS) {
        requestAnimationFrame(tick);
        return;
      }
      if (document.visibilityState !== "visible") return resolve(null);
      const fps = Math.round((frames * 1000) / (now - start));
      sessionStorage.setItem(FPS_KEY, String(fps));
      resolve(fps);
    };
    requestAnimationFrame(tick);
  });
}

const CHANGE_EVENT = "pp-motion-change";

function readChoice(): MotionChoice {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "full" || saved === "reduced" ? saved : "system";
}

/** Follows the saved choice, including changes made in another tab. */
function subscribeChoice(onChange: () => void) {
  const onStorage = (event: StorageEvent) => event.key === STORAGE_KEY && onChange();
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/**
 * Decides whether to animate: the user's own choice first, then the OS setting,
 * data saver, a low-end device, and last a measured frame rate. Sets
 * data-motion on <html> so CSS animations follow too, and MotionConfig so
 * motion/react components do.
 */
export function MotionPreferenceProvider({ children }: { children: React.ReactNode }) {
  // The server renders "system"; the saved choice is read once hydrated.
  const choice = useSyncExternalStore<MotionChoice>(subscribeChoice, readChoice, () => "system");
  const [autoReason, setAutoReason] = useState<MotionReason>(null);
  const [fps, setFps] = useState<number | null>(null);

  useEffect(() => {
    if (choice !== "system") return;
    let cancelled = false;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const evaluate = () => {
      const reason = staticReason();
      setAutoReason(reason);
      if (reason) return;
      // Measure after the first paint settles so hydration doesn't skew it.
      const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
      idle(() => {
        sampleFps().then((value) => {
          if (cancelled) return;
          setFps(value);
          if (value !== null && value < MIN_FPS) setAutoReason("frame-rate");
        });
      });
    };
    evaluate();
    media.addEventListener("change", evaluate);
    return () => {
      cancelled = true;
      media.removeEventListener("change", evaluate);
    };
  }, [choice]);

  const reason: MotionReason = choice === "reduced" ? "choice" : choice === "full" ? null : autoReason;
  const reduced = reason !== null;

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? "reduced" : "full";
  }, [reduced]);

  const setChoice = useCallback((next: MotionChoice) => {
    if (next === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, next);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const value = useMemo(() => ({ choice, setChoice, reduced, reason, fps }), [choice, setChoice, reduced, reason, fps]);

  return (
    <MotionContext.Provider value={value}>
      <LazyMotion features={loadMotionFeatures}>
        <MotionConfig reducedMotion={reduced ? "always" : "never"}>{children}</MotionConfig>
      </LazyMotion>
    </MotionContext.Provider>
  );
}

export function useMotionPreference() {
  const context = useContext(MotionContext);
  if (!context) throw new Error("useMotionPreference must be used inside MotionPreferenceProvider");
  return context;
}
