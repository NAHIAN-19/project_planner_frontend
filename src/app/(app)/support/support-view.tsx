"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/app/page-header";
import { NewTicketDialog } from "@/components/support/new-ticket-dialog";
import { TicketList } from "@/components/support/ticket-list";
import { Button } from "@/components/ui/button";

export function SupportView() {
  const [creating, setCreating] = useState(false);
  const newButton = (
    <Button onClick={() => setCreating(true)}>
      <PlusIcon /> New request
    </Button>
  );
  return (
    <>
      <PageHeader title="Support" description="Questions about billing, your account or a problem. We reply here." actions={newButton} />
      <TicketList emptyAction={<Button variant="outline" onClick={() => setCreating(true)}>Contact support</Button>} />
      <NewTicketDialog open={creating} onOpenChange={setCreating} />
    </>
  );
}
