import { CheckIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Plan } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Words for each plan the API sends, by plan name. A plan the page doesn't know gets none. */
const COPY: Record<string, { tagline: string; perks: string[] }> = {
  basic: { tagline: "Free, no card needed", perks: ["Every view and feature", "Upgrade whenever you're ready"] },
  pro: { tagline: "For growing teams", perks: ["Everything in Basic", "Pay by card, bank transfer or mobile money", "Change plan or cancel from Billing"] },
  enterprise: { tagline: "For whole organisations", perks: ["Everything in Pro", "Room for every team in the company", "Pay by bank transfer if cards don't suit"] },
};

const EVERY_PLAN = ["Board, list and calendar views", "Roles with ranks and permissions", "Live notifications and presence", "Card, bank or mobile money billing"];

const limit = (value: number, one: string, many: string) =>
  value < 0 ? `Unlimited ${many}` : `${value} ${value === 1 ? one : many}`;

function price(value: string) {
  const amount = Number(value);
  if (!amount) return "Free";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: amount % 1 ? 2 : 0 }).format(amount);
}

/** The plans from the API, cheapest first, with the middle one marked as the usual pick. */
export function Pricing({ plans, signedIn }: { plans: Plan[] | null; signedIn: boolean }) {
  if (!plans?.length) {
    return (
      <div className="squircle rounded-3xl border bg-card p-8 text-center">
        <p className="font-medium">Prices couldn&apos;t load just now.</p>
        <p className="mt-1 text-sm text-muted-foreground">Every account starts on the free plan, and you can see the others in Billing.</p>
        <Button asChild className="mt-5">
          <Link href={signedIn ? "/billing" : "/register"}>{signedIn ? "Open billing" : "Start free"}</Link>
        </Button>
      </div>
    );
  }

  const featured = plans.length >= 3 ? plans[1].id : null;

  return (
    <div className="space-y-6">
      <ul className="reveal-children grid gap-4 md:grid-cols-3">
        {plans.map((plan) => {
          const isFeatured = plan.id === featured;
          const free = !Number(plan.price);
          const copy = COPY[plan.name];
          return (
            <li
              key={plan.id}
              className={cn(
                "squircle relative flex flex-col rounded-3xl border bg-card p-6 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-md",
                isFeatured && "border-[var(--brand)] shadow-[0_20px_40px_-24px_rgb(0_0_0/0.35)] md:-my-2 md:py-8",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold">{plan.label}</h3>
                  {copy && <p className="mt-0.5 text-sm text-muted-foreground">{copy.tagline}</p>}
                </div>
                {isFeatured && (
                  <span className="shrink-0 rounded-full bg-[var(--brand)] px-2.5 py-0.5 text-xs font-medium text-[var(--brand-fg)] transition-colors">Most picked</span>
                )}
              </div>
              <p className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-semibold tabular-nums">{price(plan.price)}</span>
                {!free && <span className="text-sm text-muted-foreground">/ {plan.duration_days === 30 ? "month" : `${plan.duration_days} days`}</span>}
              </p>
              {plan.description && <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>}
              <ul className="mt-6 flex-1 space-y-2.5 border-t pt-6 text-sm">
                {[
                  limit(plan.max_projects, "project", "projects"),
                  `${limit(plan.max_members_per_project, "member", "members")} per project`,
                  ...(copy?.perks ?? []),
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <CheckIcon className="mt-0.5 size-4 shrink-0 text-[var(--brand)]" />
                    {line}
                  </li>
                ))}
              </ul>
              <Button asChild size="lg" variant={isFeatured ? "default" : "outline"} className="mt-6 w-full">
                <Link href={signedIn ? "/billing" : "/register"}>
                  {signedIn ? (free ? "Your starting plan" : `Switch to ${plan.label}`) : free ? "Start free" : `Start with ${plan.label}`}
                </Link>
              </Button>
            </li>
          );
        })}
      </ul>
      <p className="text-center text-xs text-muted-foreground">Prices in US dollars, billed monthly. Cancel from Billing and your plan stays until the period ends, then moves to Basic.</p>
      <p className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">Every plan includes</span>
        {EVERY_PLAN.map((item) => (
          <span key={item} className="flex items-center gap-1.5">
            <CheckIcon className="size-3.5" />
            {item}
          </span>
        ))}
      </p>
    </div>
  );
}
