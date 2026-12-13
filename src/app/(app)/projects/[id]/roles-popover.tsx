"use client";

import { CheckIcon, InfoIcon, MinusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ROLE_CAPABILITIES, ROLE_LABEL } from "@/lib/permissions";
import type { ProjectRole } from "@/lib/types";

const ROLES: ProjectRole[] = ["owner", "manager", "member"];

/** A compact matrix of what each role can do, opened from the members card. */
export function RolesPopover() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="What each role can do" className="text-muted-foreground">
          <InfoIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-0">
        <p className="border-b px-4 py-3 text-sm font-medium">What each role can do</p>
        <table className="w-full text-xs">
          <thead>
            <tr className="text-muted-foreground">
              <th className="px-4 py-2 text-left font-normal">
                <span className="sr-only">Permission</span>
              </th>
              {ROLES.map((role) => (
                <th key={role} scope="col" className="w-16 px-1 py-2 text-center font-medium">
                  {ROLE_LABEL[role]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROLE_CAPABILITIES.map((row) => (
              <tr key={row.label} className="border-t">
                <th scope="row" className="px-4 py-2 text-left font-normal">
                  {row.label}
                </th>
                {ROLES.map((role) => (
                  <td key={role} className="px-1 py-2 text-center">
                    {row.roles.includes(role) ? (
                      <CheckIcon className="mx-auto size-3.5 text-success" aria-label="Yes" />
                    ) : (
                      <MinusIcon className="mx-auto size-3.5 text-muted-foreground/40" aria-label="No" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </PopoverContent>
    </Popover>
  );
}
