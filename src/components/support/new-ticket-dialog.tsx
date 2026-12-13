"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormActions, FormDialog } from "@/components/app/form-dialog";
import { TextAreaField, TextField } from "@/components/app/form-field";
import { LoadingButton } from "@/components/app/loading-button";
import { SelectField } from "@/components/app/select-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { useAction } from "@/hooks/use-action";
import { ApiError } from "@/lib/api";
import type { TicketCategory } from "@/lib/types";
import { supportService } from "@/services/account";
import { TICKET_CATEGORIES } from "./ticket-options";

interface NewTicketDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultCategory?: TicketCategory;
}

export function NewTicketDialog({ open, onOpenChange, defaultCategory = "other" }: NewTicketDialogProps) {
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<TicketCategory>(defaultCategory);
  const [body, setBody] = useState("");

  const create = useAction(supportService.create, {
    success: "Request sent. We'll reply here and notify you.",
    invalidate: [["support", "list"]],
    onSuccess: (ticket) => {
      onOpenChange(false);
      router.push(`/support/${ticket.id}`);
    },
  });
  const fields: Record<string, string> = create.error instanceof ApiError ? create.error.fields : {};

  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) create.reset();
        onOpenChange(next);
      }}
      title="Contact support"
      description="Tell us what's going on. Replies come to this page and your notifications."
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          create.mutate({ subject: subject.trim(), category, body: body.trim() });
        }}
      >
        <FieldGroup>
          <SelectField label="Topic" value={category} onChange={setCategory} options={TICKET_CATEGORIES} error={fields.category} />
          <TextField
            label="Subject"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            error={fields.subject}
            required
            minLength={4}
            maxLength={120}
            autoFocus
          />
          <TextAreaField
            label="Details"
            description="What you expected, what happened, and anything you've tried."
            value={body}
            onChange={(event) => setBody(event.target.value)}
            error={fields.body}
            required
            minLength={10}
            maxLength={5000}
            rows={5}
          />
          <FormActions>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Not now
            </Button>
            <LoadingButton type="submit" loading={create.isPending}>
              Send request
            </LoadingButton>
          </FormActions>
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
