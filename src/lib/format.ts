import { format, formatDistanceToNowStrict, isPast, isToday, isTomorrow } from "date-fns";

const parse = (value: string | null | undefined) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export function formatDate(value: string | null | undefined, fallback = "No date") {
  const date = parse(value);
  return date ? format(date, "d MMM yyyy") : fallback;
}

export function formatDateTime(value: string | null | undefined) {
  const date = parse(value);
  return date ? format(date, "d MMM yyyy, HH:mm") : "";
}

export function timeAgo(value: string | null | undefined) {
  const date = parse(value);
  return date ? `${formatDistanceToNowStrict(date)} ago` : "";
}

/** "Today", "Tomorrow", "in 3 days", "2 days late" — for due dates in lists. */
export function dueLabel(value: string | null | undefined, done = false) {
  const date = parse(value);
  if (!date) return "No due date";
  if (isToday(date)) return "Due today";
  if (isTomorrow(date)) return "Due tomorrow";
  if (isPast(date)) return done ? format(date, "d MMM") : `${formatDistanceToNowStrict(date)} late`;
  return `Due in ${formatDistanceToNowStrict(date)}`;
}

export function isLate(value: string | null | undefined, done = false) {
  const date = parse(value);
  return !!date && !done && isPast(date) && !isToday(date);
}

export function humanize(value: string) {
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function initials(name: string | null | undefined) {
  if (!name) return "?";
  return name
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

export function formatMoney(value: string | number | null | undefined, currency = "usd") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(Number(value ?? 0));
}
