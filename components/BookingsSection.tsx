"use client";

import React, { useMemo, useState } from "react";
import { formatINR, useAppStore } from "@/lib/store";
import { PassengerBooking } from "@/lib/types";
import { SectionTopBar } from "./SectionTopBar";
import {
  BusIcon,
  CheckCircleIcon,
  CloseIcon,
  MapPinIcon,
  SearchIcon,
  SleeperBerthIcon,
  TicketIcon,
  TrashIcon,
  UsersIcon,
  XCircleIcon,
} from "./Icons";

type SeatCategory = "PNR Seats" | "Waiting Seats" | "Cancelled Seats" | "Empty Seats";

type BerthColorStatus = "Booked" | "Empty" | "Waiting" | "PNR" | "Cancelled";

interface FleetSeatItem {
  key: string;
  seatId: string;
  busNumber: string;
  route: string;
  segmentLabel: string;
  origin: string;
  destination: string;
  viaCities: string;
  departure: string;
  farePerSeat: number;
  fullFare: number;
  category: SeatCategory;
  berthStatus: BerthColorStatus;
  booking?: PassengerBooking;
}

function computeSegmentFare(
  origin: string,
  destination: string,
  viaCities: string,
  fullFare: number,
  fromCity: string,
  toCity: string,
  viaCity: string
): { segmentFare: number; segmentLabel: string } {
  const viaList = viaCities
    .split("•")
    .map((s) => s.trim())
    .filter(Boolean);
  const stops = [origin, ...viaList, destination].filter(Boolean);
  if (stops.length < 2) {
    return { segmentFare: fullFare, segmentLabel: `${origin} → ${destination}` };
  }

  let startIdx = 0;
  if (fromCity !== "All From") {
    const idx = stops.findIndex((s) =>
      s.toLowerCase().includes(fromCity.toLowerCase())
    );
    if (idx !== -1 && idx < stops.length - 1) startIdx = idx;
  }

  let endIdx = stops.length - 1;
  if (toCity !== "All To") {
    const idx = stops.findIndex(
      (s, i) => i > startIdx && s.toLowerCase().includes(toCity.toLowerCase())
    );
    if (idx !== -1) endIdx = idx;
  } else if (viaCity !== "All Via") {
    const idx = stops.findIndex(
      (s, i) => i > startIdx && s.toLowerCase().includes(viaCity.toLowerCase())
    );
    if (idx !== -1) endIdx = idx;
  }

  const totalSegments = Math.max(1, stops.length - 1);
  const selectedSegments = Math.max(1, endIdx - startIdx);
  const rawFare = (fullFare * selectedSegments) / totalSegments;
  const segmentFare =
    selectedSegments === totalSegments
      ? fullFare
      : Math.max(100, Math.round(rawFare / 10) * 10);

  return {
    segmentFare,
    segmentLabel: `${stops[startIdx]} → ${stops[endIdx]}`,
  };
}

