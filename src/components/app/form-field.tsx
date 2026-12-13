"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface FieldShellProps {
  label: string;
  description?: React.ReactNode;
  error?: string | null;
  className?: string;
}

/** Label, control, help text and error in the shadcn Field layout. */
export function FormField({
  label,
  description,
  error,
  className,
  children,
  htmlFor,
}: FieldShellProps & { children: React.ReactNode; htmlFor: string }) {
  return (
    <Field data-invalid={!!error || undefined} className={className}>
      <FieldLabel htmlFor={htmlFor}>{label}</FieldLabel>
      {children}
      {description && !error && <FieldDescription>{description}</FieldDescription>}
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}

export function TextField({ label, description, error, className, id, ...props }: FieldShellProps & React.ComponentProps<"input">) {
  const fallback = useId();
  const inputId = id ?? fallback;
  return (
    <FormField label={label} description={description} error={error} className={className} htmlFor={inputId}>
      <Input id={inputId} aria-invalid={!!error || undefined} {...props} />
    </FormField>
  );
}

export function TextAreaField({ label, description, error, className, id, ...props }: FieldShellProps & React.ComponentProps<"textarea">) {
  const fallback = useId();
  const inputId = id ?? fallback;
  return (
    <FormField label={label} description={description} error={error} className={className} htmlFor={inputId}>
      <Textarea id={inputId} aria-invalid={!!error || undefined} {...props} />
    </FormField>
  );
}

/** A password input with a show/hide toggle inside its right edge. */
export function PasswordField({ label, description, error, className, id, ...props }: FieldShellProps & Omit<React.ComponentProps<"input">, "type">) {
  const fallback = useId();
  const inputId = id ?? fallback;
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOffIcon : EyeIcon;
  return (
    <FormField label={label} description={description} error={error} className={className} htmlFor={inputId}>
      <div className="relative">
        <Input id={inputId} type={visible ? "text" : "password"} aria-invalid={!!error || undefined} className="pr-10" {...props} />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          aria-controls={inputId}
          onClick={() => setVisible((v) => !v)}
          className="absolute top-1/2 right-1 size-7 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        >
          <Icon className="size-4" />
        </Button>
      </div>
    </FormField>
  );
}
