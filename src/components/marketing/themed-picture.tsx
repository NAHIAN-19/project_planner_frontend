import { getImageProps } from "next/image";

interface Props {
  /** File name under /marketing without the theme suffix, e.g. "tour-board" for tour-board-light.png. */
  name: string;
  ext?: "png" | "webp";
  alt: string;
  width: number;
  height: number;
  sizes: string;
  /** A tighter crop for narrow screens: [width, height, media query]. File: {name}-{theme}-phone.{ext}. */
  phone?: [number, number, string];
  eager?: boolean;
  className?: string;
}

function Picture({ theme, name, ext = "png", alt, width, height, sizes, phone, eager, className }: Props & { theme: "light" | "dark" }) {
  const common = { alt, sizes, quality: 80, loading: eager ? ("eager" as const) : ("lazy" as const), decoding: "async" as const };
  const { props: wide } = getImageProps({ ...common, src: `/marketing/${name}-${theme}.${ext}`, width, height });
  const narrow = phone && getImageProps({ ...common, src: `/marketing/${name}-${theme}-phone.${ext}`, width: phone[0], height: phone[1] }).props;
  return (
    <picture className={theme === "light" ? "block dark:hidden" : "hidden dark:block"}>
      {phone && narrow && <source media={phone[2]} srcSet={narrow.srcSet} sizes={sizes} width={phone[0]} height={phone[1]} />}
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
      <img {...wide} className={className ?? "block h-auto w-full"} />
    </picture>
  );
}

/**
 * One picture in the visitor's theme. The other theme's copy is display:none and lazy, so the
 * browser never downloads it. next/image serves AVIF or WebP at the width each screen needs.
 */
export function ThemedPicture(props: Props) {
  return (
    <>
      <Picture theme="light" {...props} />
      <Picture theme="dark" {...props} />
    </>
  );
}
