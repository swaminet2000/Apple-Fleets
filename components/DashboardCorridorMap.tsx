"use client";

import React, { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";

export const ROUTE_COLORS: Record<
  string,
  { stroke: string; badgeBg: string; badgeText: string; lightBg: string; border: string; name: string }
> = {
  "MH-01-AT-1024": {
    stroke: "#43AEAA",
    badgeBg: "bg-[#E4EEEE]",
    badgeText: "text-[#0F766E]",
    lightBg: "bg-[#F0FDFA]",
    border: "border-[#43AEAA]",
    name: "Mumbai → Pune",
  },
  "DL-01-AT-2045": {
    stroke: "#6366F1",
    badgeBg: "bg-indigo-50",
    badgeText: "text-indigo-700",
    lightBg: "bg-indigo-50/60",
    border: "border-indigo-400",
    name: "Delhi → Jaipur",
  },
  "TS-09-AT-6033": {
    stroke: "#F59E0B",
    badgeBg: "bg-amber-50",
    badgeText: "text-amber-700",
    lightBg: "bg-amber-50/60",
    border: "border-amber-400",
    name: "Bengaluru → Hyderabad",
  },
  "KA-01-AT-3099": {
    stroke: "#F43F5E",
    badgeBg: "bg-rose-50",
    badgeText: "text-rose-700",
    lightBg: "bg-rose-50/60",
    border: "border-rose-400",
    name: "Bengaluru → Chennai",
  },
};

const INDIA_ROUTES: Record<
  string,
  {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    cx: number;
    cy: number;
    originLabel: string;
    destLabel: string;
    originPos: [number, number];
    destPos: [number, number];
  }
> = {
  "DL-01-AT-2045": {
    x1: 218,
    y1: 92,
    x2: 174,
    y2: 132,
    cx: 192,
    cy: 108,
    originLabel: "Delhi",
    destLabel: "Jaipur",
    originPos: [228, 90],
    destPos: [132, 136],
  },
  "MH-01-AT-1024": {
    x1: 130,
    y1: 222,
    x2: 162,
    y2: 242,
    cx: 148,
    cy: 228,
    originLabel: "Mumbai",
    destLabel: "Pune",
    originPos: [80, 224],
    destPos: [171, 246],
  },
  "TS-09-AT-6033": {
    x1: 204,
    y1: 306,
    x2: 226,
    y2: 248,
    cx: 210,
    cy: 276,
    originLabel: "Bengaluru",
    destLabel: "Hyderabad",
    originPos: [142, 312],
    destPos: [235, 250],
  },
  "KA-01-AT-3099": {
    x1: 204,
    y1: 306,
    x2: 266,
    y2: 308,
    cx: 235,
    cy: 318,
    originLabel: "Bengaluru",
    destLabel: "Chennai",
    originPos: [142, 312],
    destPos: [274, 312],
  },
};

interface DashboardCorridorMapProps {
  highlightedBus: string;
  onSelectBus: (busNumber: string) => void;
  onOpenFullTravels: () => void;
}

export default function DashboardCorridorMap({
  highlightedBus,
  onSelectBus,
  onOpenFullTravels,
}: DashboardCorridorMapProps) {
  const { liveTracking, advanceBusTracking } = useAppStore();
  const [viewMode, setViewMode] = useState<"corridor" | "google">("corridor");
  const [dashTick, setDashTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setDashTick((t) => (t + 1) % 1000), 80);
    return () => clearInterval(id);
  }, []);

  const activeBus =
    liveTracking.find((b) => b.busNumber === highlightedBus) || liveTracking[0];
  const activePalette =
    ROUTE_COLORS[activeBus?.busNumber || "MH-01-AT-1024"] ||
    ROUTE_COLORS["MH-01-AT-1024"];

  const cleanOrigin = activeBus ? activeBus.origin.split("(")[0].trim() : "Mumbai";
  const cleanDest = activeBus ? activeBus.destination.split("(")[0].trim() : "Pune";
  const googleEmbedUrl = `https://maps.google.com/maps?saddr=${encodeURIComponent(
    `${cleanOrigin}, India`
  )}&daddr=${encodeURIComponent(`${cleanDest}, India`)}&output=embed`;

  return (
    <div className="bg-[#FFFFFF] rounded-3xl border border-[#43AEAA]/25 shadow-sm overflow-hidden">
      {/* Top Header */}
      <div className="p-5 border-b border-[#1B3B3A]/10 bg-gradient-to-r from-[#F0FDFA] via-[#EEF2FF]/60 to-[#FFF1F2]/60 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#43AEAA] animate-ping" />
            <h3 className="text-lg font-bold text-[#1B3B3A]">
              Live Pan-India Bus Tracking — Multi-Color Active Routes
            </h3>
          </div>
          <p className="text-xs text-[#1B3B3A]/65 mt-0.5">
            Every travelling vehicle is plotted in its own route color. Switch between the All-India Corridor Map and live Google Maps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full bg-[#FFFFFF] border border-[#1B3B3A]/15 p-1">
            <button
              type="button"
              onClick={() => setViewMode("corridor")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                viewMode === "corridor"
                  ? "bg-[#43AEAA] text-[#FFFFFF]"
                  : "text-[#1B3B3A]/70 hover:text-[#1B3B3A]"
              }`}
            >
              All-India Multi-Route Map
            </button>
            <button
              type="button"
              onClick={() => setViewMode("google")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                viewMode === "google"
                  ? "bg-[#43AEAA] text-[#FFFFFF]"
                  : "text-[#1B3B3A]/70 hover:text-[#1B3B3A]"
              }`}
            >
              Google Maps Live
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenFullTravels}
            className="px-4 py-2 rounded-full bg-[#E4EEEE] hover:bg-[#89ECE8]/50 text-[#1B3B3A] text-xs font-semibold transition cursor-pointer"
          >
            Driver Connect &amp; Details →
          </button>
        </div>
      </div>

      {/* Main Split: Left Vertical Vehicle List + Right Creative Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Vertical List */}
        <div className="lg:col-span-5 p-4 space-y-2.5 border-b lg:border-b-0 lg:border-r border-[#1B3B3A]/10 bg-[#FFFFFF]">
          {liveTracking.map((bus) => {
            const palette =
              ROUTE_COLORS[bus.busNumber] || ROUTE_COLORS["MH-01-AT-1024"];
            const isSelected = activeBus?.busNumber === bus.busNumber;
            return (
              <div
                key={bus.busNumber}
                onClick={() => onSelectBus(bus.busNumber)}
                className={`p-3.5 rounded-2xl border transition cursor-pointer ${
                  isSelected
                    ? `${palette.lightBg} ${palette.border} shadow-sm`
                    : "bg-[#FFFFFF] border-[#1B3B3A]/10 hover:bg-[#F8FAFA]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0 ring-2 ring-white shadow-xs"
                      style={{ backgroundColor: palette.stroke }}
                    />
                    <span className="font-bold text-xs text-[#1B3B3A]">
                      {bus.busNumber}
                    </span>
                    <span className="text-xs font-semibold text-[#1B3B3A]/75">
                      ({bus.route})
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${palette.badgeBg} ${palette.badgeText}`}
                  >
                    {bus.status === "Moving" ? `${bus.speedKmh} km/h` : bus.status}
                  </span>
                </div>

                <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#1B3B3A]/65">
                  <span>
                    Now: <strong>{bus.currentCity}</strong> · Driver: {bus.driverName}
                  </span>
                  <span className="font-bold" style={{ color: palette.stroke }}>
                    {bus.progressPercent}%
                  </span>
                </div>

                <div className="w-full h-1.5 rounded-full bg-[#F0F0F0] mt-2 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${bus.progressPercent}%`,
                      backgroundColor: palette.stroke,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Map Panel */}
        <div className="lg:col-span-7 flex flex-col bg-[#F8FCFC]">
          {viewMode === "google" && activeBus ? (
            <div className="w-full h-[360px] bg-[#E4EEEE]">
              <iframe
                key={`${activeBus.busNumber}-${activeBus.lat}`}
                title={`Google Map ${activeBus.busNumber}`}
                src={googleEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
              />
            </div>
          ) : (
            <div className="relative w-full h-[360px] bg-gradient-to-br from-[#F4FBFB] via-[#FFFFFF] to-[#EEF2FF]/60 overflow-hidden">
              <svg viewBox="0 0 460 365" className="w-full h-full">
                <defs>
                  <pattern id="corridorGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E4EEEE" strokeWidth="0.7" />
                  </pattern>
                  <radialGradient id="indiaGlow" cx="50%" cy="50%" r="55%">
                    <stop offset="0%" stopColor="#89ECE8" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <rect width="460" height="365" fill="url(#corridorGrid)" />
                <circle cx="220" cy="185" r="165" fill="url(#indiaGlow)" />

                {/* Detailed India Map Silhouette */}
                <path
                  d="M210,16 L232,20 L248,38 L242,56 L262,72 L292,82 L322,96 L354,96 L378,108 L368,128 L385,144 L362,162 L346,154 L334,174 L340,192 L318,214 L298,238 L280,264 L270,298 L266,326 L238,348 L216,356 L196,342 L182,316 L168,284 L148,252 L130,224 L122,196 L100,188 L88,166 L108,150 L122,134 L140,116 L168,94 L184,72 L182,48 L196,28 Z"
                  fill="#FFFFFF"
                  stroke="#43AEAA"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                />

                {/* Subtle Secondary National Highway Backbone */}
                <path
                  d="M218,92 L174,132 L130,222 L162,242 L204,306 L266,308"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="1.2"
                  strokeDasharray="3 4"
                />
                <path
                  d="M218,92 L226,248 L266,308"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="1.2"
                  strokeDasharray="3 4"
                />

                {/* All 4 Colored Live Vehicle Routes */}
                {liveTracking.map((bus) => {
                  const p = INDIA_ROUTES[bus.busNumber];
                  const palette =
                    ROUTE_COLORS[bus.busNumber] || ROUTE_COLORS["MH-01-AT-1024"];
                  if (!p) return null;
                  const isSelected = activeBus?.busNumber === bus.busNumber;
                  const t = bus.progressPercent / 100;
                  const bx =
                    (1 - t) * (1 - t) * p.x1 + 2 * (1 - t) * t * p.cx + t * t * p.x2;
                  const by =
                    (1 - t) * (1 - t) * p.y1 + 2 * (1 - t) * t * p.cy + t * t * p.y2;

                  return (
                    <g
                      key={bus.busNumber}
                      onClick={() => onSelectBus(bus.busNumber)}
                      className="cursor-pointer"
                    >
                      {/* Soft Halo Route */}
                      <path
                        d={`M ${p.x1} ${p.y1} Q ${p.cx} ${p.cy} ${p.x2} ${p.y2}`}
                        fill="none"
                        stroke={palette.stroke}
                        strokeWidth={isSelected ? 8 : 5}
                        strokeOpacity={isSelected ? 0.22 : 0.1}
                        strokeLinecap="round"
                      />
                      {/* Animated Dashed Route */}
                      <path
                        d={`M ${p.x1} ${p.y1} Q ${p.cx} ${p.cy} ${p.x2} ${p.y2}`}
                        fill="none"
                        stroke={palette.stroke}
                        strokeWidth={isSelected ? 3.5 : 2.2}
                        strokeDasharray="6 4"
                        strokeDashoffset={-dashTick * 0.6}
                        strokeLinecap="round"
                      />

                      {/* Origin & Destination Nodes */}
                      <circle cx={p.x1} cy={p.y1} r="4" fill="#FFFFFF" stroke={palette.stroke} strokeWidth="2.2" />
                      <text x={p.originPos[0]} y={p.originPos[1]} fontSize="10" fontWeight="700" fill="#1B3B3A">
                        {p.originLabel}
                      </text>
                      <circle cx={p.x2} cy={p.y2} r="4" fill="#FFFFFF" stroke={palette.stroke} strokeWidth="2.2" />
                      <text x={p.destPos[0]} y={p.destPos[1]} fontSize="10" fontWeight="700" fill="#1B3B3A">
                        {p.destLabel}
                      </text>

                      {/* Live Pulsing Bus Beacon */}
                      <circle
                        cx={bx}
                        cy={by}
                        r={isSelected ? 13 : 9}
                        fill={palette.stroke}
                        fillOpacity="0.24"
                      />
                      <circle
                        cx={bx}
                        cy={by}
                        r={isSelected ? 6.5 : 4.5}
                        fill={palette.stroke}
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />

                      {/* Floating Pill Badge for Selected Bus */}
                      {isSelected && (
                        <g transform={`translate(${Math.min(325, bx + 12)}, ${Math.max(18, by - 16)})`}>
                          <rect
                            width="112"
                            height="32"
                            rx="8"
                            fill="#FFFFFF"
                            stroke={palette.stroke}
                            strokeWidth="1.5"
                          />
                          <text x="8" y="13" fontSize="9.5" fontWeight="800" fill="#1B3B3A">
                            {bus.busNumber}
                          </text>
                          <text x="8" y="25" fontSize="8.5" fontWeight="600" fill={palette.stroke}>
                            {bus.currentCity} · {bus.speedKmh} km/h
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          {/* Clean Bottom HUD & Multi-Color Legend (Zero Overlap) */}
          {activeBus && (
            <div className="p-3.5 border-t border-[#1B3B3A]/10 bg-[#FFFFFF] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`px-2.5 py-1 rounded-full font-bold ${activePalette.badgeBg} ${activePalette.badgeText}`}
                >
                  {activeBus.busNumber} · {activeBus.route}
                </span>
                <span className="text-[#1B3B3A]/70">
                  ETA: <strong className="text-[#1B3B3A]">{activeBus.eta}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`tel:${activeBus.driverPhone.replace(/\s+/g, "")}`}
                  className="px-3 py-1.5 rounded-full bg-[#E4EEEE] hover:bg-[#89ECE8]/50 text-[#1B3B3A] font-semibold transition"
                >
                  Call {activeBus.driverName.split(" ")[0]}
                </a>
                <button
                  type="button"
                  onClick={() => advanceBusTracking(activeBus.busNumber)}
                  className="px-3 py-1.5 rounded-full bg-[#43AEAA] hover:bg-[#389793] text-[#FFFFFF] font-semibold cursor-pointer transition"
                >
                  Simulate GPS (+12%)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
