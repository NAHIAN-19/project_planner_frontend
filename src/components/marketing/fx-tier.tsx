"use client";

import { useEffect } from "react";
import { useMotionPreference } from "@/components/motion-preference";

export type FxTier = "off" | "lite" | "full";

interface NavigatorHints {
  deviceMemory?: number;
}

/** Below this the background loops are dropped; text and scroll effects still run. */
const FULL_FPS = 55;

/**
 * How much decoration this device gets on the home page:
 * - off: the user, the OS or a slow device asked for less motion (from MotionPreferenceProvider).
 * - lite: small screens, touch screens, few cores, little memory or a frame rate under 55.
 *   Text and scroll effects run; looping background animation and the pointer light don't.
 * - full: everything.
 */
export function pickTier(reduced: boolean, fps: number | null): FxTier {
  if (reduced) return "off";
  const nav = navigator as Navigator & NavigatorHints;
  const small = window.matchMedia("(max-width: 767px)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
  const slow = fps !== null && fps < FULL_FPS;
  return small || coarse || weak || slow ? "lite" : "full";
}

/** Writes the tier to <html data-fx> so CSS can gate each effect. Renders nothing. */
export function FxTierSetter() {
  const { reduced, fps } = useMotionPreference();

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      root.dataset.fx = pickTier(reduced, fps);
    };
    apply();
    const media = window.matchMedia("(max-width: 767px)");
    media.addEventListener("change", apply);
    return () => {
      media.removeEventListener("change", apply);
      delete root.dataset.fx;
    };
  }, [reduced, fps]);

  return null;
}
