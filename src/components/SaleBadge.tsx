export type SaleBadgeProps = {
  status: "expected" | "confirmed";
  className?: string;
};

export default function SaleBadge({ status, className }: SaleBadgeProps) {
  const base =
    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border";
  const variants: Record<string, string> = {
    expected: "border-amber-200 bg-amber-50 text-amber-700",
    confirmed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  };
  return (
    <span className={`${base} ${variants[status]} ${className ?? ""}`}>
      {status === "expected" ? "Expected" : "Confirmed"}
    </span>
  );
}
