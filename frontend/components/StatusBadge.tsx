const tones: Record<string, string> = {
  Qualified: "badge-green",
  Confirmed: "badge-green",
  Sent: "badge-green",
  Fired: "badge-green",
  Verified: "badge-green",
  Delivered: "badge-green",
  Connected: "badge-green",
  Paid: "badge-green",
  Active: "badge-green",
  Published: "badge-green",
  Disqualified: "badge-amber",
  Pending: "badge-amber",
  Warning: "badge-amber",
  "Not fired": "badge-amber",
  Invited: "badge-amber",
  Draft: "badge-gray",
  Review: "badge-indigo",
  Error: "badge-red",
  Failed: "badge-red",
  "Coming soon": "badge-gray",
  Archived: "badge-gray",
  "Meet link sent": "badge-gray",
};

export default function StatusBadge({ status }: { status: string }) {
  const tone = tones[status] ?? "badge-gray";
  return <span className={`badge ${tone}`}>{status}</span>;
}
