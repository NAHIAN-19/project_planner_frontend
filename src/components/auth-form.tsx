"use client";

import { AlertCircleIcon, CheckCircle2Icon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { DURATION, EASE_OUT } from "@/components/app/motion";
import { LoadingButton } from "@/components/app/loading-button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FieldGroup } from "@/components/ui/field";

interface AuthFormProps {
  title: string;
  description?: string;
  error?: string | null;
  notice?: string | null;
  submitLabel: string;
  loading?: boolean;
  onSubmit: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

function Message({ tone, text }: { tone: "error" | "success"; text: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: DURATION.base, ease: EASE_OUT }}
      className="overflow-hidden"
    >
      <Alert variant={tone === "error" ? "destructive" : "default"}>
        {tone === "error" ? <AlertCircleIcon /> : <CheckCircle2Icon />}
        <AlertDescription>{text}</AlertDescription>
      </Alert>
    </motion.div>
  );
}

export function AuthForm({ title, description, error, notice, submitLabel, loading, onSubmit, children, footer }: AuthFormProps) {
  return (
    <form
      noValidate={false}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <FieldGroup className="gap-5">
        <div className="space-y-1 text-center lg:text-left">
          <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        <AnimatePresence initial={false} mode="popLayout">
          {notice && <Message key="notice" tone="success" text={notice} />}
          {error && <Message key={error} tone="error" text={error} />}
        </AnimatePresence>
        {children}
        <LoadingButton type="submit" loading={loading} className="w-full">
          {submitLabel}
        </LoadingButton>
        {footer && <div className="text-center text-sm text-muted-foreground">{footer}</div>}
      </FieldGroup>
    </form>
  );
}

/** Link styling shared by the auth pages. */
export const authLink = "font-medium text-foreground underline-offset-4 transition-colors hover:underline";
