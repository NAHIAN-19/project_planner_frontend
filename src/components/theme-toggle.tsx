"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ViewTransitionDocument {
  startViewTransition?: (update: () => void) => { ready: Promise<void> };
}

/**
 * Switches between light and dark. Where the browser supports view transitions and the device
 * gets full effects, the new theme spreads out in a circle from the button.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    const apply = () => {
      // next-themes updates the class in an effect; set it now so the transition captures it.
      root.classList.toggle("dark", next === "dark");
      root.style.colorScheme = next;
      setTheme(next);
    };
    const doc = document as Document & ViewTransitionDocument;
    if (!doc.startViewTransition || root.dataset.fx === "off" || root.dataset.motion === "reduced") return apply();

    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    root.style.setProperty("--vt-x", `${left + width / 2}px`);
    root.style.setProperty("--vt-y", `${top + height / 2}px`);
    root.dataset.themeSwitch = "";
    const transition = doc.startViewTransition(apply);
    transition.ready.finally(() => window.setTimeout(() => delete root.dataset.themeSwitch, 600));
  };

  return (
    <Button type="button" variant="ghost" size="icon" onClick={toggle} aria-label="Switch between light and dark" className={cn("relative", className)}>
      <SunIcon className="theme-toggle-sun transition-[transform,opacity] duration-300 ease-out-quint dark:scale-50 dark:-rotate-90 dark:opacity-0" />
      <MoonIcon className="theme-toggle-moon absolute scale-50 rotate-90 opacity-0 transition-[transform,opacity] duration-300 ease-out-quint dark:scale-100 dark:rotate-0 dark:opacity-100" />
    </Button>
  );
}