export default function BookingsSection({ onBack }: { onBack?: () => void }) {
  const {
    bookings,
    buses,
    liveTracking,
    passengerBookings,
    routes,
    deletePassengerBooking,
  } = useAppStore();

  const [selectedBusTab, setSelectedBusTab] = useState<string>("All");
  const [activeCategory] = useState<SeatCategory>("Empty Seats");
  const [selectedRoute, setSelectedRoute] = useState<string>("All Routes");
  const [fromCity, setFromCity] = useState<string>("All From");
  const [toCity, setToCity] = useState<string>("All To");
  const [viaCity, setViaCity] = useState<string>("All Via");
  const [selectedSeatKey, setSelectedSeatKey] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Live Financial Totals across all passenger bookings
  const {
    confirmedAmount,
    cancelledAmount,
    netLiveAmount,
    confirmedCount,
    cancelledCount,
  } = useMemo(() => {
    let confirmed = 0;
    let cancelled = 0;
    let cCount = 0;
    let xCount = 0;
    for (const b of passengerBookings) {
      if (b.status === "Confirmed") {
        confirmed += b.amount;
        cCount += 1;
      } else if (b.status === "Cancelled") {
        cancelled += b.amount;
        xCount += 1;
      }
    }
    return {
      confirmedAmount: confirmed,
      cancelledAmount: cancelled,
      netLiveAmount: Math.max(0, confirmed - cancelled),
      confirmedCount: cCount,
      cancelledCount: xCount,
    };
  }, [passengerBookings]);

  // Build unified seat inventory across all buses (scalable to 20+ buses, categorized by seat state)
  const allFleetSeats = useMemo(() => {
    const items: FleetSeatItem[] = [];

    for (const bus of bookings) {
      const matchedRoute = routes.find((r) => r.busNumber === bus.busNumber);
      const fullFare =
        matchedRoute?.fare ||
        Math.round(bus.revenue / Math.max(1, bus.bookedSeats)) ||
        1500;
      const departure = matchedRoute?.departureTime || "18:30";
      const viaCities = matchedRoute?.viaCities || "";
      const routeParts = bus.route.split("→").map((p) => p.trim());
      const origin = matchedRoute?.origin || routeParts[0] || "";
      const destination = matchedRoute?.destination || routeParts[1] || "";
      const { segmentFare, segmentLabel } = computeSegmentFare(
        origin,
        destination,
        viaCities,
        fullFare,
        fromCity,
        toCity,
        viaCity
      );

      // Map seatId -> booking for this bus (Confirmed/Waiting take precedence over Cancelled)
      const seatMap = new Map<string, PassengerBooking>();
      for (const b of passengerBookings) {
        if (b.busNumber === bus.busNumber && b.status === "Cancelled") {
          for (const s of b.seatNumbers) seatMap.set(s, b);
        }
      }
      for (const b of passengerBookings) {
        if (
          b.busNumber === bus.busNumber &&
          (b.status === "Confirmed" || b.status === "Waiting")
        ) {
          for (const s of b.seatNumbers) seatMap.set(s, b);
        }
      }

      const totalSeats = bus.totalSeats || 40;
      // Count how many PNR seats exist on this bus so remaining up to bus.bookedSeats show as Booked (Green)
      let pnrSeatCount = 0;
      for (let i = 1; i <= totalSeats; i++) {
        const b = seatMap.get(`S${i}`);
        if (b?.status === "Confirmed") pnrSeatCount += 1;
      }
      let extraBookedNeeded = Math.max(0, bus.bookedSeats - pnrSeatCount);

      for (let i = 1; i <= totalSeats; i++) {
        const seatId = `S${i}`;
        const booking = seatMap.get(seatId);
        let category: SeatCategory = "Empty Seats";
        let berthStatus: BerthColorStatus = "Empty";
        if (booking?.status === "Confirmed") {
          category = "PNR Seats";
          berthStatus = "PNR";
        } else if (booking?.status === "Waiting") {
          category = "Waiting Seats";
          berthStatus = "Waiting";
        } else if (booking?.status === "Cancelled") {
          category = "Cancelled Seats";
          berthStatus = "Cancelled";
        } else if (extraBookedNeeded > 0) {
          category = "Empty Seats";
          berthStatus = "Booked";
          extraBookedNeeded -= 1;
        }

        items.push({
          key: `${bus.busNumber}__${seatId}`,
          seatId,
          busNumber: bus.busNumber,
          route: bus.route,
          segmentLabel,
          origin,
          destination,
          viaCities,
          departure,
          farePerSeat: segmentFare,
          fullFare,
          category,
          berthStatus,
          booking,
        });
      }
    }

    return items;
  }, [bookings, passengerBookings, routes, fromCity, toCity, viaCity]);

  // Extract separate From, To, and Via city options
  const { fromOptions, toOptions, viaOptions } = useMemo(() => {
    const fromSet = new Set<string>();
    const toSet = new Set<string>();
    const viaSet = new Set<string>();

    for (const r of routes) {
      if (r.origin) fromSet.add(r.origin.trim());
      if (r.destination) toSet.add(r.destination.trim());
      if (r.viaCities) {
        for (const c of r.viaCities.split("•")) {
          const clean = c.trim();
          if (clean) viaSet.add(clean);
        }
      }
    }
    for (const b of passengerBookings) {
      if (b.bookingLocation) {
        const firstPart = b.bookingLocation.split(",")[0].trim();
        if (firstPart) fromSet.add(firstPart);
      }
    }

    return {
      fromOptions: ["All From", ...Array.from(fromSet).sort((a, b) => a.localeCompare(b))],
      toOptions: ["All To", ...Array.from(toSet).sort((a, b) => a.localeCompare(b))],
      viaOptions: ["All Via", ...Array.from(viaSet).sort((a, b) => a.localeCompare(b))],
    };
  }, [routes, passengerBookings]);

  const matchesLocations = (item: FleetSeatItem) => {
    if (selectedRoute !== "All Routes" && item.route !== selectedRoute) {
      return false;
    }
    if (fromCity !== "All From") {
      const f = fromCity.toLowerCase();
      const matchOrigin = item.origin.toLowerCase().includes(f);
      const matchBookingLoc = item.booking?.bookingLocation.toLowerCase().includes(f) ?? false;
      if (!matchOrigin && !matchBookingLoc) return false;
    }
    if (toCity !== "All To") {
      const t = toCity.toLowerCase();
      if (!item.destination.toLowerCase().includes(t)) return false;
    }
    if (viaCity !== "All Via") {
      const v = viaCity.toLowerCase();
      if (!item.viaCities.toLowerCase().includes(v)) return false;
    }
    return true;
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<SeatCategory, number> = {
      "PNR Seats": 0,
      "Waiting Seats": 0,
      "Cancelled Seats": 0,
      "Empty Seats": 0,
    };
    for (const item of allFleetSeats) {
      if (matchesLocations(item)) {
        counts[item.category] += 1;
      }
    }
    return counts;
  }, [allFleetSeats, selectedRoute, fromCity, toCity, viaCity]);

  const routeOptions = useMemo(() => {
    const set = new Set<string>();
    for (const r of routes) {
      set.add(`${r.origin} → ${r.destination}`);
    }
    for (const b of bookings) {
      set.add(b.route);
    }
    return ["All Routes", ...Array.from(set)];
  }, [routes, bookings]);

  const availableTicketsByBus = useMemo(() => {
    const map = new Map<
      string,
      {
        busNumber: string;
        route: string;
        segmentLabel: string;
        departure: string;
        farePerSeat: number;
        fullFare: number;
        totalSeats: number;
        allSeats: FleetSeatItem[];
        emptySeats: FleetSeatItem[];
      }
    >();
    for (const item of allFleetSeats) {
      if (!matchesLocations(item)) continue;
      const existing = map.get(item.busNumber) || {
        busNumber: item.busNumber,
        route: item.route,
        segmentLabel: item.segmentLabel,
        departure: item.departure,
        farePerSeat: item.farePerSeat,
        fullFare: item.fullFare,
        totalSeats: 0,
        allSeats: [],
        emptySeats: [],
      };
      existing.totalSeats += 1;
      existing.allSeats.push(item);
      if (item.category === "Empty Seats") {
        existing.emptySeats.push(item);
      }
      map.set(item.busNumber, existing);
    }
    return Array.from(map.values());
  }, [allFleetSeats, selectedRoute, fromCity, toCity, viaCity]);

  const visibleSeats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allFleetSeats.filter((item) => {
      if (item.category !== activeCategory) return false;
      if (!matchesLocations(item)) return false;
      if (!q) return true;
      return (
        item.seatId.toLowerCase().includes(q) ||
        item.busNumber.toLowerCase().includes(q) ||
        item.route.toLowerCase().includes(q) ||
        item.viaCities.toLowerCase().includes(q) ||
        (item.booking?.pnr.toLowerCase().includes(q) ?? false) ||
        (item.booking?.passengerName.toLowerCase().includes(q) ?? false) ||
        (item.booking?.bookedBy.toLowerCase().includes(q) ?? false) ||
        (item.booking?.bookingLocation.toLowerCase().includes(q) ?? false)
      );
    });
  }, [allFleetSeats, activeCategory, selectedRoute, fromCity, toCity, viaCity, searchQuery]);

  const selectedSeat = useMemo(
    () => allFleetSeats.find((s) => s.key === selectedSeatKey) || null,
    [allFleetSeats, selectedSeatKey]
  );

  // Filter ledger by the matching booking category & From/To/Via locations
  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return passengerBookings.filter((b) => {
      if (activeCategory === "PNR Seats" && b.status !== "Confirmed") return false;
      if (activeCategory === "Waiting Seats" && b.status !== "Waiting") return false;
      if (activeCategory === "Cancelled Seats" && b.status !== "Cancelled") return false;

      if (selectedRoute !== "All Routes" && b.route !== selectedRoute) return false;

      const matchedRoute = routes.find((r) => r.busNumber === b.busNumber);
      const routeParts = b.route.split("→").map((p) => p.trim());
      const origin = matchedRoute?.origin || routeParts[0] || "";
      const destination = matchedRoute?.destination || routeParts[1] || "";
      const via = matchedRoute?.viaCities || "";

      if (fromCity !== "All From") {
        const f = fromCity.toLowerCase();
        if (
          !origin.toLowerCase().includes(f) &&
          !b.bookingLocation.toLowerCase().includes(f)
        ) {
          return false;
        }
      }
      if (toCity !== "All To") {
        if (!destination.toLowerCase().includes(toCity.toLowerCase())) return false;
      }
      if (viaCity !== "All Via") {
        if (!via.toLowerCase().includes(viaCity.toLowerCase())) return false;
      }

      if (!q) return true;
      return (
        b.pnr.toLowerCase().includes(q) ||
        b.passengerName.toLowerCase().includes(q) ||
        b.bookedBy.toLowerCase().includes(q) ||
        b.bookingLocation.toLowerCase().includes(q) ||
        b.route.toLowerCase().includes(q) ||
        via.toLowerCase().includes(q) ||
        b.seatNumbers.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [passengerBookings, activeCategory, selectedRoute, fromCity, toCity, viaCity, searchQuery, routes]);

  const handleDeleteBooking = (pnr: string) => {
    deletePassengerBooking(pnr);
    if (selectedSeat?.booking?.pnr === pnr) {
      setSelectedSeatKey(null);
    }
  };

  const totalLiveVolume = Math.max(1, confirmedAmount + cancelledAmount);
  const confirmedRatio = Math.round((confirmedAmount / totalLiveVolume) * 100) / 100;
  const cancelledRatio = Math.round((cancelledAmount / totalLiveVolume) * 100) / 100;

  const categories: SeatCategory[] = [
    "PNR Seats",
    "Waiting Seats",
    "Cancelled Seats",
    "Empty Seats",
  ];

  const getSeatIconColor = (status: BerthColorStatus, isSelected: boolean) => {
    const ring = isSelected ? "drop-shadow-[0_0_0_2px_#141514]" : "";
    switch (status) {
      case "Booked":
        return `text-emerald-600 hover:text-emerald-700 ${ring}`;
      case "Empty":
        return `text-[#8A8E8C] hover:text-[#141514] ${ring}`;
      case "Waiting":
        return `text-slate-500 hover:text-slate-700 ${ring}`;
      case "PNR":
        return `text-amber-500 hover:text-amber-600 ${ring}`;
      case "Cancelled":
        return `text-rose-500 hover:text-rose-600 ${ring}`;
    }
  };

  return (
    <div className="space-y-3">
      <SectionTopBar
        sectionName="Bookings & Seats"
        onBack={onBack}
        rightSlot={
          <>
            <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-[11px] font-semibold text-[#10B981] tabular-nums">
              {confirmedCount} PNR
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-[11px] font-semibold text-[#FF5A26] tabular-nums">
              {cancelledCount} Cancelled
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-[11px] font-semibold text-[#141514]">
              Manager · Delete Only
            </span>
          </>
        }
      />

      {/* Compact Numbers-Only Live Collection Strip (No Graphs) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] px-4 py-3 shadow-xs flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#141514]">Confirmed collection</p>
            <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
              Live booked amount
            </p>
            <p className="text-2xl font-light text-[#141514] tabular-nums mt-1">
              {formatINR(confirmedAmount)}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#10B981] text-[11px] font-semibold tabular-nums shrink-0">
            {confirmedCount} Confirmed
          </span>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] px-4 py-3 shadow-xs flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#141514]">Cancelled amount</p>
            <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
              Cancelled &amp; reversed
            </p>
            <p className="text-2xl font-light text-[#FF5A26] tabular-nums mt-1">
              {formatINR(cancelledAmount)}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-orange-50 text-[#FF5A26] text-[11px] font-semibold tabular-nums shrink-0">
            {cancelledCount} Cancelled
          </span>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] px-4 py-3 shadow-xs flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#141514]">Net live collection</p>
            <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
              Confirmed minus cancelled
            </p>
            <p className="text-2xl font-semibold text-[#10B981] tabular-nums mt-1">
              {formatINR(netLiveAmount)}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-[#141514] text-[11px] font-semibold shrink-0">
            Live Net
          </span>
        </div>
      </div>

      {/* Main 2-Column Workspace: Vertical Bus Tabs (Left 3 cols) + Filter Bar & Seats/Ledger (Right 9 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        {/* LEFT 3 COLS: Vertical Scrollable Bus Title Tabs (Scalable for 20+ Buses) */}
        <div className="xl:col-span-3 xl:h-[500px] flex flex-col bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-3 shadow-xs space-y-2">
          <div className="flex items-center justify-between px-1 shrink-0">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#141514]">
              Buses ({bookings.length})
            </h3>
            <span className="text-[10px] text-[#8A8E8C]">Scroll</span>
          </div>
          <div className="flex-1 min-h-0 max-h-[440px] xl:max-h-none overflow-y-auto pr-1 space-y-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedBusTab("All");
                setSelectedRoute("All Routes");
                setSelectedSeatKey(null);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-between gap-2 ${
                selectedBusTab === "All"
                  ? "bg-[#141514] text-[#FFFFFF] shadow-xs"
                  : "bg-[#F4F5F4] text-[#141514] hover:bg-[#E6E8E7]/70"
              }`}
            >
              <span>All Buses</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                  selectedBusTab === "All"
                    ? "bg-[#FFFFFF]/20 text-[#FFFFFF]"
                    : "bg-[#FFFFFF] text-[#141514]"
                }`}
              >
                {bookings.length}
              </span>
            </button>

            {bookings.map((b) => {
              const active = selectedBusTab === b.busNumber;
              const occPct = Math.round((b.bookedSeats / Math.max(1, b.totalSeats)) * 100);
              const busSeats = allFleetSeats.filter((s) => s.busNumber === b.busNumber);
              const total = Math.max(1, busSeats.length);
              const bookedCnt = busSeats.filter((s) => s.berthStatus === "Booked").length;
              const pnrCnt = busSeats.filter((s) => s.berthStatus === "PNR").length;
              const waitCnt = busSeats.filter((s) => s.berthStatus === "Waiting").length;
              const cancelCnt = busSeats.filter((s) => s.berthStatus === "Cancelled").length;
              const emptyCnt = busSeats.filter((s) => s.berthStatus === "Empty").length;

              const totalTicks = 24;
              const bookedTicks = Math.round((bookedCnt / total) * totalTicks);
              const pnrTicks = pnrCnt > 0 ? Math.max(1, Math.round((pnrCnt / total) * totalTicks)) : 0;
              const waitTicks = waitCnt > 0 ? Math.max(1, Math.round((waitCnt / total) * totalTicks)) : 0;
              const cancelTicks = cancelCnt > 0 ? Math.max(1, Math.round((cancelCnt / total) * totalTicks)) : 0;

              return (
                <button
                  key={b.busNumber}
                  type="button"
                  onClick={() => {
                    setSelectedBusTab(b.busNumber);
                    setSelectedRoute(b.route);
                    setSelectedSeatKey(null);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl transition cursor-pointer space-y-1.5 ${
                    active
                      ? "bg-[#141514] text-[#FFFFFF] shadow-xs"
                      : "bg-[#F4F5F4]/80 text-[#141514] hover:bg-[#E6E8E7]/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-mono font-bold truncate">
                        {b.busNumber}
                      </p>
                      <p
                        className={`text-[10px] truncate ${
                          active ? "text-white/75" : "text-[#6B706E]"
                        }`}
                      >
                        {b.route}
                      </p>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums shrink-0 ${
                        active
                          ? "bg-[#FF5A26] text-[#FFFFFF]"
                          : "bg-[#FFFFFF] text-[#10B981]"
                      }`}
                    >
                      {occPct}%
                    </span>
                  </div>

                  {/* Vertical Colored Status Lines + Compact Counts */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-[2px] h-2.5 flex-1">
                      {Array.from({ length: totalTicks }).map((_, i) => {
                        let barColor = active ? "#475569" : "#CBD5E1"; // Empty
                        if (i < bookedTicks) barColor = "#10B981"; // Booked (Green)
                        else if (i < bookedTicks + pnrTicks) barColor = "#FBBF24"; // PNR (Yellow)
                        else if (i < bookedTicks + pnrTicks + waitTicks) barColor = "#94A3B8"; // Waiting (Grey)
                        else if (i < bookedTicks + pnrTicks + waitTicks + cancelTicks) barColor = "#F43F5E"; // Cancelled (Red)
                        return (
                          <span
                            key={i}
                            className="w-[2px] h-full rounded-full"
                            style={{ backgroundColor: barColor }}
                          />
                        );
                      })}
                    </div>
                    <span
                      className={`text-[9px] font-semibold tabular-nums shrink-0 ${
                        active ? "text-white/75" : "text-[#6B706E]"
                      }`}
                    >
                      B:{bookedCnt} P:{pnrCnt} W:{waitCnt} C:{cancelCnt} E:{emptyCnt}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT 9 COLS (Second Column): Merged Filter Bar + Live Status + Sleeper Berths Card */}
        <div className="xl:col-span-9 flex flex-col bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-3.5 shadow-xs space-y-2.5">
          {/* Route & Location Filter Bar */}
          <div className="pb-2.5 border-b border-[#E6E8E7] flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex flex-wrap items-center gap-1.5 flex-1">
              <select
                value={selectedRoute}
                onChange={(e) => {
                  setSelectedRoute(e.target.value);
                  setSelectedSeatKey(null);
                }}
                aria-label="Filter by route"
                className="px-3 py-1.5 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-xs font-semibold text-[#141514] focus:outline-none focus:border-[#141514] cursor-pointer"
              >
                {routeOptions.map((rt) => (
                  <option key={rt} value={rt}>
                    {rt === "All Routes" ? "Route: All" : rt}
                  </option>
                ))}
              </select>

              <div className="relative flex items-center">
                <MapPinIcon className="w-3.5 h-3.5 text-[#10B981] absolute left-2.5 pointer-events-none" />
                <select
                  value={fromCity}
                  onChange={(e) => {
                    setFromCity(e.target.value);
                    setSelectedSeatKey(null);
                  }}
                  aria-label="Filter by From location"
                  className="pl-7 pr-5 py-1.5 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-xs font-semibold text-[#141514] focus:outline-none focus:border-[#141514] cursor-pointer"
                >
                  {fromOptions.map((city) => (
                    <option key={city} value={city}>
                      {city === "All From" ? "From: All" : `From: ${city}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative flex items-center">
                <MapPinIcon className="w-3.5 h-3.5 text-[#FF5A26] absolute left-2.5 pointer-events-none" />
                <select
                  value={toCity}
                  onChange={(e) => {
                    setToCity(e.target.value);
                    setSelectedSeatKey(null);
                  }}
                  aria-label="Filter by To location"
                  className="pl-7 pr-5 py-1.5 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-xs font-semibold text-[#141514] focus:outline-none focus:border-[#141514] cursor-pointer"
                >
                  {toOptions.map((city) => (
                    <option key={city} value={city}>
                      {city === "All To" ? "To: All" : `To: ${city}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative flex items-center">
                <MapPinIcon className="w-3.5 h-3.5 text-[#6B706E] absolute left-2.5 pointer-events-none" />
                <select
                  value={viaCity}
                  onChange={(e) => {
                    setViaCity(e.target.value);
                    setSelectedSeatKey(null);
                  }}
                  aria-label="Filter by Via location"
                  className="pl-7 pr-5 py-1.5 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-xs font-semibold text-[#141514] focus:outline-none focus:border-[#141514] cursor-pointer"
                >
                  {viaOptions.map((city) => (
                    <option key={city} value={city}>
                      {city === "All Via" ? "Via: All" : `Via: ${city}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative min-w-[160px] flex-1 max-w-[200px]">
                <SearchIcon className="w-3.5 h-3.5 text-[#8A8E8C] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search seat, PNR..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-xs text-[#141514] placeholder:text-[#8A8E8C] focus:outline-none focus:border-[#141514]"
                />
              </div>

              {(selectedRoute !== "All Routes" ||
                fromCity !== "All From" ||
                toCity !== "All To" ||
                viaCity !== "All Via" ||
                searchQuery.trim() !== "") && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBusTab("All");
                    setSelectedRoute("All Routes");
                    setFromCity("All From");
                    setToCity("All To");
                    setViaCity("All Via");
                    setSearchQuery("");
                    setSelectedSeatKey(null);
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#F4F5F4] hover:bg-[#141514] hover:text-[#FFFFFF] border border-[#E6E8E7] text-xs font-semibold text-[#6B706E] transition cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Selected Bus Live Status Bar */}
          {selectedBusTab !== "All" &&
            (() => {
              const b = bookings.find((x) => x.busNumber === selectedBusTab);
              if (!b) return null;
              const matchedRoute = routes.find((r) => r.busNumber === b.busNumber);
              const matchedTrack = liveTracking.find((t) => t.busNumber === b.busNumber);
              const matchedBus = buses.find((v) => v.busNumber === b.busNumber);
              const emptySeats = Math.max(0, b.totalSeats - b.bookedSeats);
              const waitingSeats = passengerBookings
                .filter((p) => p.busNumber === b.busNumber && p.status === "Waiting")
                .reduce((s, p) => s + p.seatNumbers.length, 0);
              const cancelledSeats = passengerBookings
                .filter((p) => p.busNumber === b.busNumber && p.status === "Cancelled")
                .reduce((s, p) => s + p.seatNumbers.length, 0);

              return (
                <div className="bg-[#F4F5F4]/80 rounded-xl border border-[#E6E8E7] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
                  <div className="flex flex-wrap items-center gap-3 text-[#6B706E]">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#141514] text-[#FFFFFF] text-[10px] font-mono font-bold">
                      {b.busNumber}
                    </span>
                    <span>
                      Coach: <strong className="text-[#141514]">{matchedBus?.model || "AC Coach"}</strong>
                    </span>
                    <span>
                      Driver:{" "}
                      <strong className="text-[#141514]">
                        {matchedRoute?.driverName || matchedBus?.assignedDriver || "Assigned"}
                      </strong>
                    </span>
                    <span>
                      Loc:{" "}
                      <strong className="text-[#FF5A26]">
                        {matchedTrack?.currentCity || matchedBus?.depotCity || "Chalisgaon"}
                      </strong>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold tabular-nums">
                    <span className="px-2 py-0.5 rounded-md bg-[#F4F5F4] text-[#141514]">
                      Booked: {b.bookedSeats}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-[#10B981]">
                      Empty: {emptySeats}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700">
                      Wait: {waitingSeats}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-orange-50 text-[#FF5A26]">
                      Cancel: {cancelledSeats}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[#141514] text-[#FFFFFF]">
                      {formatINR(b.revenue)}
                    </span>
                  </div>
                </div>
              );
            })()}

          {/* Inner Seats & Ledger Area (Stretches to fill remaining height inside merged card) */}
          <div className="flex-1 min-h-0 flex flex-col">
        {activeCategory === "Empty Seats" ? (
          /* MERGED: Sleeper Berth Map & Available Tickets by Selected Route */
          <div className="flex-1 min-h-0 flex flex-col space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div>
                <h3 className="text-sm font-semibold text-[#141514]">
                  Sleeper Berths &amp; Live Ticket Status ({visibleSeats.length} Empty)
                </h3>
                <p className="text-[11px] text-[#6B706E]">
                  Color-coded sleeper berths across PNR/Booked, Waiting, Cancelled &amp; Empty seats. Click any berth for details.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#6B706E]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-emerald-50 border border-emerald-300" /> Booked
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-[#FFFFFF] border border-[#D4D7D5]" /> Empty
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-slate-100 border border-slate-300" /> Waiting
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-amber-50 border border-amber-300" /> PNR
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-rose-50 border border-rose-300" /> Cancelled
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {availableTicketsByBus.map((bus) => {
                const q = searchQuery.trim().toLowerCase();
                const seatsToShow = q
                  ? bus.allSeats.filter(
                      (s) =>
                        s.seatId.toLowerCase().includes(q) ||
                        s.busNumber.toLowerCase().includes(q) ||
                        s.route.toLowerCase().includes(q) ||
                        (s.booking?.pnr.toLowerCase().includes(q) ?? false) ||
                        (s.booking?.passengerName.toLowerCase().includes(q) ?? false)
                    )
                  : bus.allSeats;

                if (seatsToShow.length === 0) return null;

                return (
                  <div
                    key={bus.busNumber}
                    className="rounded-xl border border-[#E6E8E7] bg-[#F4F5F4]/40 p-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#141514] text-[#FFFFFF] text-xs font-mono font-bold">
                          <BusIcon className="w-3.5 h-3.5 text-[#FF5A26]" />
                          {bus.busNumber}
                        </span>
                        <span className="text-sm font-bold text-[#141514]">
                          {bus.segmentLabel}
                        </span>
                        {bus.segmentLabel !== bus.route && (
                          <span className="text-[11px] text-[#8A8E8C]">
                            ({bus.route})
                          </span>
                        )}
                        <span className="text-xs text-[#8A8E8C]">
                          Dep {bus.departure}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-700 text-[10px] font-bold tabular-nums">
                          Booked: {bus.allSeats.filter((s) => s.berthStatus === "Booked").length}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-[10px] font-bold tabular-nums">
                          PNR: {bus.allSeats.filter((s) => s.berthStatus === "PNR").length}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-300 text-slate-700 text-[10px] font-bold tabular-nums">
                          Waiting: {bus.allSeats.filter((s) => s.berthStatus === "Waiting").length}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-300 text-rose-700 text-[10px] font-bold tabular-nums">
                          Cancelled: {bus.allSeats.filter((s) => s.berthStatus === "Cancelled").length}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#FFFFFF] border border-[#E6E8E7] text-[#141514] text-[10px] font-bold tabular-nums">
                          Empty: {bus.allSeats.filter((s) => s.berthStatus === "Empty").length}
                        </span>
                        <span className="text-sm font-bold text-[#141514] tabular-nums ml-1">
                          {formatINR(bus.farePerSeat)}/ticket
                        </span>
                        {bus.farePerSeat < bus.fullFare && (
                          <span className="text-[11px] text-[#8A8E8C] line-through tabular-nums">
                            {formatINR(bus.fullFare)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Wireframed Bus Outer Frame Filling Full Card Width */}
                    {(() => {
                      const colCount = Math.max(1, Math.ceil(seatsToShow.length / 3));
                      const row1 = seatsToShow.filter((_, idx) => idx % 3 === 0);
                      const row2 = seatsToShow.filter((_, idx) => idx % 3 === 1);
                      const row3 = seatsToShow.filter((_, idx) => idx % 3 === 2);

                      const renderBerth = (s: FleetSeatItem) => (
                        <button
                          key={s.key}
                          type="button"
                          onClick={() => setSelectedSeatKey(s.key)}
                          title={`${s.seatId} · ${s.berthStatus}${
                            s.booking ? ` · ${s.booking.passengerName} (${s.booking.pnr})` : ""
                          }`}
                          className={`w-full p-0 bg-transparent border-0 cursor-pointer transition hover:scale-105 flex items-center justify-center ${getSeatIconColor(
                            s.berthStatus,
                            selectedSeatKey === s.key
                          )}`}
                        >
                          <SleeperBerthIcon
                            className="w-full h-6 max-w-[54px]"
                            label={s.seatId}
                            isEmpty={s.berthStatus === "Empty"}
                            crossed={s.berthStatus === "Cancelled"}
                          />
                        </button>
                      );

                      return (
                        <div className="pt-2 border-t border-[#E6E8E7] space-y-1.5">
                          <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-[#8A8E8C] px-1">
                            <span>Front · Driver Cabin</span>
                            <span>Wireframed Coach · Single (L) / Aisle / Double (R)</span>
                          </div>

                          {/* Appealing Wireframed Bus Chassis with Wheel Placement & Side Mirrors */}
                          <div className="relative py-2.5 px-2">
                            {/* Front & Rear Wheel Placement (Outline-Only Light Wireframe) */}
                            <div className="pointer-events-none absolute top-0.5 left-16 w-10 h-2 rounded-t-full bg-[#FFFFFF] border-2 border-b-0 border-[#94A3B8]" />
                            <div className="pointer-events-none absolute top-0.5 right-12 w-10 h-2 rounded-t-full bg-[#FFFFFF] border-2 border-b-0 border-[#94A3B8]" />
                            <div className="pointer-events-none absolute bottom-0.5 left-16 w-10 h-2 rounded-b-full bg-[#FFFFFF] border-2 border-t-0 border-[#94A3B8]" />
                            <div className="pointer-events-none absolute bottom-0.5 right-12 w-10 h-2 rounded-b-full bg-[#FFFFFF] border-2 border-t-0 border-[#94A3B8]" />

                            {/* Side-View Mirrors (Front Top & Bottom) */}
                            <div className="pointer-events-none absolute top-1 left-2 w-3 h-1.5 rounded-full bg-[#94A3B8]" />
                            <div className="pointer-events-none absolute bottom-1 left-2 w-3 h-1.5 rounded-full bg-[#94A3B8]" />

                            <div className="w-full rounded-l-[34px] rounded-r-[18px] border-2 border-[#94A3B8] bg-[#FFFFFF] p-2 flex items-stretch gap-2 shadow-sm relative">
                              {/* Aerodynamic Front Windshield & Driver Steering Wheel Cabin */}
                              <div className="w-12 shrink-0 rounded-l-[24px] border-r-2 border-[#CBD5E1] bg-gradient-to-r from-[#EFF6FF] to-[#F8FAFC] flex flex-col items-center justify-between py-2 pr-1.5 relative">
                                <span className="w-1.5 h-3.5 rounded-full bg-amber-300 border border-amber-400 shadow-2xs" />
                                {/* Steering Wheel SVG */}
                                <svg
                                  viewBox="0 0 24 24"
                                  className="w-6 h-6 text-[#475569]"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.7"
                                >
                                  <circle cx="12" cy="12" r="9" />
                                  <circle cx="12" cy="12" r="2.2" />
                                  <line x1="12" y1="3" x2="12" y2="9.8" />
                                  <line x1="4.5" y1="16" x2="10" y2="13" />
                                  <line x1="19.5" y1="16" x2="14" y2="13" />
                                </svg>
                                <span className="w-1.5 h-3.5 rounded-full bg-amber-300 border border-amber-400 shadow-2xs" />
                              </div>

                              {/* Bus Cabin Berths Filling Full Width */}
                              <div className="flex-1 min-w-0 flex flex-col justify-center gap-1.5 py-0.5">
                                <div
                                  className="grid gap-1"
                                  style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
                                >
                                  {row1.map(renderBerth)}
                                </div>

                                <div className="border-t border-dashed border-[#CBD5E1]" />

                                <div
                                  className="grid gap-1"
                                  style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
                                >
                                  {row2.map(renderBerth)}
                                </div>

                                <div
                                  className="grid gap-1"
                                  style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
                                >
                                  {row3.map(renderBerth)}
                                </div>
                              </div>

                              {/* Rear Bus Bumper & Tail Light Strip */}
                              <div className="w-2.5 shrink-0 rounded-r-[11px] border-l border-[#CBD5E1] bg-[#F8FAFC] flex flex-col justify-between py-2 items-center">
                                <span className="w-1.5 h-3.5 rounded-full bg-rose-400" />
                                <span className="w-1 h-4 rounded-full bg-[#CBD5E1]" />
                                <span className="w-1.5 h-3.5 rounded-full bg-rose-400" />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                );
              })}

              {visibleSeats.length === 0 && (
                <div className="py-10 text-center text-sm text-[#8A8E8C]">
                  No empty seats match the selected route or location filter.
                </div>
              )}
            </div>
          </div>
        ) : (
          /* SINGLE 9 COLS: Matching Bookings Ledger (with clickable seat badges) */
          <div className="flex-1 min-h-0 flex flex-col space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div>
                <h3 className="text-sm font-semibold text-[#141514]">
                  {`${activeCategory} Bookings (${filteredBookings.length})`}
                </h3>
                <p className="text-[11px] text-[#6B706E]">
                  Click any seat badge to open its bus number, route &amp; full passenger details popup.
                </p>
              </div>
            </div>

            <div className="flex-1 min-h-0 max-h-[360px] xl:max-h-none overflow-y-auto pr-1 space-y-2">
            {filteredBookings.map((b) => {
              const isConfirmed = b.status === "Confirmed";
              const isWaiting = b.status === "Waiting";
              return (
                <div
                  key={b.pnr}
                  className={`rounded-xl border p-3 transition ${
                    isConfirmed
                      ? "bg-[#FFFFFF] border-[#E6E8E7] hover:border-[#141514]/30"
                      : isWaiting
                      ? "bg-amber-50/40 border-amber-300"
                      : "bg-[#F4F5F4]/60 border-[#FF5A26]/30"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#141514] text-[#FFFFFF] text-[11px] font-mono font-semibold">
                          <TicketIcon className="w-3 h-3" />
                          {b.pnr}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            isConfirmed
                              ? "bg-emerald-50 text-[#10B981]"
                              : isWaiting
                              ? "bg-amber-100 text-amber-700"
                              : "bg-orange-50 text-[#FF5A26]"
                          }`}
                        >
                          {isConfirmed ? (
                            <CheckCircleIcon className="w-3 h-3" />
                          ) : (
                            <XCircleIcon className="w-3 h-3" />
                          )}
                          {b.status === "Confirmed"
                            ? "PNR Seat"
                            : b.status === "Waiting"
                            ? "Waiting Seat"
                            : "Cancelled Seat"}
                        </span>
                        <span className="text-[11px] font-semibold text-[#6B706E]">
                          {b.route}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#6B706E]">
                        <span className="inline-flex items-center gap-1 text-[#141514] font-semibold">
                          <UsersIcon className="w-3.5 h-3.5 text-[#8A8E8C]" />
                          {b.passengerName} ({b.passengerAge}y · {b.passengerGender})
                        </span>
                        <span className="tabular-nums">{b.passengerPhone}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <p
                        className={`text-lg font-semibold tabular-nums ${
                          isConfirmed
                            ? "text-[#141514]"
                            : isWaiting
                            ? "text-amber-700"
                            : "text-[#FF5A26] line-through"
                        }`}
                      >
                        {formatINR(b.amount)}
                      </p>
                      <p className="text-[10px] text-[#8A8E8C]">{b.bookedAt}</p>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-[#E6E8E7] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <span className="inline-flex items-center gap-1 text-[#6B706E]">
                        <MapPinIcon className="w-3.5 h-3.5 text-[#FF5A26]" />
                        From:{" "}
                        <strong className="text-[#141514]">{b.bookingLocation}</strong>
                      </span>
                      <span className="text-[#6B706E]">
                        Booked by:{" "}
                        <strong className="text-[#141514]">{b.bookedBy}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        Seats:{" "}
                        {b.seatNumbers.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => {
                              setSelectedSeatKey(`${b.busNumber}__${s}`);
                            }}
                            className="px-2 py-0.5 rounded bg-[#F4F5F4] border border-[#E6E8E7] hover:border-[#141514] text-[11px] font-bold text-[#141514] cursor-pointer"
                          >
                            {s}
                          </button>
                        ))}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteBooking(b.pnr)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#FF5A26]/10 text-[#FF5A26] hover:bg-[#FF5A26] hover:text-[#FFFFFF] transition cursor-pointer"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                      Delete Booking
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredBookings.length === 0 && (
              <div className="py-10 text-center text-sm text-[#8A8E8C]">
                No bookings match this category or search.
              </div>
            )}
          </div>
        </div>
        )}
          </div>
        </div>
      </div>

      {/* Seat & Bus Details Popup Modal */}
      {selectedSeat && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141514]/40 backdrop-blur-xs p-4"
          onClick={() => setSelectedSeatKey(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-[#FFFFFF] border border-[#E6E8E7] p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E6E8E7]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-[#141514] text-[#FFFFFF] text-sm font-bold tabular-nums">
                  Seat {selectedSeat.seatId}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#F4F5F4] border border-[#E6E8E7] text-sm font-bold text-[#141514]">
                  <BusIcon className="w-4 h-4 text-[#FF5A26]" />
                  {selectedSeat.busNumber}
                </span>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase bg-[#F4F5F4] border border-[#E6E8E7] text-[#141514]">
                  {selectedSeat.category}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSeatKey(null)}
                aria-label="Close popup"
                className="w-8 h-8 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] hover:bg-[#141514] hover:text-[#FFFFFF] text-[#6B706E] flex items-center justify-center transition cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-[#F4F5F4] p-3">
                <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                  Route / Segment
                </p>
                <p className="font-semibold text-[#141514] mt-0.5">
                  {selectedSeat.segmentLabel}
                </p>
              </div>
              <div className="rounded-xl bg-[#F4F5F4] p-3">
                <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                  Departure &amp; Seat Fare
                </p>
                <p className="font-semibold text-[#141514] mt-0.5 tabular-nums">
                  {selectedSeat.departure} · {formatINR(selectedSeat.farePerSeat)}
                </p>
              </div>

              {selectedSeat.booking ? (
                <>
                  <div className="rounded-xl bg-[#F4F5F4] p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                      PNR Number
                    </p>
                    <p className="font-mono font-bold text-[#141514] mt-0.5">
                      {selectedSeat.booking.pnr}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F4F5F4] p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                      Passenger Details
                    </p>
                    <p className="font-semibold text-[#141514] mt-0.5">
                      {selectedSeat.booking.passengerName} (
                      {selectedSeat.booking.passengerAge}y ·{" "}
                      {selectedSeat.booking.passengerGender})
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F4F5F4] p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                      Passenger Phone
                    </p>
                    <p className="font-semibold text-[#141514] mt-0.5 tabular-nums">
                      {selectedSeat.booking.passengerPhone}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F4F5F4] p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                      Booked From Location
                    </p>
                    <p className="font-semibold text-[#141514] mt-0.5">
                      {selectedSeat.booking.bookingLocation}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F4F5F4] p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                      Booking Person Name
                    </p>
                    <p className="font-semibold text-[#141514] mt-0.5">
                      {selectedSeat.booking.bookedBy}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F4F5F4] p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                      Booked At
                    </p>
                    <p className="font-semibold text-[#141514] mt-0.5 tabular-nums">
                      {selectedSeat.booking.bookedAt}
                    </p>
                  </div>
                </>
              ) : (
                <div className="col-span-2 rounded-xl bg-[#F4F5F4] p-4 text-xs text-[#6B706E]">
                  Seat <strong className="text-[#141514]">{selectedSeat.seatId}</strong> is currently{" "}
                  <strong className="text-[#141514]">Empty / Available</strong> on bus{" "}
                  <strong className="text-[#141514]">{selectedSeat.busNumber}</strong>.
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between pt-3 border-t border-[#E6E8E7]">
              {selectedSeat.booking ? (
                <>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                      Live Ticket Amount
                    </p>
                    <p className="text-lg font-bold text-[#141514] tabular-nums">
                      {formatINR(selectedSeat.booking.amount)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteBooking(selectedSeat.booking!.pnr)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#FF5A26]/10 text-[#FF5A26] hover:bg-[#FF5A26] hover:text-[#FFFFFF] transition cursor-pointer"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                    Delete Booking
                  </button>
                </>
              ) : (
                <div className="ml-auto">
                  <button
                    type="button"
                    onClick={() => setSelectedSeatKey(null)}
                    className="px-4 py-2 rounded-full text-xs font-semibold bg-[#141514] text-[#FFFFFF] cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
