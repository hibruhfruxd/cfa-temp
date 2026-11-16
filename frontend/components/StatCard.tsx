export default function StatCard({
  label,
  value,
  sub,
  tone = "default",
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "default" | "green" | "amber" | "red";
}) {
  const valueColor =
    tone === "green" ? "text-greentx" : tone === "amber" ? "text-amberx" : tone === "red" ? "text-redtx" : "text-ink";
  return (
    <div className="card p-5">
      <p className="text-[12px] font-medium text-mut2">{label}</p>
      <p className={`mt-1.5 text-[28px] leading-8 font-extrabold tracking-[-0.03em] ${valueColor}`}>
        {value}
      </p>
      {sub ? (
        <p className="mt-1.5 text-[12px] font-semibold text-greentx">{sub}</p>
      ) : null}
    </div>
  );
}
