"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type TimeParts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function getRemaining(endDate: Date): TimeParts {
  const now = new Date();
  const diff = endDate.getTime() - now.getTime();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, minutes, seconds };
}

export type CountdownRingProps = {
  endDate: Date | string;
  label?: string;
  className?: string;
};

export default function CountdownRing({
  endDate,
  label,
  className,
}: CountdownRingProps) {
  const target = useMemo(
    () => (typeof endDate === "string" ? new Date(endDate) : endDate),
    [endDate]
  );
  const [time, setTime] = useState<TimeParts | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const init = setTimeout(() => setTime(getRemaining(target)), 0);
    intervalRef.current = setInterval(() => setTime(getRemaining(target)), 1000);
    return () => {
      clearTimeout(init);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [target]);

  const placeholder = (
    <div
      className={`rounded-2xl border border-zinc-200 bg-zinc-50 p-6 flex flex-col items-center justify-center ${className ?? ""}`}
    >
      <svg className="w-24 h-24 mb-3 text-zinc-200" viewBox="0 0 60 60">
        <circle cx="30" cy="30" r="26" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="163" strokeDashoffset="90" />
      </svg>
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="min-w-12 rounded-lg border border-zinc-20 px-3 py-2 text-center"
          >
            <span className="block text-2xl font-mono font-bold text-zinc-400">
              00
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  if (!time) return placeholder;

  const maxDays = 45;
  const progress = Math.min(Math.max((maxDays - time.days) / maxDays, 0), 1);
  const circumference = 2 * Math.PI * 24;
  const offset = circumference * (1 - progress);

  const finished =
    time.days === 0 &&
    time.hours === 0 &&
    time.minutes === 0 &&
    time.seconds === 0;

  const cells = [
    { v: time.days, l: "D" },
    { v: time.hours, l: "H" },
    { v: time.minutes, l: "M" },
    { v: time.seconds, l: "S" },
  ];

  return (
    <div
      className={`relative rounded-2xl p-4 sm:p-6 ${className ?? ""}`}
    >
      <div className="flex items-center justify-center">
        <svg className="w-50 h-50" viewBox="0 0 60 60">
          <circle cx="30" cy="30" r="24" fill="none" stroke="#e5e7eb" strokeWidth="6" />
          <circle
            cx="30"
            cy="30"
            r="24"
            fill="none"
            stroke="#ff6b35"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <div className="flex gap-1">
            {cells.map((c, i) => (
              <div key={i} className="text-center">
                <span className="block text-xl font-mono font-bold tabular-nums text-foreground">
                  {String(c.v).padStart(2, "0")}
                </span>
                <p className="text-[10px] uppercase tracking-wider text-black">
                  {c.l}
                </p>
              </div>
            ))}
          </div>
          {finished && label ? (
            <p className="mt-1 text-xs font-medium text-zinc-500">{label}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
