"use client";

import { format } from "date-fns";
import { CalendarIcon, XIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// The day picker only loads when the popover first opens (or its button is hovered),
// keeping react-day-picker out of every form's first load.
const loadCalendar = () => import("@/components/ui/calendar");
const Calendar = dynamic(() => loadCalendar().then((m) => m.Calendar), {
  ssr: false,
  loading: () => <Skeleton className="m-3 h-[17rem] w-[15.5rem] rounded-lg" />,
});

interface DateTimePickerProps {
  id?: string;
  /** ISO string or null. */
  value: string | null;
  onChange: (value: string | null) => void;
  required?: boolean;
  /** Days before this are disabled (the API rejects past due dates). */
  minDate?: Date;
}

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

export function DateTimePicker({ id, value, onChange, required, minDate = startOfToday() }: DateTimePickerProps) {
  const [open, setOpen] = useState(false);
  const date = value ? new Date(value) : undefined;
  const time = date ? format(date, "HH:mm") : "17:00";

  const commit = (day: Date | undefined, hhmm: string) => {
    if (!day) return onChange(null);
    const [h, m] = hhmm.split(":").map(Number);
    const next = new Date(day);
    next.setHours(h || 0, m || 0, 0, 0);
    onChange(next.toISOString());
  };

  return (
    <div className="flex gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild onPointerEnter={loadCalendar} onFocus={loadCalendar}>
          <Button
            id={id}
            type="button"
            variant="outline"
            aria-required={required}
            className={cn("flex-1 justify-start font-normal", !date && "text-muted-foreground")}
          >
            <CalendarIcon />
            {date ? format(date, "EEE, d MMM yyyy") : "Pick a date"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            defaultMonth={date}
            disabled={{ before: minDate }}
            onSelect={(day) => {
              commit(day, time);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
      <Input
        type="time"
        aria-label="Time"
        value={time}
        disabled={!date}
        onChange={(e) => commit(date, e.target.value)}
        className="w-28 shrink-0 [&::-webkit-calendar-picker-indicator]:hidden"
      />
      {date && !required && (
        <Button type="button" variant="ghost" size="icon" aria-label="Clear date" onClick={() => onChange(null)}>
          <XIcon />
        </Button>
      )}
    </div>
  );
}
