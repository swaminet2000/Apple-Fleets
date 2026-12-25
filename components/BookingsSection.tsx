"use client";

import React, { useMemo, useState } from "react";
import { formatINR, useAppStore } from "@/lib/store";
import { PassengerBooking } from "@/lib/types";
import { CommandSummaryStrip } from "./CommandSummaryStrip";
import { SectionTopBar } from "./SectionTopBar";
import {
  BusIcon,
  CheckCircleIcon,
  MapPinIcon,
  SearchIcon,
  TicketIcon,
  TrashIcon,
  UsersIcon,
  XCircleIcon,
} from "./Icons";

type SeatCategory = "PNR Seats" | "Waiting Seats" | "Cancelled Seats" | "Empty Seats";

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
  const { bookings, passengerBookings, routes, deletePassengerBooking } = useAppStore();

  const [activeCategory, setActiveCategory] = useState<SeatCategory>("PNR Seats");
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
      for (let i = 1; i <= totalSeats; i++) {
        const seatId = `S${i}`;
        const booking = seatMap.get(seatId);
        let category: SeatCategory = "Empty Seats";
        if (booking?.status === "Confirmed") category = "PNR Seats";
        else if (booking?.status === "Waiting") category = "Waiting Seats";
        else if (booking?.status === "Cancelled") category = "Cancelled Seats";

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
        emptySeats: [],
      };
      existing.totalSeats += 1;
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

  const getSeatBadgeStyle = (cat: SeatCategory, isSelected: boolean) => {
    const ring = isSelected ? "ring-2 ring-[#FF5A26] ring-offset-1" : "";
    switch (cat) {
      case "PNR Seats":
        return `bg-[#141514] text-[#FFFFFF] border border-[#141514] ${ring}`;
      case "Waiting Seats":
        return `bg-amber-50 text-amber-700 border border-amber-400 hover:bg-amber-100 ${ring}`;
      case "Cancelled Seats":
        return `bg-[#FF5A26]/15 text-[#FF5A26] border border-[#FF5A26] hover:bg-[#FF5A26]/25 ${ring}`;
      case "Empty Seats":
        return `bg-[#FFFFFF] text-[#141514] border border-[#D4D7D5] hover:border-[#141514] ${ring}`;
    }
  };

  return (
    <div className="space-y-4">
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

      {/* Live Amount Command Summary Strip */}
      <CommandSummaryStrip
        hideTimeline
        cards={[
          {
            title: "Confirmed collection",
            subtitle: "LIVE BOOKED AMOUNT",
            value: formatINR(confirmedAmount),
            badge: `${confirmedCount} Confirmed`,
            accent: "emerald",
            showTicks: true,
            tickRatio: confirmedRatio,
          },
          {
            title: "Cancelled amount",
            subtitle: "CANCELLED & REVERSED",
            value: formatINR(cancelledAmount),
            badge: `${cancelledCount} Cancelled`,
            accent: "orange",
            showTicks: true,
            tickRatio: cancelledRatio,
          },
          {
            title: "Net live collection",
            subtitle: "CONFIRMED MINUS CANCELLED",
            value: formatINR(netLiveAmount),
            variant: "wave",
            unitLabel: "Live",
            legendLabels: ["Gross", "Cancel", "Net"],
          },
        ]}
      />

      {/* Category Filter Bar (Only Empty Seats, Cancelled Seats, PNR Seats, Waiting Seats) */}
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setSelectedSeatKey(null);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#141514] text-[#FFFFFF]"
                    : "bg-[#F4F5F4] text-[#6B706E] hover:text-[#141514] border border-[#E6E8E7]"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                    active
                      ? "bg-[#FFFFFF]/20 text-[#FFFFFF]"
                      : "bg-[#FFFFFF] text-[#141514] border border-[#E6E8E7]"
                  }`}
                >
                  {categoryCounts[cat]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-1 justify-end">
          {/* Route Selector Filter */}
          <select
            value={selectedRoute}
            onChange={(e) => {
              setSelectedRoute(e.target.value);
              setSelectedSeatKey(null);
            }}
            aria-label="Filter by route"
            className="px-3.5 py-2 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-xs font-semibold text-[#141514] focus:outline-none focus:border-[#141514] cursor-pointer"
          >
            {routeOptions.map((rt) => (
              <option key={rt} value={rt}>
                {rt === "All Routes" ? "Route: All" : rt}
              </option>
            ))}
          </select>

          {/* From Location Filter */}
          <div className="relative flex items-center">
            <MapPinIcon className="w-3.5 h-3.5 text-[#10B981] absolute left-3 pointer-events-none" />
            <select
              value={fromCity}
              onChange={(e) => {
                setFromCity(e.target.value);
                setSelectedSeatKey(null);
              }}
              aria-label="Filter by From location"
              className="pl-8 pr-6 py-2 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-xs font-semibold text-[#141514] focus:outline-none focus:border-[#141514] cursor-pointer"
            >
              {fromOptions.map((city) => (
                <option key={city} value={city}>
                  {city === "All From" ? "From: All" : `From: ${city}`}
                </option>
              ))}
            </select>
          </div>

          {/* To Location Filter */}
          <div className="relative flex items-center">
            <MapPinIcon className="w-3.5 h-3.5 text-[#FF5A26] absolute left-3 pointer-events-none" />
            <select
              value={toCity}
              onChange={(e) => {
                setToCity(e.target.value);
                setSelectedSeatKey(null);
              }}
              aria-label="Filter by To location"
              className="pl-8 pr-6 py-2 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-xs font-semibold text-[#141514] focus:outline-none focus:border-[#141514] cursor-pointer"
            >
              {toOptions.map((city) => (
                <option key={city} value={city}>
                  {city === "All To" ? "To: All" : `To: ${city}`}
                </option>
              ))}
            </select>
          </div>

          {/* Via Location Filter */}
          <div className="relative flex items-center">
            <MapPinIcon className="w-3.5 h-3.5 text-[#6B706E] absolute left-3 pointer-events-none" />
            <select
              value={viaCity}
              onChange={(e) => {
                setViaCity(e.target.value);
                setSelectedSeatKey(null);
              }}
              aria-label="Filter by Via location"
              className="pl-8 pr-6 py-2 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-xs font-semibold text-[#141514] focus:outline-none focus:border-[#141514] cursor-pointer"
            >
              {viaOptions.map((city) => (
                <option key={city} value={city}>
                  {city === "All Via" ? "Via: All" : `Via: ${city}`}
                </option>
              ))}
            </select>
          </div>

          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <SearchIcon className="w-4 h-4 text-[#8A8E8C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search seat, PNR, passenger..."
              className="w-full pl-9 pr-4 py-2 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-xs text-[#141514] placeholder:text-[#8A8E8C] focus:outline-none focus:border-[#141514]"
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
                setSelectedRoute("All Routes");
                setFromCity("All From");
                setToCity("All To");
                setViaCity("All Via");
                setSearchQuery("");
                setSelectedSeatKey(null);
              }}
              className="px-3 py-2 rounded-full bg-[#F4F5F4] hover:bg-[#141514] hover:text-[#FFFFFF] border border-[#E6E8E7] text-xs font-semibold text-[#6B706E] transition cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Workspace: Category Seat Grid + Clicked Seat Bus Details / Ledger */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT 5 COLS: Seats by Category (No bus number tabs) */}
        <div className="xl:col-span-5 bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[#141514]">
                {activeCategory} ({visibleSeats.length})
              </h3>
              <p className="text-xs text-[#6B706E]">
                Click any seat below to view its bus number &amp; full details.
              </p>
            </div>
          </div>

          {/* Unified Seat Grid */}
          <div className="rounded-2xl bg-[#F4F5F4] border border-[#E6E8E7] p-4 max-h-[460px] overflow-y-auto">
            {visibleSeats.length > 0 ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {visibleSeats.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setSelectedSeatKey(item.key)}
                    title={
                      item.booking
                        ? `${item.seatId} · ${item.busNumber} · ${item.booking.passengerName}`
                        : `${item.seatId} · ${item.busNumber} · Empty Seat`
                    }
                    className={`px-2 py-2 rounded-xl transition cursor-pointer flex flex-col items-center justify-center leading-tight ${getSeatBadgeStyle(
                      item.category,
                      selectedSeatKey === item.key
                    )}`}
                  >
                    <span className="text-xs font-bold tabular-nums">{item.seatId}</span>
                    <span className="text-[9px] font-mono opacity-80 truncate max-w-full mt-0.5">
                      {item.busNumber}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center text-xs text-[#8A8E8C]">
                No seats found in {activeCategory}.
              </div>
            )}
          </div>

          <p className="text-xs text-[#8A8E8C]">
            Click any seat above to open a popup with its <strong className="text-[#141514]">Bus Number</strong>, route, and passenger details.
          </p>
        </div>

        {/* RIGHT 7 COLS: Available Tickets by Route OR Matching Bookings Ledger */}
        <div className="xl:col-span-7 bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-5 shadow-xs space-y-4">
          {activeCategory === "Empty Seats" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-[#141514]">
                    Available Tickets by Selected Route ({availableTicketsByBus.reduce((s, r) => s + r.emptySeats.length, 0)} Available)
                  </h3>
                  <p className="text-xs text-[#6B706E]">
                    Shows available seats, fare, and departure for the selected route or location. Click any seat to view full bus details.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {availableTicketsByBus.map((bus) => (
                  <div
                    key={bus.busNumber}
                    className="rounded-2xl border border-[#E6E8E7] bg-[#FFFFFF] p-4 space-y-3"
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

                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#10B981] text-xs font-bold tabular-nums">
                          {bus.emptySeats.length} / {bus.totalSeats} Available
                        </span>
                        <span className="text-sm font-bold text-[#141514] tabular-nums">
                          {formatINR(bus.farePerSeat)}/ticket
                        </span>
                        {bus.farePerSeat < bus.fullFare && (
                          <span className="text-[11px] text-[#8A8E8C] line-through tabular-nums">
                            {formatINR(bus.fullFare)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#E6E8E7]">
                      {bus.emptySeats.slice(0, 18).map((s) => (
                        <button
                          key={s.key}
                          type="button"
                          onClick={() => setSelectedSeatKey(s.key)}
                          className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] hover:border-[#141514] text-[11px] font-bold text-[#141514] tabular-nums cursor-pointer"
                        >
                          {s.seatId}
                        </button>
                      ))}
                      {bus.emptySeats.length > 18 && (
                        <span className="px-2.5 py-1 text-[11px] font-semibold text-[#8A8E8C]">
                          +{bus.emptySeats.length - 18} more seats
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                {availableTicketsByBus.length === 0 && (
                  <div className="py-10 text-center text-sm text-[#8A8E8C]">
                    No routes match the selected route or location filter.
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-[#141514]">
                    {`${activeCategory} Bookings (${filteredBookings.length})`}
                  </h3>
                  <p className="text-xs text-[#6B706E]">
                    Click any seat badge to highlight its bus number &amp; details on the left.
                  </p>
                </div>
              </div>

          <div className="space-y-3">
            {filteredBookings.map((b) => {
              const isConfirmed = b.status === "Confirmed";
              const isWaiting = b.status === "Waiting";
              return (
                <div
                  key={b.pnr}
                  className={`rounded-2xl border p-4 transition ${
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
                              const cat: SeatCategory =
                                b.status === "Confirmed"
                                  ? "PNR Seats"
                                  : b.status === "Waiting"
                                  ? "Waiting Seats"
                                  : "Cancelled Seats";
                              setActiveCategory(cat);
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
            </>
          )}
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
                className="w-8 h-8 rounded-full bg-[#F4F5F4] hover:bg-[#141514] hover:text-[#FFFFFF] text-[#6B706E] flex items-center justify-center text-sm font-bold transition cursor-pointer"
              >
                ✕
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
