import { getImageProps } from "next/image";

const ALT = "Project Planner dashboard: open tasks, a task list with due dates, project progress and who's around now";
const SIZES = "(min-width: 1280px) 1104px, (min-width: 768px) 92vw, 100vw";

function Picture({ theme, className }: { theme: "light" | "dark"; className: string }) {
  const common = { alt: ALT, sizes: SIZES, quality: 80, loading: "lazy" as const, decoding: "async" as const };
  const { props: wide } = getImageProps({ ...common, src: `/marketing/dashboard-${theme}.png`, width: 3200, height: 2000 });
  const { props: narrow } = getImageProps({ ...common, src: `/marketing/dashboard-${theme}-phone.png`, width: 1700, height: 1680 });
  return (
    <picture className={className}>
      {/* Tablets get a tighter crop so the text stays readable; next/image serves AVIF or WebP at the width each screen needs. */}
      <source media="(max-width: 1023px)" srcSet={narrow.srcSet} sizes={SIZES} width={1700} height={1680} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
      <img {...wide} className="block h-auto w-full" />
    </picture>
  );
}

/**
 * A picture of the dashboard, in the theme the visitor is using. The other theme's picture is
 * display:none and lazy, so the browser never downloads it.
 */
export function Showcase() {
  return (
    <>
      <Picture theme="light" className="block dark:hidden" />
      <Picture theme="dark" className="hidden dark:block" />
    </>
  );
}
