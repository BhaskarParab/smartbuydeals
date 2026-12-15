"use client";

export type PriceSparklineProps = {
  points?: number[];
  label?: string;
  className?: string;
};

export default function PriceSparkline({
  points,
  label,
  className,
}: PriceSparklineProps) {
  const data = points ?? [30, 45, 38, 52, 40, 55, 48, 50, 42, 58];
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const pts = data.map((v, i) => ({
    x: (i / (data.length - 1)) * 100,
    y: 100 - ((v - min) / range) * 100,
  }));

  return (
    <div
      className={`relative h-16 w-full md:w-150 md:shrink-0 lg:w-full flex items-end gap-1 ${className ?? ""}`}
    >
      <svg className="h-12 w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <polyline
          points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
          fill="none"
          stroke="#ff6b35"
          strokeWidth="2"
        />
        {pts.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={i === pts.length - 1 ? 2 : 1.5}
            fill="#ff6b35"
          />
        ))}
      </svg>
      <div className="absolute -bottom-5 left-0 text-[10px] text-zinc-400">
        ₹~{min}
      </div>
      <div className="absolute -bottom-5 right-0 text-[10px] font-semibold text-foreground">
        ₹~{max}
      </div>
      <div className="absolute bottom-0 right-0 mt-1 text-[10px] text-zinc-500 text-right">
        {label ?? "Price trend"}
      </div>
      <div className="absolute bottom-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-accent shadow-sm" />
    </div>
  );
}
