"use client";

import { ErrorScreen } from "@/components/app/error-screen";

export default function RootError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorScreen {...props} fullScreen />;
}
