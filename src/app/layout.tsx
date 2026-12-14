import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { cookies } from "next/headers";
import type { SessionUser } from "@/lib/types";
import { MOTION_BOOT_SCRIPT } from "@/lib/motion-boot";
import { Providers } from "./providers";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap", preload: false });

export const metadata: Metadata = {
  title: { default: "Project Planner", template: "%s · Project Planner" },
  description: "Plan projects, assign tasks and keep your team in sync.",
  applicationName: "Project Planner",
  appleWebApp: { capable: true, title: "Planner", statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/icons/icon.svg", type: "image/svg+xml" }, { url: "/icons/icon-192.png", sizes: "192x192" }],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfcfc" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1a1a" },
  ],
};

/** The signed-in user from the session cookie, read on the server so the client needn't ask. */
async function sessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  if (!store.has("pp_refresh")) return null;
  const raw = store.get("pp_user")?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const initialUser = await sessionUser();
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-svh font-sans">
        <Providers initialUser={initialUser}>{children}</Providers>
      </body>
    </html>
  );
}
