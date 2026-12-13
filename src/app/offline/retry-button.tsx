"use client";

import { RotateCwIcon } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export function RetryButton() {
  // Go back as soon as the connection returns.
  useEffect(() => {
    const back = () => window.location.reload();
    window.addEventListener("online", back);
    return () => window.removeEventListener("online", back);
  }, []);

  return (
    <Button variant="outline" onClick={() => window.location.reload()}>
      <RotateCwIcon />
      Try again
    </Button>
  );
}
