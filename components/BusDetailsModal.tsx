"use client";

import React, { useEffect, useState } from "react";
import { formatINR, useAppStore } from "@/lib/store";
import { BusVehicle } from "@/lib/types";
import { CloseIcon, MessageCircleIcon } from "./Icons";

export function getBusImage(type: BusVehicle["type"]) {
  switch (type) {
    case "Volvo Multi-Axle":
      return "/vehicles/volvo-multi-axle.jpg";
    case "AC Sleeper":
      return "/vehicles/ac-sleeper.jpg";
    case "AC Seater":
      return "/vehicles/ac-seater.jpg";
    case "Non-AC Sleeper":
    default:
      return "/vehicles/non-ac-sleeper.jpg";
  }
}

interface BusDetailsModalProps {
  busNumber: string | null;
  onClose: () => void;
  onOpenMaintenance?: () => void;
  onOpenFuel?: () => void;
}

export default function BusDetailsModal({
  busNumber,
  onClose,
  onOpenMaintenance,
  onOpenFuel,
}: BusDetailsModalProps) {
  const {
    buses,
    routes,
    liveTracking,
    bookings,
    staff,
    petrolLogs,
    maintenance,
    repairs,
    accidents,
    customerCareChats,
    sendCustomerCareMessage,
  } = useAppStore();

  const matchedTrack = liveTracking.find((t) => t.busNumber === busNumber);
  const matchedRoute = routes.find((r) => r.busNumber === busNumber);
  const [liveSeconds, setLiveSeconds] = useState(0);
  const [chatInput, setChatInput] = useState("");
  const [activeTab, setActiveTab] = useState<"driver" | "history">("driver");

  useEffect(() => {
    setLiveSeconds(0);
    if (!busNumber || matchedTrack?.status !== "Moving") return;
    const id = setInterval(() => {
      setLiveSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [busNumber, matchedTrack?.status]);

  if (!busNumber) return null;
  const matchedBooking = bookings.find((b) => b.busNumber === busNumber);
  const selectedBus: BusVehicle = buses.find((b) => b.busNumber === busNumber) || {
    busNumber,
    model: "Volvo 9600 Multi-Axle",
    type: "Volvo Multi-Axle",
    capacity: matchedBooking?.totalSeats ?? 44,
    depotCity: "Chalisgaon",
    assignedDriver: matchedTrack?.driverName || matchedRoute?.driverName || "Fleet Driver",
    status: "Active",
    purchaseDate: "2023-04-12",
    purchasePrice: 9800000,
    odometerKm: 142500,
  };

  const totalSeats = matchedBooking?.totalSeats ?? selectedBus.capacity;
  const bookedSeats = matchedBooking?.bookedSeats ?? 0;
  const emptySeats = Math.max(0, totalSeats - bookedSeats);
  const tripDistanceKm = matchedRoute?.distanceKm ?? 650;
  const liveTripKm = matchedTrack
    ? (tripDistanceKm * matchedTrack.progressPercent) / 100 +
      (matchedTrack.status === "Moving"
        ? (matchedTrack.speedKmh / 3600) * liveSeconds
        : 0)
    : 0;
  const liveOdometerKm = selectedBus.odometerKm + liveTripKm;
  const isMoving = matchedTrack?.status === "Moving";
  const liveSpeedKmh =
    isMoving && matchedTrack
      ? Math.max(40, matchedTrack.speedKmh + ((liveSeconds % 3) - 1) * 2)
      : 0;
  const gearInfo = !isMoving
    ? "N (Neutral)"
    : liveSpeedKmh >= 75
    ? "6th Gear (OD)"
    : liveSpeedKmh >= 55
    ? "5th Gear"
    : "4th Gear";
  const engineRpm = !isMoving
    ? matchedTrack
      ? 720
      : 0
    : Math.round(1180 + (liveSpeedKmh - 40) * 14);
  const coolantTemp = !isMoving ? (matchedTrack ? 76 : 34) : 84 + (liveSeconds % 2);
  const driverName =
    matchedTrack?.driverName || matchedRoute?.driverName || selectedBus.assignedDriver;
  const driverProfile = staff.find(
    (s) => s.name.toLowerCase() === driverName.toLowerCase()
  );
  const driverPhone =
    driverProfile?.phone || matchedTrack?.driverPhone || "+91 98220 11220";
  const chatThread = customerCareChats[selectedBus.busNumber] || [];

  const historyTimeline: {
    id: string;
    date: string;
    type: "Purchase" | "Fuel" | "Maintenance" | "Repair" | "Accident" | "Sold";
    title: string;
    detail: string;
    badge: string;
  }[] = [
    {
      id: "hist-purchase",
      date: selectedBus.purchaseDate,
      type: "Purchase",
      title: "Coach Commissioned / Purchased",
      detail: `${selectedBus.model} · Depot: ${selectedBus.depotCity}`,
      badge: formatINR(selectedBus.purchasePrice),
    },
    ...petrolLogs
      .filter((p) => p.busNumber === selectedBus.busNumber)
      .map((p) => ({
        id: `hist-fuel-${p.id}`,
        date: p.date,
        type: "Fuel" as const,
        title: `Fuel Refill (${p.liters} L ${p.fuelType})`,
        detail: `${p.station}, ${p.city} · Odo ${p.odometerKm.toLocaleString("en-IN")} km · By ${p.loggedBy}`,
        badge: formatINR(p.totalCost),
      })),
    ...maintenance
      .filter((m) => m.busNumber === selectedBus.busNumber)
      .map((m) => ({
        id: `hist-mnt-${m.id}`,
        date: m.date,
        type: "Maintenance" as const,
        title: `Maintenance: ${m.type}`,
        detail: `${m.task} · By ${m.performedBy} (${m.status})`,
        badge: formatINR(m.cost),
      })),
    ...repairs
      .filter((r) => r.busNumber === selectedBus.busNumber)
      .map((r) => ({
        id: `hist-rep-${r.id}`,
        date: r.reportedDate,
        type: "Repair" as const,
        title: `Repair (${r.severity}): ${r.issue}`,
        detail: `${r.workshop} · Status: ${r.status}`,
        badge: formatINR(r.cost),
      })),
    ...accidents
      .filter((a) => a.busNumber === selectedBus.busNumber)
      .map((a) => ({
        id: `hist-acc-${a.id}`,
        date: a.date,
        type: "Accident" as const,
        title: `Accident (${a.severity}) · ${a.location}`,
        detail: `${a.description} · Claim: ${a.insuranceClaim}`,
        badge: formatINR(a.estimatedDamage),
      })),
  ];

  if (selectedBus.soldDate) {
    historyTimeline.push({
      id: "hist-sold",
      date: selectedBus.soldDate,
      type: "Sold",
      title: `Coach Sold to ${selectedBus.buyerName || "Buyer"}`,
      detail: `Final Odometer: ${selectedBus.odometerKm.toLocaleString("en-IN")} km`,
      badge: formatINR(selectedBus.soldPrice || 0),
    });
  }

  historyTimeline.sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#141514]/40 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FFFFFF] rounded-3xl border border-[#E6E8E7] max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-[#E6E8E7] bg-[#F4F5F4] flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#141514] text-[#FFFFFF] text-xs font-bold">
              {selectedBus.busNumber}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#FFFFFF] border border-[#E6E8E7] text-[#141514] text-xs font-semibold">
              {selectedBus.status}
            </span>
            <span className="text-xs font-medium text-[#6B706E]">
              {selectedBus.model} · {selectedBus.type}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup"
            className="w-8 h-8 rounded-full bg-[#FFFFFF] border border-[#E6E8E7] hover:bg-[#141514] hover:text-[#FFFFFF] text-[#6B706E] flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3.5">
          {/* Bus Cockpit Digital Instrument Cluster */}
          {(() => {
            const speedRatio = Math.min(1, liveSpeedKmh / 120);
            const rpmRatio = Math.min(1, engineRpm / 3000);
            const arcLen = 184.3;
            const circ = 276.46;
            const activeGearKey = !isMoving
              ? "N"
              : liveSpeedKmh >= 75
              ? "6"
              : liveSpeedKmh >= 55
              ? "5"
              : "4";
            const gears = ["R", "N", "1", "2", "3", "4", "5", "6"];
            const routeFrom = matchedRoute?.origin || matchedTrack?.origin || selectedBus.depotCity;
            const routeTo = matchedRoute?.destination || matchedTrack?.destination || "Depot";
            const progressPct = matchedTrack ? matchedTrack.progressPercent : 0;

            return (
              <div className="rounded-2xl bg-gradient-to-b from-[#FFFFFF] via-[#F9FAFA] to-[#F4F5F4] text-[#141514] border border-[#E6E8E7] shadow-sm p-3.5 space-y-2.5">
                {/* Cockpit Top Status Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E6E8E7]">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isMoving ? "bg-[#10B981] animate-pulse" : "bg-amber-500"
                      }`}
                    />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#141514]">
                      Coach Cockpit Telemetry
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-[10px] font-semibold text-[#6B706E]">
                      {selectedBus.model}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-[#10B981]/30 text-[#10B981] text-[10px] font-bold tabular-nums">
                      {emptySeats} / {totalSeats} Empty
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-orange-50 border border-[#FF5A26]/30 text-[#FF5A26] text-[10px] font-bold">
                      {matchedTrack ? matchedTrack.currentCity : `${selectedBus.depotCity} Depot`}
                    </span>
                  </div>
                </div>

                {/* 3-Column Instrument Cluster: Speedometer | Digital ODO + Gear + Route | Tachometer */}
                <div className="grid grid-cols-1 md:grid-cols-[112px_1fr_112px] gap-3 items-center">
                  {/* Left Gauge: Speedometer */}
                  <div className="flex flex-col items-center justify-center">
                    <div className="relative w-24 h-24 flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#E6E8E7] shadow-xs">
                      <svg viewBox="0 0 112 112" className="w-full h-full">
                        <circle
                          cx="56"
                          cy="56"
                          r="44"
                          fill="none"
                          stroke="#E6E8E7"
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={`${arcLen} ${circ}`}
                          transform="rotate(150 56 56)"
                        />
                        <circle
                          cx="56"
                          cy="56"
                          r="44"
                          fill="none"
                          stroke={isMoving ? "#FF5A26" : "#9CA3AF"}
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={`${(speedRatio * arcLen).toFixed(1)} ${circ}`}
                          transform="rotate(150 56 56)"
                          className="transition-all duration-500"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
                        <span className="text-[8px] uppercase tracking-widest text-[#8A8E8C] font-semibold">
                          Speed
                        </span>
                        <span className="text-2xl font-extrabold text-[#141514] tabular-nums tracking-tight leading-none">
                          {liveSpeedKmh}
                        </span>
                        <span className="text-[9px] font-bold text-[#FF5A26]">
                          km/h
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Center Digital LCD Cluster */}
                  <div className="space-y-2">
                    {/* Digital Odometer LCD Box */}
                    <div className="rounded-xl bg-[#FFFFFF] border border-[#E6E8E7] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] uppercase tracking-widest text-[#8A8E8C] font-semibold">
                            Live Odometer
                          </span>
                          {isMoving && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-[#10B981]/30 text-[#10B981] text-[8px] font-bold leading-none">
                              LIVE
                            </span>
                          )}
                        </div>
                        <p className="text-xl font-mono font-extrabold tracking-wider text-[#141514] tabular-nums leading-tight mt-0.5">
                          {liveOdometerKm.toLocaleString("en-IN", {
                            minimumFractionDigits: 1,
                            maximumFractionDigits: 1,
                          })}{" "}
                          <span className="text-[11px] font-sans font-semibold text-[#8A8E8C]">
                            km
                          </span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] uppercase tracking-wider text-[#8A8E8C]">
                          Done Kilometers
                        </p>
                        <p className="text-xs font-bold text-[#141514] tabular-nums">
                          {selectedBus.odometerKm.toLocaleString("en-IN")} km
                        </p>
                        <p className="text-[10px] text-[#10B981] font-semibold tabular-nums">
                          Trip: +{liveTripKm.toFixed(1)} km
                        </p>
                      </div>
                    </div>

                    {/* Gear Selector Indicator */}
                    <div className="rounded-xl bg-[#FFFFFF] border border-[#E6E8E7] px-3 py-1.5 flex items-center justify-between gap-2">
                      <span className="text-[9px] uppercase tracking-widest text-[#8A8E8C] font-semibold shrink-0">
                        Gear
                      </span>
                      <div className="flex items-center gap-1">
                        {gears.map((g) => {
                          const active = g === activeGearKey;
                          return (
                            <span
                              key={g}
                              className={`w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center transition ${
                                active
                                  ? "bg-[#FF5A26] text-[#FFFFFF] shadow-xs"
                                  : "bg-[#F4F5F4] text-[#8A8E8C]"
                              }`}
                            >
                              {g}
                            </span>
                          );
                        })}
                      </div>
                      <span className="text-[10px] font-bold text-[#FF5A26] whitespace-nowrap hidden sm:inline">
                        {gearInfo}
                      </span>
                    </div>

                    {/* Route & Progress Bar */}
                    <div className="rounded-xl bg-[#FFFFFF] border border-[#E6E8E7] px-3 py-1.5 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#141514]">
                        <span>{routeFrom}</span>
                        <span className="text-[10px] text-[#8A8E8C] font-medium">
                          {progressPct}% Route Complete
                        </span>
                        <span>{routeTo}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#E6E8E7] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#FF5A26] to-[#10B981] transition-all duration-500"
                          style={{ width: `${Math.max(4, progressPct)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Gauge: Tachometer (RPM) */}
                  <div className="flex flex-col items-center justify-center">
                    <div className="relative w-24 h-24 flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#E6E8E7] shadow-xs">
                      <svg viewBox="0 0 112 112" className="w-full h-full">
                        <circle
                          cx="56"
                          cy="56"
                          r="44"
                          fill="none"
                          stroke="#E6E8E7"
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={`${arcLen} ${circ}`}
                          transform="rotate(150 56 56)"
                        />
                        <circle
                          cx="56"
                          cy="56"
                          r="44"
                          fill="none"
                          stroke={engineRpm > 2200 ? "#FF5A26" : "#10B981"}
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={`${(rpmRatio * arcLen).toFixed(1)} ${circ}`}
                          transform="rotate(150 56 56)"
                          className="transition-all duration-500"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
                        <span className="text-[8px] uppercase tracking-widest text-[#8A8E8C] font-semibold">
                          Engine
                        </span>
                        <span className="text-base font-extrabold text-[#141514] tabular-nums tracking-tight leading-none">
                          {engineRpm.toLocaleString("en-IN")}
                        </span>
                        <span className="text-[9px] font-bold text-[#10B981]">
                          RPM
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Warning & Auxiliary Indicators */}
                <div className="grid grid-cols-4 gap-2 pt-2 border-t border-[#E6E8E7] text-center">
                  <div className="rounded-lg bg-[#FFFFFF] border border-[#E6E8E7] py-1 px-2">
                    <span className="text-[8px] uppercase tracking-wider text-[#8A8E8C] block">
                      Coolant
                    </span>
                    <strong className="text-[11px] font-bold tabular-nums text-[#141514]">
                      {coolantTemp}°C
                    </strong>
                  </div>
                  <div className="rounded-lg bg-[#FFFFFF] border border-[#E6E8E7] py-1 px-2">
                    <span className="text-[8px] uppercase tracking-wider text-[#8A8E8C] block">
                      AdBlue / DEF
                    </span>
                    <strong className="text-[11px] font-bold tabular-nums text-[#10B981]">
                      88% OK
                    </strong>
                  </div>
                  <div className="rounded-lg bg-[#FFFFFF] border border-[#E6E8E7] py-1 px-2">
                    <span className="text-[8px] uppercase tracking-wider text-[#8A8E8C] block">
                      Air Brake
                    </span>
                    <strong className="text-[11px] font-bold tabular-nums text-[#141514]">
                      8.4 bar
                    </strong>
                  </div>
                  <div className="rounded-lg bg-[#FFFFFF] border border-[#E6E8E7] py-1 px-2">
                    <span className="text-[8px] uppercase tracking-wider text-[#8A8E8C] block">
                      Battery
                    </span>
                    <strong className="text-[11px] font-bold tabular-nums text-[#10B981]">
                      24.4 V
                    </strong>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Tabs: Live Driver Chat & Bus History + Call Driver Button */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-full bg-[#F4F5F4] p-1 border border-[#E6E8E7]">
              <button
                type="button"
                onClick={() => setActiveTab("driver")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  activeTab === "driver"
                    ? "bg-[#141514] text-[#FFFFFF] shadow-xs"
                    : "text-[#6B706E] hover:text-[#141514]"
                }`}
              >
                Live Driver Chat
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("history")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  activeTab === "history"
                    ? "bg-[#141514] text-[#FFFFFF] shadow-xs"
                    : "text-[#6B706E] hover:text-[#141514]"
                }`}
              >
                Bus History ({historyTimeline.length})
              </button>
            </div>
            <a
              href={`tel:${driverPhone.replace(/\s+/g, "")}`}
              className="px-4 py-2 rounded-full bg-[#141514] hover:bg-[#2a2c2a] text-[#FFFFFF] text-xs font-semibold transition"
            >
              Call Driver ({driverName.split(" ")[0]})
            </a>
          </div>

          {activeTab === "driver" && (
            <div className="space-y-4">
              {/* Live Driver Chat & Call Provision */}
          <div className="rounded-2xl bg-[#F4F5F4] border border-[#E6E8E7] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#FF5A26] text-[#FFFFFF] flex items-center justify-center">
                  <MessageCircleIcon className="w-3.5 h-3.5" />
                </span>
                <div>
                  <h4 className="text-xs font-bold text-[#141514]">
                    Live Driver Chat ({driverName})
                  </h4>
                  <p className="text-[10px] text-[#8A8E8C]">
                    Chalisgaon Care Desk ↔ {selectedBus.busNumber}
                  </p>
                </div>
              </div>
              <a
                href={`tel:${driverPhone.replace(/\s+/g, "")}`}
                className="px-3 py-1.5 rounded-full bg-[#FFFFFF] border border-[#E6E8E7] hover:bg-[#141514] hover:text-[#FFFFFF] text-[#141514] text-[11px] font-semibold transition"
              >
                {driverPhone}
              </a>
            </div>

            <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
              {chatThread.length === 0 ? (
                <p className="text-[11px] text-[#8A8E8C] py-2">
                  No messages yet. Start a live chat with {driverName}.
                </p>
              ) : (
                chatThread.map((m) => {
                  const isCare = m.from === "care";
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isCare ? "items-end" : "items-start"}`}
                    >
                      <span className="text-[9px] font-semibold text-[#8A8E8C] mb-0.5 px-1">
                        {m.senderName} · {m.time}
                      </span>
                      <div
                        className={`max-w-[85%] px-3 py-1.5 rounded-xl text-xs leading-relaxed ${
                          isCare
                            ? "bg-[#141514] text-[#FFFFFF]"
                            : "bg-[#FFFFFF] text-[#141514] border border-[#E6E8E7]"
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!chatInput.trim()) return;
                sendCustomerCareMessage(
                  selectedBus.busNumber,
                  driverName,
                  chatInput,
                  "care"
                );
                setChatInput("");
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`Message ${driverName}...`}
                className="flex-1 rounded-xl bg-[#FFFFFF] border border-[#E6E8E7] px-3 py-2 text-xs text-[#141514] placeholder:text-[#8A8E8C] focus:outline-none focus:border-[#FF5A26]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#141514] hover:bg-[#2a2c2a] text-[#FFFFFF] text-xs font-semibold cursor-pointer transition"
              >
                Send
              </button>
            </form>
          </div>
            </div>
          )}

          {activeTab === "history" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-[#141514]">
                Full Bus History Timeline ({historyTimeline.length} Events)
              </h4>
              <span className="text-[11px] text-[#8A8E8C]">
                {selectedBus.model} · {selectedBus.type}
              </span>
            </div>

            <div className="relative pl-5 space-y-3 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-[2px] before:bg-[#E6E8E7]">
              {historyTimeline.map((ev) => (
                <div key={ev.id} className="relative">
                  <span
                    className={`absolute -left-5 top-1.5 w-3.5 h-3.5 rounded-full border-2 border-[#FFFFFF] ${
                      ev.type === "Accident"
                        ? "bg-[#FF5A26]"
                        : ev.type === "Fuel"
                        ? "bg-[#10B981]"
                        : ev.type === "Purchase"
                        ? "bg-[#141514]"
                        : "bg-amber-500"
                    }`}
                  />
                  <div className="rounded-xl bg-[#FFFFFF] border border-[#E6E8E7] p-3 flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A8E8C] tabular-nums">
                          {ev.date}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#F4F5F4] text-[10px] font-bold text-[#141514]">
                          {ev.type}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#141514] mt-1">
                        {ev.title}
                      </p>
                      <p className="text-[11px] text-[#6B706E] mt-0.5">
                        {ev.detail}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#141514] tabular-nums">
                      {ev.badge}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          )}

          {(onOpenMaintenance || onOpenFuel) && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E6E8E7]">
              {onOpenMaintenance && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenMaintenance();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#141514] text-[#FFFFFF] text-xs font-semibold cursor-pointer"
                >
                  Maintenance Logs
                </button>
              )}
              {onOpenFuel && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFuel();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#F4F5F4] text-[#141514] text-xs font-semibold cursor-pointer"
                >
                  Fuel &amp; Petrolings
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
