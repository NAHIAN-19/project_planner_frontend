"use client";

import { SearchIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const loadPalette = () => import("./command-palette");
const CommandPalette = dynamic(() => loadPalette().then((m) => m.CommandPalette), { ssr: false });

/** Ctrl/Cmd+K: jump to a page, a project or a task. Searches only once you type two letters. */
export function CommandMenu() {
  const [open, setOpen] = useState(false);
  // Mount the palette on first open and keep it, so closing animates and reopening is instant.
  const [mounted, setMounted] = useState(false);

  const show = (value: boolean) => {
    if (value) setMounted(true);
    setOpen(value);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setMounted(true);
        setOpen((value) => !value);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => show(true)}
        onPointerEnter={loadPalette}
        onFocus={loadPalette}
        className="h-8 gap-2 px-2 text-muted-foreground sm:w-56 sm:justify-start sm:px-3"
        aria-label="Search"
      >
        <SearchIcon className="size-4" />
        <span className="hidden sm:inline">Search…</span>
        <kbd className="pointer-events-none ml-auto hidden rounded border bg-muted px-1.5 font-mono text-[10px] font-medium sm:inline">
          Ctrl K
        </kbd>
      </Button>
      {mounted && <CommandPalette open={open} onOpenChange={show} />}
    </>
  );
}
