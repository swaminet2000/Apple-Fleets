"use client";

import React, { useState } from "react";
import {
  TIMELINE_CONFIG,
  TimelinePeriod,
  TimelineSelector,
} from "./TimelineSelector";

interface MetricCardProps {
  title: string;
  subtitle: string;
  value: string | number;
  badge?: string;
  accent?: "orange" | "emerald" | "dark";
  variant?: "default" | "wave";
  unitLabel?: string;
  legendLabels?: [string, string, string];
  showTicks?: boolean;
  tickRatio?: number;
}

const WAVE_SERIES = [
  [
    32, 46, 52, 48, 58, 72, 68, 82, 76, 86, 68, 64, 70, 58, 46, 36, 48, 54,
    60, 68, 76, 72, 80, 68, 84, 78, 74, 72, 74, 62, 42, 34, 40, 48, 66, 72,
    78, 84, 76, 72, 68, 74, 62, 54, 48, 42, 52, 60,
  ],
  [
    40, 54, 62, 58, 64, 78, 70, 62, 54, 48, 58, 66, 74, 82, 76, 68, 60, 52,
    46, 54, 66, 74, 84, 88, 78, 70, 64, 58, 68, 76, 80, 72, 64, 54, 48, 60,
    70, 76, 82, 74, 66, 58, 52, 62, 70, 64, 56, 48,
  ],
  [
    28, 38, 44, 52, 60, 68, 74, 70, 62, 54, 48, 56, 66, 78, 84, 80, 72, 64,
    58, 66, 74, 82, 76, 70, 64, 56, 48, 58, 68, 76, 84, 88, 78, 70, 62, 54,
    66, 74, 80, 72, 64, 56, 48, 58, 66, 60, 52, 44,
  ],
];

export function CommandSummaryStrip({
  cards,
  leftSlot,
  hideTimeline = false,
}: {
  cards: [MetricCardProps, MetricCardProps, MetricCardProps];
  leftSlot?: React.ReactNode;
  hideTimeline?: boolean;
}) {
  const [period, setPeriod] = useState<TimelinePeriod>("Today");
  const cfg = TIMELINE_CONFIG[period];

  const scaleValue = (val: string | number) => {
    if (period === "Today") return val;
    if (typeof val === "number") {
      return val > 10 ? Math.round(val * cfg.multiplier) : val;
    }
    if (val.startsWith("₹")) {
      const numeric = Number(val.replace(/[^0-9.]/g, ""));
      if (!Number.isNaN(numeric) && numeric > 0) {
        return new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 0,
        }).format(Math.round(numeric * cfg.multiplier));
      }
    }
    return val;
  };

  return (
    <div className="space-y-2.5 mb-4">
      {!hideTimeline && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {leftSlot ?? (
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A8E8C]">
              Card Timeline · {cfg.subtitle}
            </span>
          )}
          <TimelineSelector value={period} onChange={setPeriod} />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {cards.map((c, idx) => {
          const bars = WAVE_SERIES[idx % WAVE_SERIES.length];
          const peakIdx = idx === 0 ? 23 : idx === 1 ? 28 : 35;
          return (
            <div
              key={c.title}
              className="rounded-2xl px-4 py-3 flex flex-col justify-between shadow-xs border bg-[#FFFFFF] text-[#141514] border-[#E6E8E7]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="text-xs font-semibold text-[#141514] truncate">
                    {c.title}
                  </h4>
                  <p className="text-[9px] uppercase tracking-wider text-[#8A8E8C] truncate">
                    {c.subtitle} · {period}
                  </p>
                </div>
                {c.badge ? (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0 ${
                      c.accent === "orange"
                        ? "bg-orange-50 text-[#FF5A26]"
                        : c.accent === "emerald"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-[#F4F5F4] text-[#141514]"
                    }`}
                  >
                    {c.badge}
                  </span>
                ) : (
                  <span className="w-6 h-6 rounded-lg bg-[#F4F5F4] text-[#8A8E8C] flex items-center justify-center text-[10px] font-bold shrink-0">
                    ⤢
                  </span>
                )}
              </div>

              <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-light text-[#141514] tabular-nums leading-none">
                    {scaleValue(c.value)}
                  </span>
                  {c.unitLabel && (
                    <span className="text-[10px] text-[#8A8E8C]">{c.unitLabel}</span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[9px] font-medium text-[#8A8E8C]">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-1.5 h-[2px] bg-[#141514]" />{" "}
                    {c.legendLabels?.[0] || "Base"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-1.5 h-[2px] bg-[#FF5A26]" />{" "}
                    {c.legendLabels?.[1] || "Peak"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-1.5 h-[2px] bg-[#10B981]" />{" "}
                    {c.legendLabels?.[2] || "Avg"}
                  </span>
                </div>
              </div>

              <div className="mt-2 space-y-1">
                <div className="h-8 flex items-end justify-between gap-[2px]">
                  {bars.map((h, i) => {
                    const color =
                      i >= 36
                        ? "#E6E8E7"
                        : i >= 18 && i <= 25
                        ? "#10B981"
                        : i === 2 || i === 10 || i === 16 || i === 29 || i === peakIdx
                        ? "#FF5A26"
                        : "#141514";
                    return (
                      <div
                        key={i}
                        className="relative flex-1 flex flex-col items-center h-full justify-end"
                      >
                        {i === peakIdx && (
                          <span className="text-[7px] text-[#FF5A26] leading-none mb-[1px]">
                            ▼
                          </span>
                        )}
                        <div
                          className="w-[2px] rounded-full"
                          style={{ height: `${h}%`, backgroundColor: color }}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between text-[8.5px] text-[#8A8E8C] tabular-nums">
                  {cfg.axis.map((lbl) => (
                    <span key={lbl}>{lbl}</span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
