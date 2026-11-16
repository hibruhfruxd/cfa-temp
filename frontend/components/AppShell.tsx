"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import Logo from "./Logo";
import Icon from "./Icon";
import { clearSessionCookie } from "@/lib/auth";

const navGroups: { label: string | null; items: { name: string; icon: string; href: string; badge?: number }[] }[] = [
  { label: null, items: [{ name: "Overview", icon: "overview", href: "/app" }] },
  {
    label: "BUILD",
    items: [
      { name: "Forms", icon: "forms", href: "/app/forms" },
      { name: "Event types", icon: "eventTypes", href: "/app/event-types" },
      { name: "Availability", icon: "availability", href: "/app/availability" },
      { name: "Bookings", icon: "bookings", href: "/app/bookings", badge: 3 },
    ],
  },
  {
    label: "GROW",
    items: [
      { name: "Leads", icon: "leads", href: "/app/leads" },
      { name: "Analytics", icon: "analytics", href: "/app/analytics" },
      { name: "Conversion events", icon: "tracking", href: "/app/tracking" },
    ],
  },
  {
    label: "WORKSPACE",
    items: [
      { name: "Integrations", icon: "integrations", href: "/app/integrations" },
      { name: "Team", icon: "team", href: "/app/team" },
      { name: "Billing", icon: "billing", href: "/app/billing" },
      { name: "Clients", icon: "clients", href: "/app/agency/clients" },
    ],
  },
];

function isActive(pathname: string, href: string) {
  if (href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(href + "/");
}

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);

  const closeMenus = () => {
    setDrawerOpen(false);
    setUserMenuOpen(false);
    setWorkspaceOpen(false);
  };

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  function logout() {
    clearSessionCookie();
    router.push("/login");
  }

  const sidebar = (
    <aside className="flex h-full w-[236px] flex-col border-r border-line bg-surface">
      <div className="px-5 pt-5 pb-4">
        <Link href="/app" aria-label="Calforads home" onClick={closeMenus}>
          <Logo markClass="w-6 h-6 rounded-[7px]" />
        </Link>
      </div>

      <div className="px-3">
        <button
          className="flex w-full items-center justify-between rounded-[10px] border border-line bg-white px-3 py-2 text-[13px] font-semibold hover:border-inputline"
          aria-expanded={workspaceOpen}
          onClick={() => setWorkspaceOpen((v) => !v)}
        >
          Nexara Works
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-mut2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
        {workspaceOpen && (
          <div className="card absolute z-30 mt-1 w-[204px] p-1.5 shadow-pop">
            <div className="flex items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-semibold">
              Nexara Works
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 6" /></svg>
            </div>
            <button className="w-full rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-mut1 hover:bg-fill2" onClick={() => setWorkspaceOpen(false)}>
              + Create workspace
            </button>
          </div>
        )}
      </div>

      <nav className="mt-4 flex-1 overflow-y-auto px-3 pb-4" aria-label="Workspace navigation">
        {navGroups.map((group, gi) => (
          <div key={gi} className={gi > 0 ? "mt-5" : ""}>
            {group.label && <p className="label px-2.5 pb-1.5 text-[10px]">{group.label}</p>}
            <ul className="grid gap-0.5">
              {group.items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={`navlink ${isActive(pathname, item.href) ? "active" : ""}`} aria-current={isActive(pathname, item.href) ? "page" : undefined} onClick={closeMenus}>
                    <span className="text-mut1"><Icon name={item.icon} /></span>
                    {item.name}
                    {item.badge ? (
                      <span className="ml-auto rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold text-white">{item.badge}</span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-4">
        <div className="card p-4">
          <p className="text-[13px] font-bold">Growth plan</p>
          <p className="mt-2 text-[11px] font-medium text-mut2">Leads this month</p>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-fill" role="progressbar" aria-valuenow={847} aria-valuemin={0} aria-valuemax={2500} aria-label="Leads used this month">
            <div className="h-full rounded-full bg-ink" style={{ width: "34%" }} />
          </div>
          <p className="mt-1.5 text-[11px] font-medium text-mut2">847 / 2,500</p>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-app">
      {/* Desktop sidebar */}
      <div className="sticky top-0 hidden h-screen shrink-0 lg:block">{sidebar}</div>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <div className="absolute left-0 top-0 h-full shadow-pop">{sidebar}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-[62px] items-center gap-3 border-b border-line bg-surface px-4 sm:px-5">
          <button
            className="btn btn-outline btn-sm !px-2.5 lg:hidden"
            aria-label="Open navigation"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>

          <div className="relative min-w-0 flex-1 sm:max-w-md">
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mut3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></svg>
            <input
              type="search"
              placeholder="Search leads, forms, bookings..."
              aria-label="Search leads, forms and bookings"
              className="h-10 w-full rounded-[10px] border border-transparent bg-fill2 pl-10 pr-4 text-[13px] placeholder:text-mut4 focus:border-ink focus:bg-white focus:outline-none"
            />
          </div>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <span className="badge badge-green hidden sm:inline-flex">Meta connected</span>
            <div className="relative">
              <button
                className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white"
                aria-label="Account menu"
                aria-expanded={userMenuOpen}
                onClick={() => setUserMenuOpen((v) => !v)}
              >
                AB
              </button>
              {userMenuOpen && (
                <div className="card absolute right-0 z-30 mt-2 w-44 p-1.5 shadow-pop">
                  <Link href="/app/settings" className="block rounded-lg px-2.5 py-2 text-[13px] font-medium hover:bg-fill2" onClick={closeMenus}>Settings</Link>
                  <button className="block w-full rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-redtx hover:bg-redbg/50" onClick={logout}>Log out</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-7 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
