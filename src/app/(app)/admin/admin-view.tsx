"use client";

import { ShieldAlertIcon } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/app/states";
import { useAuth } from "@/components/auth-provider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminOverview } from "./admin-overview";
import { AdminProjects } from "./admin-projects";
import { AdminUsers } from "./admin-users";

export function AdminView() {
  const { user } = useAuth();
  const [tab, setTab] = useState("overview");

  if (user?.role !== "admin") {
    return <EmptyState icon={<ShieldAlertIcon />} title="Admins only" description="This page is only for administrators." />;
  }

  // Only the open tab mounts, so each tab fetches its data when first shown.
  return (
    <>
      <PageHeader title="Admin" description="Site-wide analytics, users and projects." />
      <Tabs value={tab} onValueChange={setTab} className="gap-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <AdminOverview />
        </TabsContent>
        <TabsContent value="users">
          <AdminUsers />
        </TabsContent>
        <TabsContent value="projects">
          <AdminProjects />
        </TabsContent>
      </Tabs>
    </>
  );
}
