import type { Metadata } from "next";
import type { OtpPurpose } from "@/lib/types";
import { VerifyForm } from "./verify-form";

export const metadata: Metadata = { title: "Enter your code" };

const PURPOSES: OtpPurpose[] = ["REGISTRATION", "PASSWORD_RESET", "EMAIL_CHANGE"];

export default async function VerifyPage({ searchParams }: PageProps<"/verify">) {
  const { email, purpose } = await searchParams;
  const safePurpose = PURPOSES.find((p) => p === purpose) ?? "REGISTRATION";
  return <VerifyForm initialEmail={typeof email === "string" ? email : ""} purpose={safePurpose} />;
}
