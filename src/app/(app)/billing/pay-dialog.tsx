"use client";

import { CreditCardIcon, LandmarkIcon, LockIcon } from "lucide-react";
import { useState } from "react";
import { FormActions, FormDialog } from "@/components/app/form-dialog";
import { TextAreaField, TextField } from "@/components/app/form-field";
import { LoadingButton } from "@/components/app/loading-button";
import { SelectField } from "@/components/app/select-field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useAction } from "@/hooks/use-action";
import { ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { BillingConfig, PaymentMethod, Plan } from "@/lib/types";
import { billingService } from "@/services/account";

type Way = "card" | "manual";

interface PayDialogProps {
  plan: Plan | null;
  config: BillingConfig;
  /** A manual payment is already waiting for review, so another can't be sent. */
  hasPending: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PayDialog({ plan, config, hasPending, onOpenChange }: PayDialogProps) {
  const firstWay: Way = config.stripe_enabled || !config.manual_enabled ? "card" : "manual";
  const [way, setWay] = useState<Way>(firstWay);
  const [method, setMethod] = useState<PaymentMethod>(config.manual_methods[0]?.value ?? "bank_transfer");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");

  const checkout = useAction(billingService.checkout, {
    // Stripe's page takes over from here.
    onSuccess: ({ checkout_url }) => window.location.assign(checkout_url),
  });
  const manual = useAction(billingService.payManually, {
    success: "Payment sent for review. We'll notify you when it's checked.",
    invalidate: [["billing", "payments"]],
    onSuccess: () => close(false),
  });
  const fields: Record<string, string> = manual.error instanceof ApiError ? manual.error.fields : {};

  function close(open: boolean) {
    if (!open) {
      setReference("");
      setNote("");
      setWay(firstWay);
      manual.reset();
      checkout.reset();
    }
    onOpenChange(open);
  }

  if (!plan) return null;
  const price = formatMoney(plan.price, config.currency);
  const bothWays = config.stripe_enabled && config.manual_enabled;

  return (
    <FormDialog
      open={!!plan}
      onOpenChange={close}
      title={`Upgrade to ${plan.label}`}
      description={`${price} for ${plan.duration_days} days.`}
    >
      <div className="grid gap-5">
        {bothWays && (
          <ToggleGroup
            type="single"
            variant="outline"
            value={way}
            onValueChange={(value) => value && setWay(value as Way)}
            className="w-full"
            aria-label="How to pay"
          >
            <ToggleGroupItem value="card" className="flex-1 gap-1.5">
              <CreditCardIcon className="size-4" /> Card
            </ToggleGroupItem>
            <ToggleGroupItem value="manual" className="flex-1 gap-1.5">
              <LandmarkIcon className="size-4" /> Bank or mobile money
            </ToggleGroupItem>
          </ToggleGroup>
        )}

        {way === "card" ? (
          <div className="grid gap-4">
            {config.stripe_enabled ? (
              <p className="flex items-start gap-2 text-sm text-muted-foreground">
                <LockIcon className="mt-0.5 size-4 shrink-0" />
                You pay on Stripe&apos;s secure page. The plan renews every {plan.duration_days} days until you cancel.
              </p>
            ) : (
              <Alert>
                <AlertDescription>Card payments aren&apos;t set up on this server yet.</AlertDescription>
              </Alert>
            )}
            <FormActions>
              <Button variant="outline" onClick={() => close(false)}>
                Not now
              </Button>
              <LoadingButton loading={checkout.isPending} disabled={!config.stripe_enabled} onClick={() => checkout.mutate(plan.id)}>
                Continue to Stripe
              </LoadingButton>
            </FormActions>
          </div>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              manual.mutate({ plan_id: plan.id, method, reference: reference.trim(), note: note.trim() });
            }}
          >
            <FieldGroup>
              <Alert>
                <AlertDescription className="whitespace-pre-line">{config.manual_instructions}</AlertDescription>
              </Alert>
              {hasPending ? (
                <p className="text-sm text-muted-foreground">
                  You already have a payment waiting for review. You can send another once it&apos;s checked.
                </p>
              ) : (
                <>
                  <SelectField label="Paid with" value={method} onChange={setMethod} options={config.manual_methods} error={fields.method} />
                  <TextField
                    label="Transaction ID"
                    description={`From your receipt, for the ${price} you sent.`}
                    value={reference}
                    onChange={(event) => setReference(event.target.value)}
                    error={fields.reference}
                    autoComplete="off"
                    required
                    minLength={4}
                    maxLength={100}
                  />
                  <TextAreaField
                    label="Note"
                    description="Optional. Anything that helps match your payment, like the sender's number."
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    maxLength={500}
                    rows={2}
                  />
                </>
              )}
              <FormActions>
                <Button type="button" variant="outline" onClick={() => close(false)}>
                  Not now
                </Button>
                <LoadingButton type="submit" loading={manual.isPending} disabled={hasPending}>
                  Send for review
                </LoadingButton>
              </FormActions>
            </FieldGroup>
          </form>
        )}
      </div>
    </FormDialog>
  );
}
