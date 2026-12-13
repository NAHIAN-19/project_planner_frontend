import { useId } from "react";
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
