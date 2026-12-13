"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCircle2Icon, CheckIcon, InfoIcon, ReceiptIcon } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { LoadingButton } from "@/components/app/loading-button";
import { StaggerItem, StaggerList } from "@/components/app/motion";
import { PageHeader } from "@/components/app/page-header";
import { SectionCard } from "@/components/app/section-card";
import { DetailSkeleton, ErrorState } from "@/components/app/states";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAction } from "@/hooks/use-action";
import { formatDate, formatMoney, humanize } from "@/lib/format";
import type { Plan } from "@/lib/types";
import { cn } from "@/lib/utils";
import { billingService } from "@/services/account";

export function BillingView({ checkout }: { checkout: "success" | "cancelled" | null }) {
  const [cancelling, setCancelling] = useState(false);
  // Plans change rarely; keep them for the session.
  const plans = useQuery({ queryKey: ["billing", "plans"], queryFn: billingService.plans, staleTime: Infinity });
  const current = useQuery({ queryKey: ["billing", "current"], queryFn: billingService.current });
  const payments = useQuery({ queryKey: ["billing", "payments"], queryFn: billingService.payments });

  const upgrade = useAction(billingService.upgrade, {
    // Stripe Checkout takes over from here; the user pays on Stripe's page.
    onSuccess: ({ checkout_url }) => window.location.assign(checkout_url),
  });
  const cancel = useAction(billingService.cancel, {
    success: (res) => res.message,
    invalidate: [["billing", "current"], ["billing", "payments"]],
    onSuccess: () => setCancelling(false),
  });

  if (plans.isLoading || current.isLoading) return <DetailSkeleton />;
  if (plans.error) return <ErrorState error={plans.error} />;

  const currentPlan = current.data?.plan;
  const sortedPlans = [...(plans.data?.results ?? [])].sort((a, b) => Number(a.price) - Number(b.price));
  const canUpgradeTo = (plan: Plan) => plan.name !== "basic" && (!currentPlan || Number(plan.price) > Number(currentPlan.price));

  return (
    <>
      <PageHeader
        title="Billing"
        description={
          currentPlan
            ? `You're on ${humanize(currentPlan.name)}${current.data?.end_date ? `, until ${formatDate(current.data.end_date)}` : ""}.`
            : "Your plan sets how many projects and members you can have."
        }
        actions={
          currentPlan &&
          currentPlan.name !== "basic" && (
            <Button variant="outline" onClick={() => setCancelling(true)}>
              Cancel plan
            </Button>
          )
        }
      />
      {checkout && (
        <Alert className="mb-6">
          {checkout === "success" ? <CheckCircle2Icon /> : <InfoIcon />}
          <AlertDescription>
            {checkout === "success"
              ? "Payment received. Your plan updates as soon as Stripe confirms it."
              : "Checkout was cancelled, so nothing was charged."}
          </AlertDescription>
        </Alert>
      )}
      {current.error && (
        <div className="mb-6">
          <ErrorState error={current.error} title="Couldn't load your current plan" />
        </div>
      )}

      <StaggerList as="div" className="mb-6 grid gap-4 md:grid-cols-3">
        {sortedPlans.map((plan) => {
          const isCurrent = plan.id === currentPlan?.id;
          return (
            <StaggerItem as="div" key={plan.id} className="h-full">
              <Card className={cn("h-full gap-4 transition-shadow duration-150 hover:shadow-sm", isCurrent && "border-primary/50 ring-1 ring-primary/20")}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {humanize(plan.name)}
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
                    {formatMoney(plan.price)}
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
                {canUpgradeTo(plan) && (
                  <CardFooter>
                    <LoadingButton
                      className="w-full"
                      loading={upgrade.isPending && upgrade.variables === plan.id}
                      disabled={upgrade.isPending}
                      onClick={() => upgrade.mutate(plan.id)}
                    >
                      Upgrade to {humanize(plan.name)}
                    </LoadingButton>
                  </CardFooter>
                )}
              </Card>
            </StaggerItem>
          );
        })}
      </StaggerList>

      <SectionCard title="Payments">
        {payments.isLoading ? (
          <Skeleton className="h-24" />
        ) : payments.error ? (
          <ErrorState error={payments.error} />
        ) : !payments.data?.results.length ? (
          <p className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
            <ReceiptIcon className="size-4" /> No payments yet.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.data.results.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>{formatDate(payment.date)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatMoney(payment.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </SectionCard>

      <ConfirmDialog
        open={cancelling}
        onOpenChange={setCancelling}
        title="Cancel your plan?"
        description="You'll go back to the Basic plan right away, with its project and member limits."
        confirmLabel="Cancel plan"
        loading={cancel.isPending}
        onConfirm={() => cancel.mutate()}
      />
    </>
  );
}
