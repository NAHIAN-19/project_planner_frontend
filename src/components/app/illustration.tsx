"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { DURATION, EASE_OUT } from "./motion";

export type IllustrationKind = "projects" | "tasks" | "inbox" | "search" | "support" | "payments" | "people" | "locked";

/** Each kind's badge glyph, drawn on a 24-unit grid in the badge's corner. */
const GLYPHS: Record<IllustrationKind, React.ReactNode> = {
  projects: (
    <path d="M5 8.5a1.5 1.5 0 0 1 1.5-1.5h3.2l1.6 1.8h6.2a1.5 1.5 0 0 1 1.5 1.5v6.2a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 16.5z" />
  ),
  tasks: <path d="m7.5 12.5 3 3 6-7" />,
  inbox: (
    <>
      <path d="M8 15.5V11a4 4 0 0 1 8 0v4.5l1.2 1.5H6.8z" />
      <path d="M10.6 18.5a1.6 1.6 0 0 0 2.8 0" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="4.5" />
      <path d="m14.5 14.5 3.5 3.5" />
    </>
  ),
  support: <path d="M6 8.5A1.5 1.5 0 0 1 7.5 7h9A1.5 1.5 0 0 1 18 8.5v6a1.5 1.5 0 0 1-1.5 1.5H11l-3.5 2.5V16A1.5 1.5 0 0 1 6 14.5z" />,
  payments: (
    <>
      <rect x="5" y="7.5" width="14" height="9.5" rx="1.8" />
      <path d="M5 10.5h14M8 14h3" />
    </>
  ),
  people: (
    <>
      <circle cx="10" cy="10" r="2.5" />
      <path d="M5.5 17.5a4.5 4.5 0 0 1 9 0M15 8a2.3 2.3 0 0 1 0 4.5M16.5 17.5a3.8 3.8 0 0 0-1.6-3" />
    </>
  ),
  locked: (
    <>
      <rect x="7" y="11" width="10" height="7.5" rx="1.6" />
      <path d="M9 11V9a3 3 0 0 1 6 0v2" />
    </>
  ),
};

/**
 * A small illustration for empty states: two stacked cards on a soft glow, with a badge
 * that says what's missing. Drawn from theme colours, so it follows light and dark.
 */
export function Illustration({ kind, className }: { kind: IllustrationKind; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <motion.svg
      viewBox="0 0 160 112"
      role="presentation"
      aria-hidden
      className={className ?? "h-28 w-40"}
      initial={{ opacity: 0, y: 6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: DURATION.slow, ease: EASE_OUT }}
    >
      <defs>
        <radialGradient id={`glow-${id}`} cx="50%" cy="55%" r="55%">
          <stop offset="0" stopColor="var(--color-info)" stopOpacity="0.16" />
          <stop offset="0.6" stopColor="var(--color-info)" stopOpacity="0.05" />
          <stop offset="1" stopColor="var(--color-info)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="80" cy="60" rx="78" ry="52" fill={`url(#glow-${id})`} />
      {/* back card */}
      <g transform="rotate(-6 64 58)">
        <rect x="30" y="26" width="76" height="56" rx="12" fill="var(--color-muted)" stroke="var(--color-border)" />
        <rect x="42" y="40" width="34" height="5" rx="2.5" fill="var(--color-border)" />
        <rect x="42" y="51" width="48" height="5" rx="2.5" fill="var(--color-border)" />
      </g>
      {/* front card */}
      <rect x="48" y="32" width="80" height="58" rx="12" fill="var(--color-card)" stroke="var(--color-border)" />
      <rect x="60" y="46" width="30" height="5" rx="2.5" fill="var(--color-muted-foreground)" opacity="0.35" />
      <rect x="60" y="57" width="52" height="5" rx="2.5" fill="var(--color-border)" />
      <rect x="60" y="68" width="40" height="5" rx="2.5" fill="var(--color-border)" />
      {/* badge */}
      <g transform="translate(108 14)">
        <circle cx="16" cy="16" r="16" fill="var(--color-primary)" />
        <g
          transform="translate(4 4)"
          fill="none"
          stroke="var(--color-primary-foreground)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {GLYPHS[kind]}
        </g>
      </g>
    </motion.svg>
  );
}
