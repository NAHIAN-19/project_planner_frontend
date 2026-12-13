"use client";

import { useEffect } from "react";
import { toast } from "sonner";

/**
 * Registers /sw.js in production builds. When a new version takes over, offers
 * a reload instead of swapping the page under the user.
 */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const hadController = !!navigator.serviceWorker.controller;
    const onControllerChange = () => {
      if (!hadController) return;
      toast("A new version is ready", {
        action: { label: "Reload", onClick: () => window.location.reload() },
        duration: Infinity,
      });
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    const register = () => navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
    return () => navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
  }, []);
  return null;
}
