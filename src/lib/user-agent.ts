/** A readable device name from a user agent, e.g. "Chrome on macOS". Small on purpose: no library. */
export type DeviceKind = "desktop" | "mobile" | "tablet" | "unknown";

const BROWSERS: Array<[RegExp, string]> = [
  [/Edg(e|A|iOS)?\//, "Edge"],
  [/OPR\/|Opera/, "Opera"],
  [/SamsungBrowser\//, "Samsung Internet"],
  [/Firefox\/|FxiOS\//, "Firefox"],
  [/Chrome\/|CriOS\//, "Chrome"],
  [/Safari\//, "Safari"],
];

const SYSTEMS: Array<[RegExp, string]> = [
  [/iPad/, "iPadOS"],
  [/iPhone|iPod/, "iOS"],
  [/Android/, "Android"],
  [/CrOS/, "ChromeOS"],
  [/Mac OS X|Macintosh/, "macOS"],
  [/Windows/, "Windows"],
  [/Linux/, "Linux"],
];

export function describeDevice(agent: string | null | undefined): { label: string; kind: DeviceKind } {
  if (!agent) return { label: "Unknown device", kind: "unknown" };
  const browser = BROWSERS.find(([pattern]) => pattern.test(agent))?.[1];
  const system = SYSTEMS.find(([pattern]) => pattern.test(agent))?.[1];
  const kind: DeviceKind = /iPad|Tablet/.test(agent)
    ? "tablet"
    : /Mobi|iPhone|Android/.test(agent)
      ? "mobile"
      : browser || system
        ? "desktop"
        : "unknown";
  if (browser && system) return { label: `${browser} on ${system}`, kind };
  return { label: browser ?? system ?? agent.split(/[ /]/)[0] ?? "Unknown device", kind };
}
