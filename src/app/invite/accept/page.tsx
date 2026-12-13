import type { Metadata } from "next";
import { AcceptInvitation } from "./accept-invitation";

export const metadata: Metadata = { title: "Project invitation" };

export default async function AcceptInvitationPage({ searchParams }: PageProps<"/invite/accept">) {
  const { token } = await searchParams;
  return <AcceptInvitation token={typeof token === "string" ? token : ""} />;
}
