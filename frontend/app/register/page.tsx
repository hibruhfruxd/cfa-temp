import type { Metadata } from "next";
import RegisterClient from "@/components/auth/RegisterClient";

export const metadata: Metadata = {
  title: "Create your workspace",
};

export default function RegisterPage() {
  return <RegisterClient />;
}
