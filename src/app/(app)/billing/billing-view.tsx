"use client";

import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2Icon, CheckIcon, ClockIcon, InfoIcon, ReceiptIcon } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { DataPagination } from "@/components/app/data-pagination";
import { StaggerItem, StaggerList } from "@/components/app/motion";
import { PageHeader } from "@/components/app/page-header";
import { SectionCard } from "@/components/app/section-card";
import { DetailSkeleton, ErrorState } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAction } from "@/hooks/use-action";
import { formatDate, formatMoney, humanize } from "@/lib/format";
import type { BillingConfig, Payment, Plan, Subscription } from "@/lib/types";
import { cn } from "@/lib/utils";
import { billingService } from "@/services/account";
import { PayDialog } from "./pay-dialog";

const paymentsKey = (page: number) => ["billing", "payments", page] as const;

function statusLine(sub: Subscription | undefined) {
  if (!sub || sub.billing === "free") return "You're on Basic. Your plan sets how many projects and members you can have.";
  const until = formatDate(sub.end_date);
  if (sub.cancel_at_period_end) return `${sub.plan.label} ends on ${until}, then you're back on Basic.`;
  if (sub.billing === "card") return `${sub.plan.label} renews on ${until} with your card.`;
  return `${sub.plan.label} is paid until ${until}. Pay again before then to keep it.`;
}

function methodLabel(payment: Payment, config: BillingConfig | undefined) {
  if (payment.payment_method === "card") return "Card";
  return config?.manual_methods.find((m) => m.value === payment.payment_method)?.label ?? humanize(payment.payment_method);
}

