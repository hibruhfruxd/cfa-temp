import type { ReactNode } from "react";
import { Suspense } from "react";
import AppShell from "@/components/AppShell";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-app" />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
