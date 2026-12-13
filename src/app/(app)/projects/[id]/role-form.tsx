"use client";

import { useId, useState } from "react";
import { FormActions } from "@/components/app/form-dialog";
import { FormField, TextField } from "@/components/app/form-field";
import { LoadingButton } from "@/components/app/loading-button";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { PERMISSION_LABEL } from "@/lib/permissions";
import type { PermissionCode, ProjectRole, ProjectRoleInput, ProjectRoles } from "@/lib/types";

interface RoleFormProps {
  initial?: ProjectRole;
  catalogue: ProjectRoles["permissions"];
  /** Your own rank: a role must rank below it. */
  maxRank: number;
  /** Permissions you hold, so you can grant them. */
  grantable: PermissionCode[];
  loading?: boolean;
  onSubmit: (input: ProjectRoleInput) => void;
  onCancel: () => void;
}

export function RoleForm({ initial, catalogue, maxRank, grantable, loading, onSubmit, onCancel }: RoleFormProps) {
  const rankId = useId();
  const defaultId = useId();
  const [name, setName] = useState(initial?.name ?? "");
  const [rank, setRank] = useState(String(initial?.rank ?? Math.max(1, Math.min(20, maxRank - 1))));
  const [permissions, setPermissions] = useState<PermissionCode[]>(initial?.permissions ?? []);
  const [isDefault, setIsDefault] = useState(initial?.is_default ?? false);

  const rankNumber = Number(rank);
  const rankError =
    rank === "" || !Number.isInteger(rankNumber) || rankNumber < 1 || rankNumber >= maxRank
      ? `Use a whole number from 1 to ${maxRank - 1}.`
      : null;
  const valid = name.trim() && !rankError;
  const toggle = (code: PermissionCode, on: boolean) =>
    setPermissions((current) => (on ? [...current, code] : current.filter((c) => c !== code)));

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!valid) return;
        onSubmit({ name: name.trim(), rank: rankNumber, permissions, is_default: isDefault || undefined });
      }}
    >
      <FieldGroup className="gap-5">
        <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
          <TextField label="Name" required maxLength={40} autoFocus value={name} onChange={(e) => setName(e.target.value)} />
          <FormField label="Rank" htmlFor={rankId} error={rank !== "" ? rankError : null}>
            <Input
              id={rankId}
              type="number"
              inputMode="numeric"
              min={1}
              max={maxRank - 1}
              required
              value={rank}
              onChange={(e) => setRank(e.target.value)}
              className="tabular-nums"
            />
          </FormField>
        </div>
        <FieldDescription className="-mt-3">
          Higher ranks can manage lower ones. Yours is {maxRank}, so this role can go up to {maxRank - 1}.
        </FieldDescription>
        <FieldSet>
          <FieldLegend variant="label">Permissions</FieldLegend>
          <div className="grid gap-2">
            {catalogue.map(({ code, description }) => {
              const id = `${rankId}-${code}`;
              const allowed = grantable.includes(code);
              return (
                <Field
                  key={code}
                  orientation="horizontal"
                  data-disabled={!allowed || undefined}
                  className="rounded-md border px-3 py-2 transition-colors has-data-[state=checked]:border-primary/40 has-data-[state=checked]:bg-muted/50 data-[disabled]:opacity-60"
                >
                  <Checkbox
                    id={id}
                    checked={permissions.includes(code)}
                    disabled={!allowed}
                    onCheckedChange={(v) => toggle(code, v === true)}
                  />
                  <FieldContent>
                    <FieldLabel htmlFor={id} className="font-normal">
                      {PERMISSION_LABEL[code]}
                    </FieldLabel>
                    <FieldDescription className="text-xs">
                      {allowed ? description : `${description}. You don't have this, so you can't grant it.`}
                    </FieldDescription>
                  </FieldContent>
                </Field>
              );
            })}
          </div>
        </FieldSet>
        <Field orientation="horizontal" className="rounded-lg border p-3">
          <FieldContent>
            <FieldLabel htmlFor={defaultId}>Default for new members</FieldLabel>
            <FieldDescription>People who join get this role.</FieldDescription>
          </FieldContent>
          <Switch
            id={defaultId}
            checked={isDefault}
            disabled={initial?.is_default}
            onCheckedChange={setIsDefault}
          />
        </Field>
        <FormActions>
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <LoadingButton type="submit" loading={loading} disabled={!valid}>
            {initial ? "Save role" : "Create role"}
          </LoadingButton>
        </FormActions>
      </FieldGroup>
    </form>
  );
}