export function BillingView({ checkout }: { checkout: "success" | "cancelled" | null }) {
  const queryClient = useQueryClient();
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState<Plan | null>(null);
  const [page, setPage] = useState(1);

  // Plans and payment options change rarely; keep them for the session.
  const config = useQuery({ queryKey: ["billing", "config"], queryFn: billingService.config, staleTime: Infinity });
  const plans = useQuery({ queryKey: ["billing", "plans"], queryFn: billingService.plans, staleTime: Infinity });
  const current = useQuery({ queryKey: ["billing", "current"], queryFn: billingService.current });
  const payments = useQuery({
    queryKey: paymentsKey(page),
    queryFn: () => billingService.payments(page),
    placeholderData: keepPreviousData,
  });

  const cancel = useAction(billingService.cancel, {
    success: (sub) => `Cancelled. ${sub.plan.label} stays until ${formatDate(sub.end_date)}, then you're on Basic.`,
    onSuccess: (sub) => {
      queryClient.setQueryData(["billing", "current"], sub);
      setCancelling(false);
    },
  });

  if (plans.isLoading || current.isLoading || config.isLoading) return <DetailSkeleton />;
  if (plans.error) return <ErrorState error={plans.error} />;

  const sub = current.data;
  const currentPlan = sub?.plan;
  const pending = payments.data?.results.find((p) => p.status === "pending");
  const canUpgradeTo = (plan: Plan) =>
    plan.name !== "basic" && (!currentPlan || Number(plan.price) >= Number(currentPlan.price)) && !sub?.cancel_at_period_end;
  const sameAsCurrent = (plan: Plan) => plan.id === currentPlan?.id;
  const noWayToPay = config.data && !config.data.stripe_enabled && !config.data.manual_enabled;

  return (
    <>
      <PageHeader
        title="Billing"
        description={statusLine(sub)}
        actions={
          sub &&
          sub.billing !== "free" &&
          !sub.cancel_at_period_end && (
            <Button variant="outline" onClick={() => setCancelling(true)}>
              Cancel plan
            </Button>
          )
        }
      />

      <div className="mb-6 grid gap-3 empty:hidden">
        {checkout && (
          <Alert>
            {checkout === "success" ? <CheckCircle2Icon /> : <InfoIcon />}
            <AlertDescription>
              {checkout === "success"
                ? "Payment received. Your plan updates as soon as Stripe confirms it."
                : "Checkout was cancelled, so nothing was charged."}
            </AlertDescription>
          </Alert>
        )}
        {pending && (
          <Alert>
            <ClockIcon />
            <AlertDescription>
              Your {formatMoney(pending.amount, pending.currency)} payment for {pending.plan?.label ?? "a plan"} is waiting for
              review. Your plan changes once it&apos;s approved.
            </AlertDescription>
          </Alert>
        )}
        {noWayToPay && (
          <Alert>
            <InfoIcon />
            <AlertDescription>Payments aren&apos;t set up on this server yet, so plans can&apos;t be changed.</AlertDescription>
          </Alert>
        )}
        {current.error && <ErrorState error={current.error} title="Couldn't load your current plan" />}
      </div>

      <StaggerList as="div" className="mb-6 grid gap-4 md:grid-cols-3">
        {(plans.data ?? []).map((plan) => {
          const isCurrent = sameAsCurrent(plan);
          return (
            <StaggerItem as="div" key={plan.id} className="h-full">
              <Card
                className={cn(
                  "h-full gap-4 transition-shadow duration-150 hover:shadow-sm",
                  isCurrent && "border-primary/50 ring-1 ring-primary/20",
                )}
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {plan.label}
                    {isCurrent && (
                      <Badge variant="secondary" className="font-normal">
                        Current
                      </Badge>
                    )}
                  </CardTitle>
                  {plan.description && <CardDescription>{plan.description}</CardDescription>}
                </CardHeader>
                <CardContent className="flex-1 space-y-4">
                  <p className="text-3xl font-semibold tracking-tight tabular-nums">
                    {formatMoney(plan.price, config.data?.currency)}
                    <span className="text-sm font-normal text-muted-foreground"> / {plan.duration_days} days</span>
                  </p>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {[`${plan.max_projects} projects`, `${plan.max_members_per_project} members per project`].map((line) => (
                      <li key={line} className="flex items-center gap-2">
                        <CheckIcon className="size-4 text-foreground" /> {line}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                {canUpgradeTo(plan) && !(isCurrent && sub?.billing === "card") && (
                  <CardFooter>
                    <Button
                      className="w-full"
                      variant={isCurrent ? "outline" : "default"}
                      disabled={!!noWayToPay}
                      onClick={() => setPaying(plan)}
                    >
                      {isCurrent ? "Pay for another period" : `Upgrade to ${plan.label}`}
                    </Button>
                  </CardFooter>
                )}
              </Card>
            </StaggerItem>
          );
        })}
      </StaggerList>

      <SectionCard title="Payments" contentClassName={payments.data?.results.length ? "px-0 sm:px-6" : undefined}>
        {payments.isLoading ? (
          <Skeleton className="h-24" />
        ) : payments.error ? (
          <ErrorState error={payments.error} />
        ) : !payments.data?.results.length ? (
          <p className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
            <ReceiptIcon className="size-4" /> No payments yet.
          </p>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead className="hidden sm:table-cell">Plan</TableHead>
                  <TableHead className="hidden md:table-cell">Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.data.results.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="align-top">
                      {formatDate(payment.date)}
                      {payment.status === "rejected" && payment.review_note && (
                        <p className="mt-1 max-w-64 text-xs whitespace-normal text-muted-foreground">{payment.review_note}</p>
                      )}
                    </TableCell>
                    <TableCell className="hidden align-top sm:table-cell">{payment.plan?.label ?? "No plan"}</TableCell>
                    <TableCell className="hidden align-top md:table-cell">{methodLabel(payment, config.data)}</TableCell>
                    <TableCell className="align-top">
                      <StatusBadge value={payment.status} />
                    </TableCell>
                    <TableCell className="text-right align-top tabular-nums">
                      {formatMoney(payment.amount, payment.currency)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="px-4 sm:px-0">
              <DataPagination
                page={page}
                count={payments.data.count}
                onPageChange={setPage}
                onPrefetch={(p) =>
                  queryClient.prefetchQuery({ queryKey: paymentsKey(p), queryFn: () => billingService.payments(p) })
                }
              />
            </div>
          </>
        )}
      </SectionCard>

      {config.data && (
        <PayDialog
          key={paying?.id ?? "none"}
          plan={paying}
          config={config.data}
          hasPending={!!pending}
          onOpenChange={(open) => !open && setPaying(null)}
        />
      )}

      <ConfirmDialog
        open={cancelling}
        onOpenChange={setCancelling}
        title="Cancel your plan?"
        description={
          sub?.end_date
            ? `${sub.plan.label} stays until ${formatDate(sub.end_date)}. After that you're on Basic, with its project and member limits. Nothing is refunded.`
            : "You'll go back to the Basic plan, with its project and member limits."
        }
        confirmLabel="Cancel plan"
        loading={cancel.isPending}
        onConfirm={() => cancel.mutate()}
      />
    </>
  );
}
