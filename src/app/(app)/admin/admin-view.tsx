"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState, ListSkeleton } from "@/components/app/states";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminOverview } from "./admin-overview";

// Only the overview loads with the page; each other tab's code loads when it is first opened.
const tabLoading = () => <ListSkeleton />;
const AdminUsers = dynamic(() => import("./admin-users").then((m) => m.AdminUsers), { loading: tabLoading });
const AdminProjects = dynamic(() => import("./admin-projects").then((m) => m.AdminProjects), { loading: tabLoading });
const AdminPayments = dynamic(() => import("./admin-payments").then((m) => m.AdminPayments), { loading: tabLoading });
const AdminSupport = dynamic(() => import("./admin-support").then((m) => m.AdminSupport), { loading: tabLoading });

export function AdminView({ initialTab = "overview" }: { initialTab?: string }) {
  const { user } = useAuth();
  const [tab, setTab] = useState(initialTab);

  if (user?.role !== "admin") {
    return (
      <EmptyState
        illustration="locked"
        title="Admins only"
        description="This page is only for administrators."
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard">Back to dashboard</Link>
          </Button>
        }
      />
    );
  }

  // Only the open tab mounts, so each tab fetches its data when first shown.
  return (
    <>
      <PageHeader title="Admin" description="Site-wide analytics, users, projects, payments and support." />
      <Tabs value={tab} onValueChange={setTab} className="gap-6">
        <TabsList className="max-w-full justify-start overflow-x-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="support">Support</TabsTrigger>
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
        <TabsContent value="payments">
          <AdminPayments />
        </TabsContent>
        <TabsContent value="support">
          <AdminSupport />
        </TabsContent>
      </Tabs>
    </>
  );
}
