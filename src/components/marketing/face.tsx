import Image from "next/image";
import { cn } from "@/lib/utils";

/** The illustrated teammates used across the home page. Fictional people, for the mock-ups. */
export const PEOPLE = {
  ar: "Alex Rivera",
  mk: "Maya Khan",
  js: "Jun Sato",
  dl: "Dana Lee",
  so: "Sam Okafor",
  pn: "Priya Nair",
} as const;
export type PersonKey = keyof typeof PEOPLE;

/** An avatar at any size; next/image serves a 1x and 2x copy of the 256px source. */
export function Face({ who, size, className, decorative = true }: { who: PersonKey; size: number; className?: string; decorative?: boolean }) {
  return (
    <Image
      src={`/marketing/avatars/${who}.png`}
      alt={decorative ? "" : PEOPLE[who]}
      width={size}
      height={size}
      quality={75}
      className={cn("shrink-0 rounded-full", className)}
    />
  );
}
