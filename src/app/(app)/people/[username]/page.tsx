import type { Metadata } from "next";
import { ProfileView } from "./profile-view";

export async function generateMetadata({ params }: PageProps<"/people/[username]">): Promise<Metadata> {
  return { title: decodeURIComponent((await params).username) };
}

export default async function PersonPage({ params }: PageProps<"/people/[username]">) {
  return <ProfileView username={decodeURIComponent((await params).username)} />;
}
