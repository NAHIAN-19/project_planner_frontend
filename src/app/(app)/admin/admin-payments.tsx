"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { DataPagination } from "@/components/app/data-pagination";
import { ListToolbar } from "@/components/app/entity-list";
import { FilterSelect } from "@/components/app/filter-select";
import { FormActions, FormDialog } from "@/components/app/form-dialog";
import { TextAreaField } from "@/components/app/form-field";
import { LoadingButton } from "@/components/app/loading-button";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAction } from "@/hooks/use-action";
import { formatDateTime, formatMoney, humanize } from "@/lib/format";
import type { AdminPayment } from "@/lib/types";
import { cn } from "@/lib/utils";
import { billingService } from "@/services/account";

const STATUSES = [
  { value: "pending", label: "Waiting for review" },
  { value: "succeeded", label: "Succeeded" },
  { value: "rejected", label: "Rejected" },
  { value: "failed", label: "Failed" },
  { value: "all", label: "All payments" },
];

export function AdminPayments() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [rejecting, setRejecting] = useState<AdminPayment | null>(null);
  const [reason, setReason] = useState("");

  const optionsFor = (p: number) => ({
    queryKey: ["admin", "payments", status, p],
    queryFn: () => billingService.review({ status, page: p }),
  });
  const query = useQuery({ ...optionsFor(page), placeholderData: (prev) => prev });

  const decide = useAction(
    ({ id, approve, note }: { id: number; approve: boolean; note?: string }) => billingService.decide(id, approve, note),
    {
      success: (payment) =>
        payment.status === "succeeded"
          ? `Approved. ${payment.user.username} is on ${payment.plan?.label ?? "the plan"} now.`
          : `Rejected. ${payment.user.username} can see your reason.`,
      invalidate: [["admin", "payments"]],
      onSuccess: () => {
        setRejecting(null);
        setReason("");
      },
    },
  );

  return (
    <>
      <ListToolbar>
        <FilterSelect
          label="Filter by status"
          value={status}
          onChange={(value) => {
            setStatus(value || "pending");
            setPage(1);
          }}
          options={STATUSES}
          className="sm:w-52"
        />
      </ListToolbar>
      {query.isLoading ? (
        <ListSkeleton />
      ) : query.error ? (
        <ErrorState error={query.error} />
      ) : !query.data?.results.length ? (
        <EmptyState
          illustration="payments"
          title={status === "pending" ? "Nothing to review" : "No payments found"}
          description={status === "pending" ? "Bank and mobile money payments show up here when someone sends one." : undefined}
          action={
            status !== "pending" && (
              <Button
                variant="outline"
                onClick={() => {
                  setStatus("pending");
                  setPage(1);
                }}
              >
                Show pending
              </Button>
            )
          }
        />
      ) : (
        <div className={cn("transition-opacity duration-150", query.isPlaceholderData && "opacity-60")}>
          <Card className="gap-0 py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Payment</TableHead>
                  <TableHead className="hidden md:table-cell">Reference</TableHead>
                  <TableHead className="hidden sm:table-cell">Status</TableHead>
                  <TableHead className="pr-4 text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data.results.map((payment) => {
                  const busy = decide.isPending && decide.variables?.id === payment.id;
                  const reviewable = payment.provider === "manual" && payment.status === "pending";
                  return (
                    <TableRow key={payment.id}>
                      <TableCell className="pl-4 align-top">
                        <p className="font-medium">
                          {payment.user.username}
                          <span className="font-normal text-muted-foreground"> · {payment.plan?.label ?? "No plan"}</span>
                        </p>
                        <p className="text-muted-foreground">
                          {humanize(payment.payment_method)} · {formatDateTime(payment.date)}
                        </p>
                        <p className="mt-1 font-mono text-xs break-all md:hidden">{payment.reference}</p>
                        {payment.note && <p className="mt-1 max-w-72 text-xs whitespace-normal text-muted-foreground">{payment.note}</p>}
                      </TableCell>
                      <TableCell className="hidden align-top font-mono text-xs md:table-cell">{payment.reference || "None"}</TableCell>
                      <TableCell className="hidden align-top sm:table-cell">
                        <StatusBadge value={payment.status} />
                        {payment.reviewed_by && (
                          <p className="mt-1 text-xs text-muted-foreground">by {payment.reviewed_by}</p>
                        )}
                      </TableCell>
                      <TableCell className="pr-4 text-right align-top">
                        <p className="tabular-nums">{formatMoney(payment.amount, payment.currency)}</p>
                        {reviewable && (
                          <div className="mt-2 flex justify-end gap-1">
                            <Button
                              size="icon-sm"
                              variant="outline"
                              aria-label={`Reject ${payment.user.username}'s payment`}
                              disabled={decide.isPending}
                              onClick={() => setRejecting(payment)}
                            >
                              <XIcon />
                            </Button>
                            <LoadingButton
                              size="sm"
                              loading={busy && decide.variables?.approve}
                              disabled={decide.isPending}
                              onClick={() => decide.mutate({ id: payment.id, approve: true })}
                            >
                              <CheckIcon /> Approve
                            </LoadingButton>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
          <DataPagination
            page={page}
            count={query.data.count}
            onPageChange={setPage}
            onPrefetch={(p) => queryClient.prefetchQuery(optionsFor(p))}
          />
        </div>
      )}

      <FormDialog
        open={!!rejecting}
        onOpenChange={(open) => {
          if (!open) {
            setRejecting(null);
            setReason("");
          }
        }}
        title="Reject this payment?"
        description={
          rejecting
            ? `${rejecting.user.username} sees your reason and can send the payment again.`
            : undefined
        }
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (rejecting) decide.mutate({ id: rejecting.id, approve: false, note: reason.trim() });
          }}
        >
          <FieldGroup>
            <TextAreaField
              label="Reason"
              placeholder="For example: no payment with this transaction ID arrived."
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              required
              maxLength={500}
              rows={3}
            />
            <FormActions>
              <Button type="button" variant="outline" onClick={() => setRejecting(null)}>
                Keep it
              </Button>
              <LoadingButton type="submit" variant="destructive" loading={decide.isPending} disabled={!reason.trim()}>
                Reject payment
              </LoadingButton>
            </FormActions>
          </FieldGroup>
        </form>
      </FormDialog>
    </>
  );
}
