"use client";

import { useEffect } from "react";
import { toast } from "sonner";

const TOAST_ID = "connection";

/** One toast that says when the connection drops, and clears when it comes back. */
export function ConnectionStatus() {
  useEffect(() => {
    const offline = () =>
      toast.warning("You're offline", { id: TOAST_ID, description: "Changes won't save until you reconnect.", duration: Infinity });
    const online = () => toast.success("Back online", { id: TOAST_ID, duration: 2500 });
    if (!navigator.onLine) offline();
    window.addEventListener("offline", offline);
    window.addEventListener("online", online);
    return () => {
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", online);
    };
  }, []);
  return null;
}
