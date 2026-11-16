import type { ReactNode } from "react";

const paths: Record<string, ReactNode> = {
  overview: <><rect x="3" y="3" width="7.5" height="7.5" rx="1.8" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8" /></>,
  forms: <><rect x="4" y="3" width="16" height="18" rx="2.4" /><line x1="9" y1="9" x2="15" y2="9" /><line x1="9" y1="13" x2="15" y2="13" /></>,
  eventTypes: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  availability: <><rect x="3.5" y="5" width="17" height="16" rx="2.4" /><line x1="8" y1="3" x2="8" y2="7.5" /><line x1="16" y1="3" x2="16" y2="7.5" /><line x1="3.5" y1="10.5" x2="20.5" y2="10.5" /></>,
  bookings: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.2" /><path d="M9 12.5l2.2 2.2L15.5 10" /></>,
  leads: <><circle cx="9" cy="8" r="3.4" /><path d="M3.5 20c.6-3.6 2.9-5.4 5.5-5.4s4.9 1.8 5.5 5.4" /><circle cx="17" cy="9" r="2.6" /><path d="M16 14.7c2.4.3 3.7 2 4 4.3" /></>,
  analytics: <><line x1="4" y1="20" x2="20" y2="20" /><rect x="6" y="12" width="3.4" height="6" rx="0.8" /><rect x="11" y="7.5" width="3.4" height="10.5" rx="0.8" /><rect x="16" y="4" width="3.4" height="14" rx="0.8" /></>,
  tracking: <><path d="M11 4 6.5 20M18 4l-4.5 16M4 9h16M3 15h16" /></>,
  integrations: <><rect x="7" y="7" width="10" height="10" rx="2" /><path d="M10 2.5v3M14 2.5v3M10 18.5v3M14 18.5v3M2.5 10h3M2.5 14h3M18.5 10h3M18.5 14h3" /></>,
  team: <><circle cx="9" cy="8.5" r="3.2" /><path d="M4 19.5c.5-3.2 2.5-4.8 5-4.8s4.5 1.6 5 4.8" /><circle cx="16.5" cy="9.5" r="2.4" /><path d="M15.5 14.8c2.3.3 3.5 1.9 3.8 4.2" /></>,
  billing: <><rect x="3" y="6" width="18" height="13" rx="2.2" /><line x1="3" y1="10" x2="21" y2="10" /><line x1="7" y1="14.5" x2="11" y2="14.5" /></>,
  clients: <><rect x="3" y="7" width="18" height="12" rx="2" /><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" /></>,
};

export default function Icon({ name, className = "w-[18px] h-[18px]", strokeWidth = 1.5 }: { name: string; className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name] ?? null}
    </svg>
  );
}
