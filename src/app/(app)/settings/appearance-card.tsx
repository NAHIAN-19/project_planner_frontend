"use client";

import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { SectionCard } from "@/components/app/section-card";
import { type MotionChoice, type MotionReason, useMotionPreference } from "@/components/motion-preference";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const THEMES = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: MonitorIcon },
] as const;

const MOTION: { value: MotionChoice; label: string }[] = [
  { value: "system", label: "Automatic" },
  { value: "full", label: "Full" },
  { value: "reduced", label: "Reduced" },
];

function motionSummary(reduced: boolean, reason: MotionReason, fps: number | null, choice: MotionChoice) {
  if (choice === "full") return "Animations stay on, even if your system asks for less motion.";
  if (choice === "reduced") return "Animations are off. Things still change, just without movement.";
  switch (reason) {
    case "os":
      return "Reduced, because your system asks for less motion.";
    case "data-saver":
      return "Reduced, because data saver is on.";
    case "device":
      return "Reduced, because this device has few processor cores or little memory.";
    case "frame-rate":
      return `Reduced, because this screen drew about ${fps} frames a second, which makes animations stutter.`;
    default:
      return reduced
        ? "Reduced."
        : fps
          ? `Full. This screen draws about ${fps} frames a second, so animations run smoothly.`
          : "Full. Animations turn off by themselves on slow devices or when your system asks for less motion.";
  }
}

const subscribeNothing = () => () => {};

export function AppearanceCard() {
  const { theme, setTheme } = useTheme();
  const { choice, setChoice, reduced, reason, fps } = useMotionPreference();
  // next-themes only knows the theme after mount.
  const mounted = useSyncExternalStore(subscribeNothing, () => true, () => false);

  return (
    <SectionCard title="Appearance">
      <div className="grid gap-6">
        <div className="grid gap-2">
          <span className="text-sm font-medium">Theme</span>
          <ToggleGroup
            type="single"
            variant="outline"
            value={mounted ? theme : undefined}
            onValueChange={(value) => value && setTheme(value)}
            className="w-full sm:w-fit"
            aria-label="Theme"
          >
            {THEMES.map(({ value, label, icon: Icon }) => (
              <ToggleGroupItem key={value} value={value} className="flex-1 gap-1.5 px-3 sm:flex-none">
                <Icon className="size-4" />
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <div className="grid gap-2">
          <span className="text-sm font-medium">Motion</span>
          <ToggleGroup
            type="single"
            variant="outline"
            value={choice}
            onValueChange={(value) => value && setChoice(value as MotionChoice)}
            className="w-full sm:w-fit"
            aria-label="Motion"
          >
            {MOTION.map(({ value, label }) => (
              <ToggleGroupItem key={value} value={value} className="flex-1 px-3 sm:flex-none">
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {motionSummary(reduced, reason, fps, choice)}
          </p>
        </div>
      </div>
    </SectionCard>
  );
}
