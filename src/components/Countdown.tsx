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

export type CountdownProps = {
  endDate: Date | string;
  label?: string;
  className?: string;
};

const CELLS = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hrs" },
  { key: "minutes", label: "Min" },
  { key: "seconds", label: "Sec" },
] as const;

export default function Countdown({ endDate, label, className }: CountdownProps) {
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

  // Render a same-shaped placeholder until the client sets the value, avoiding
  // hydration mismatches AND layout shift.
  if (!time) {
    return (
      <div
        className={`flex flex-wrap justify-center gap-2 text-center sm:gap-4 ${className ?? ""}`}
        aria-hidden="true"
      >
        {CELLS.map((c) => (
          <div
            key={c.key}
            className="min-w-[3.5rem] rounded-lg border border-zinc-200 bg-white px-3 py-2 sm:min-w-[4rem]"
          >
            <span className="block text-2xl font-mono font-bold text-transparent sm:text-3xl">
              00
            </span>
            <p className="text-xs uppercase tracking-wider text-zinc-400">
              {c.label}
            </p>
          </div>
        ))}
      </div>
    );
  }

  const finished =
    time.days === 0 &&
    time.hours === 0 &&
    time.minutes === 0 &&
    time.seconds === 0;

  const cells = [
    { value: time.days, label: "Days" },
    { value: time.hours, label: "Hrs" },
    { value: time.minutes, label: "Min" },
    { value: time.seconds, label: "Sec" },
  ];

  return (
    <div
      className={`flex flex-wrap justify-center gap-2 text-center sm:gap-4 ${className ?? ""}`}
      role="timer"
      aria-live="polite"
    >
      {cells.map((cell) => (
        <div
          key={cell.label}
          className="min-w-[3.5rem] rounded-lg border border-zinc-200 bg-white px-3 py-2 sm:min-w-[4rem]"
        >
          <span className="block text-2xl font-mono font-bold tabular-nums text-foreground sm:text-3xl">
            {String(cell.value).padStart(2, "0")}
          </span>
          <p className="text-xs uppercase tracking-wider text-zinc-500">
            {cell.label}
          </p>
        </div>
      ))}
      {finished && label ? (
        <p className="w-full text-sm font-medium text-zinc-500">{label}</p>
      ) : null}
    </div>
  );
}
