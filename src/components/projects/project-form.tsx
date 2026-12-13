"use client";

import { useId, useState } from "react";
import { DateTimePicker } from "@/components/app/date-time-picker";
import { FormActions } from "@/components/app/form-dialog";
import { FormField, TextAreaField, TextField } from "@/components/app/form-field";
import { LoadingButton } from "@/components/app/loading-button";
import { SelectField } from "@/components/app/select-field";
import { PROJECT_STATUSES, toOptions } from "@/components/status-options";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import type { ProjectInput, ProjectStatus } from "@/lib/types";

interface ProjectFormProps {
  initial?: Partial<ProjectInput>;
  submitLabel: string;
  loading?: boolean;
  onSubmit: (input: ProjectInput) => void;
  onCancel: () => void;
}

const STATUS_OPTIONS = toOptions(PROJECT_STATUSES);

export function ProjectForm({ initial, submitLabel, loading, onSubmit, onCancel }: ProjectFormProps) {
  const dueId = useId();
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [dueDate, setDueDate] = useState<string | null>(initial?.due_date ?? null);
  const [status, setStatus] = useState<ProjectStatus>(initial?.status ?? "not_started");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({ name: name.trim(), description, due_date: dueDate, status });
      }}
    >
      <FieldGroup className="gap-5">
        <TextField label="Name" required maxLength={255} autoFocus value={name} onChange={(e) => setName(e.target.value)} />
        <TextAreaField label="Description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
        <FormField label="Due date" htmlFor={dueId}>
          <DateTimePicker id={dueId} value={dueDate} onChange={setDueDate} />
        </FormField>
        <SelectField label="Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
        <FormActions>
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <LoadingButton type="submit" loading={loading} disabled={!name.trim()}>
            {submitLabel}
          </LoadingButton>
        </FormActions>
      </FieldGroup>
    </form>
  );
}
