export default function Logo({ className = "", markClass = "" }: { className?: string; markClass?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      <span
        aria-hidden="true"
        className={`block rounded-[7px] bg-ink ${markClass || "w-5 h-5"}`}
      />
      <span className="font-extrabold tracking-[-0.04em] text-[19px] leading-none text-ink">
        calforads
      </span>
    </span>
  );
}
