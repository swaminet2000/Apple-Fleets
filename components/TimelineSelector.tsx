"use client";

import React from "react";

export type TimelinePeriod =
  | "Today"
  | "Week"
  | "Month"
  | "3 Months"
  | "6 Months"
  | "1 Year";

export const TIMELINE_PERIODS: TimelinePeriod[] = [
  "Today",
  "Week",
  "Month",
  "3 Months",
  "6 Months",
  "1 Year",
];

export const TIMELINE_CONFIG: Record<
  TimelinePeriod,
  { multiplier: number; axis: string[]; subtitle: string }
> = {
  Today: {
    multiplier: 1,
    axis: ["00:00", "06:00", "12:00", "18:00", "24:00"],
    subtitle: "Last 24 hours",
  },
  Week: {
    multiplier: 6.4,
    axis: ["Mon", "Wed", "Fri", "Sat", "Sun"],
    subtitle: "Last 7 days",
  },
  Month: {
    multiplier: 26,
    axis: ["Week 1", "Week 2", "Week 3", "Week 4"],
    subtitle: "Last 30 days",
  },
  "3 Months": {
    multiplier: 78,
    axis: ["Month 1", "Month 2", "Month 3"],
    subtitle: "Quarter view",
  },
  "6 Months": {
    multiplier: 155,
    axis: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    subtitle: "Half-year view",
  },
  "1 Year": {
    multiplier: 312,
    axis: ["Jan", "Apr", "Jul", "Oct", "Dec"],
    subtitle: "Annual 2026",
  },
};

export function TimelineSelector({
  value,
  onChange,
}: {
  value: TimelinePeriod;
  onChange: (period: TimelinePeriod) => void;
}) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#FFFFFF] border border-[#E6E8E7] shadow-xs">
      {TIMELINE_PERIODS.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onChange(p)}
          className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold transition cursor-pointer ${
            value === p
              ? "bg-[#141514] text-[#FFFFFF] shadow-xs"
              : "text-[#8A8E8C] hover:text-[#141514] hover:bg-[#F4F5F4]"
          }`}
        >
          {p}
        </button>
      ))}
    </div>
  );
}
