"use client";

import { motion, type HTMLMotionProps, type Transition } from "motion/react";

/** One easing and a short set of durations keep every animation in step. */
export const EASE_OUT: Transition["ease"] = [0.22, 1, 0.36, 1];
export const DURATION = { fast: 0.15, base: 0.22, slow: 0.32 } as const;

/** Fades a page or section in with a small upward drift. */
export function FadeIn({ delay = 0, ...props }: HTMLMotionProps<"div"> & { delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.base, ease: EASE_OUT, delay }}
      {...props}
    />
  );
}

const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.035, delayChildren: 0.02 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 4 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE_OUT } },
};

/** Staggers its StaggerItem children in on mount. */
export function StaggerList({ as = "ul", ...props }: HTMLMotionProps<"div"> & { as?: "ul" | "div" }) {
  // Same props either way; the cast only picks the rendered tag.
  const Component = (as === "ul" ? motion.ul : motion.div) as typeof motion.div;
  return <Component variants={listVariants} initial="hidden" animate="show" {...props} />;
}

export function StaggerItem({ as = "li", ...props }: HTMLMotionProps<"div"> & { as?: "li" | "div" }) {
  const Component = (as === "li" ? motion.li : motion.div) as typeof motion.div;
  return <Component variants={itemVariants} {...props} />;
}
