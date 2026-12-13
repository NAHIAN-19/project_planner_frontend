"use client";

import { useId, useState } from "react";
import { DateTimePicker } from "@/components/app/date-time-picker";
import { FormActions } from "@/components/app/form-dialog";
import { FormField, TextAreaField, TextField } from "@/components/app/form-field";
import { LoadingButton } from "@/components/app/loading-button";
import { SelectField } from "@/components/app/select-field";
import { TASK_PRIORITIES, TASK_STATUSES, toOptions } from "@/components/status-options";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import type { ProjectMember, TaskInput, TaskPriority, TaskStatus } from "@/lib/types";

interface TaskFormProps {
  members: ProjectMember[];
  initial?: Partial<TaskInput>;
  submitLabel: string;
  loading?: boolean;
  onSubmit: (input: TaskInput) => void;
  onCancel: () => void;
}

const STATUS_OPTIONS = toOptions(TASK_STATUSES);
const PRIORITY_OPTIONS = toOptions(TASK_PRIORITIES);

export function TaskForm({ members, initial, submitLabel, loading, onSubmit, onCancel }: TaskFormProps) {
  const dueId = useId();
  const approvalId = useId();
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(initial?.status ?? "not_started");
  const [priority, setPriority] = useState<TaskPriority>(initial?.priority ?? "medium");
  const [dueDate, setDueDate] = useState<string | null>(initial?.due_date ?? null);
  const [needApproval, setNeedApproval] = useState(initial?.need_approval ?? false);
  const [assignees, setAssignees] = useState<number[]>(initial?.assignees ?? []);

  const toggle = (id: number, checked: boolean) =>
    setAssignees((current) => (checked ? [...current, id] : current.filter((x) => x !== id)));

  const valid = name.trim() && description.trim() && dueDate;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!valid) return;
        onSubmit({ name: name.trim(), description, status, priority, due_date: dueDate, need_approval: needApproval, assignees });
      }}
    >
      <FieldGroup className="gap-5">
        <TextField label="Name" required maxLength={255} autoFocus value={name} onChange={(e) => setName(e.target.value)} />
        <TextAreaField label="Description" required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        <FormField label="Due date" htmlFor={dueId}>
          <DateTimePicker id={dueId} value={dueDate} onChange={setDueDate} required />
        </FormField>
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          <SelectField label="Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
          <SelectField label="Priority" value={priority} onChange={setPriority} options={PRIORITY_OPTIONS} />
        </div>
        <Field orientation="horizontal" className="rounded-lg border p-3">
          <FieldContent>
            <FieldLabel htmlFor={approvalId}>Needs approval</FieldLabel>
            <FieldDescription>Assignees ask before marking it complete.</FieldDescription>
          </FieldContent>
          <Switch id={approvalId} checked={needApproval} onCheckedChange={setNeedApproval} />
        </Field>
        <FieldSet>
          <FieldLegend variant="label">Assignees</FieldLegend>
          {members.length === 0 ? (
            <FieldDescription>Invite people to the project to assign them.</FieldDescription>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {members.map((member) => {
                const id = `${approvalId}-m${member.user_id}`;
                const checked = assignees.includes(member.user_id);
                return (
                  <Field
                    key={member.user_id}
                    orientation="horizontal"
                    className="rounded-md border px-3 py-2 transition-colors has-data-[state=checked]:border-primary/40 has-data-[state=checked]:bg-muted/50"
                  >
                    <Checkbox id={id} checked={checked} onCheckedChange={(v) => toggle(member.user_id, v === true)} />
                    <FieldLabel htmlFor={id} className="truncate font-normal">
                      {member.user}
                    </FieldLabel>
                  </Field>
                );
              })}
            </div>
          )}
        </FieldSet>
        <FormActions>
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <LoadingButton type="submit" loading={loading} disabled={!valid}>
            {submitLabel}
          </LoadingButton>
        </FormActions>
      </FieldGroup>
    </form>
  );
}
