"use client";

import { useQueryClient } from "@tanstack/react-query";
import { LayersIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { useUnreadNotifications } from "@/hooks/use-unread-notifications";
import { ROUTE_PREFETCH } from "@/lib/queries";
import { ACCOUNT_NAV, ADMIN_NAV, isActive, WORKSPACE_NAV, type NavItem } from "./nav";
import { UserMenu } from "./user-menu";

function NavGroup({ label, items, badges }: { label: string; items: NavItem[]; badges?: Record<string, number> }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const queryClient = useQueryClient();
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton asChild isActive={isActive(pathname, item.href)} tooltip={item.label}>
                <Link
                  href={item.href}
                  onClick={() => setOpenMobile(false)}
                  onPointerEnter={() => ROUTE_PREFETCH[item.href]?.(queryClient)}
                  onFocus={() => ROUTE_PREFETCH[item.href]?.(queryClient)}
                >
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
              {!!badges?.[item.href] && (
                <SidebarMenuBadge className="tabular-nums">{badges[item.href]! > 99 ? "99+" : badges[item.href]}</SidebarMenuBadge>
              )}
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function AppSidebar() {
  const { user } = useAuth();
  const unread = useUnreadNotifications();

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/dashboard">
                <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                  <LayersIcon className="size-4" />
                </span>
                <span className="font-semibold tracking-tight">Project Planner</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavGroup label="Workspace" items={WORKSPACE_NAV} />
        <NavGroup label="Account" items={ACCOUNT_NAV} badges={{ "/notifications": unread.data?.count ?? 0 }} />
        {user?.role === "admin" && <NavGroup label="Manage" items={[ADMIN_NAV]} />}
      </SidebarContent>
      <SidebarFooter>
        <UserMenu />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
