import {
  BellIcon,
  CreditCardIcon,
  FolderKanbanIcon,
  LayoutDashboardIcon,
  LifeBuoyIcon,
  ListChecksIcon,
  SettingsIcon,
  ShieldIcon,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const WORKSPACE_NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
  { href: "/projects", label: "Projects", icon: FolderKanbanIcon },
  { href: "/tasks", label: "Tasks", icon: ListChecksIcon },
];

export const ACCOUNT_NAV: NavItem[] = [
  { href: "/notifications", label: "Notifications", icon: BellIcon },
  { href: "/billing", label: "Billing", icon: CreditCardIcon },
  { href: "/support", label: "Support", icon: LifeBuoyIcon },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

export const ADMIN_NAV: NavItem = { href: "/admin", label: "Admin", icon: ShieldIcon };

export const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);
