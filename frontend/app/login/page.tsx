import { Suspense } from "react";
import type { Metadata } from "next";
import LoginClient from "@/components/auth/LoginClient";

export const metadata: Metadata = {
  title: "Log in",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-app" />}>
      <LoginClient />
    </Suspense>
  );
}
