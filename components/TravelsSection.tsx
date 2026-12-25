"use client";

import React, { useState } from "react";
import { formatINR, useAppStore } from "@/lib/store";
import { DailyRoute } from "@/lib/types";
import { CloseIcon, MapPinIcon, PlusIcon, TicketIcon } from "./Icons";
import { CommandSummaryStrip } from "./CommandSummaryStrip";
import {
  TIMELINE_CONFIG,
  TimelinePeriod,
  TimelineSelector,
} from "./TimelineSelector";
import {
  MaterialButton,
  MaterialSelect,
  MaterialTextArea,
  MaterialTextField,
} from "./MaterialForm";

type TravelTab =
  | "routes"
  | "bookings"
  | "cancellations-refunds";

export default function TravelsSection({ onBack }: { onBack?: () => void }) {
  const {
    currentUser,
    routes,
    bookings,
    cancelledTickets,
    refundTickets,
    announcements,
    buses,
    addRoute,
    updateRoute,
    deleteRoute,
    processRefund,
    addAnnouncement,
    toggleAnnouncement,
    deleteAnnouncement,
  } = useAppStore();

  const [tab, setTab] = useState<TravelTab>("routes");
  const [selectedBookingBus, setSelectedBookingBus] = useState(
    bookings[0]?.busNumber || "MH-01-AT-1024"
  );
  const [bookingPeriod, setBookingPeriod] = useState<TimelinePeriod>("Today");

  // Add / Edit Route form (Manager)
  const [showRouteModal, setShowRouteModal] = useState(false);
  const [editingRouteId, setEditingRouteId] = useState<string | null>(null);
  const [rtCode, setRtCode] = useState("");
  const [rtOrigin, setRtOrigin] = useState("Mumbai");
  const [rtDest, setRtDest] = useState("Goa");
  const [rtVia, setRtVia] = useState("Panvel • Chiplun • Kolhapur");
  const [rtDist, setRtDist] = useState("585");
  const [rtDep, setRtDep] = useState("08:30 PM");
  const [rtArr, setRtArr] = useState("08:00 AM");
  const [rtFare, setRtFare] = useState("1350");
  const [rtBus, setRtBus] = useState(buses[0]?.busNumber || "MH-01-AT-1024");
  const [rtDriver, setRtDriver] = useState("Assigned Driver");
  const [rtStatus, setRtStatus] = useState<DailyRoute["status"]>("On Time");

  const startEditRoute = (rt: DailyRoute) => {
    setEditingRouteId(rt.id);
    setRtCode(rt.routeCode);
    setRtOrigin(rt.origin);
    setRtDest(rt.destination);
    setRtVia(rt.viaCities);
    setRtDist(String(rt.distanceKm));
    setRtDep(rt.departureTime);
    setRtArr(rt.arrivalTime);
    setRtFare(String(rt.fare));
    setRtBus(rt.busNumber);
    setRtDriver(rt.driverName);
    setRtStatus(rt.status);
    setShowRouteModal(true);
  };

  const resetRouteForm = () => {
    setShowRouteModal(false);
    setEditingRouteId(null);
    setRtCode("");
    setRtOrigin("Mumbai");
    setRtDest("Goa");
    setRtVia("Panvel • Chiplun • Kolhapur");
    setRtDist("585");
    setRtDep("08:30 PM");
    setRtArr("08:00 AM");
    setRtFare("1350");
    setRtBus(buses[0]?.busNumber || "MH-01-AT-1024");
    setRtDriver("Assigned Driver");
    setRtStatus("On Time");
  };

  const role = currentUser?.role || "Driver";
  const isManager = role === "Manager";
  const canProcessRefund = role === "Manager" || role === "Accountant";
  const canSeeFinancialBookings = role === "Manager" || role === "Accountant";

  const totalBookingsCount = bookings.reduce((sum, b) => sum + b.bookedSeats, 0);
  const totalSeatsCapacity = bookings.reduce((sum, b) => sum + b.totalSeats, 0);
  const totalRevenue = bookings.reduce((sum, b) => sum + b.revenue, 0);
  const pendingRefundsCount = refundTickets.filter((r) => r.status === "Pending").length;

  const tabs: { id: TravelTab; label: string }[] = [
    { id: "routes", label: `Daily Routes (${routes.length})` },
    { id: "bookings", label: `Bookings (${totalBookingsCount})` },
    {
      id: "cancellations-refunds",
      label: `Cancelled & Refunds (${cancelledTickets.length} / ${pendingRefundsCount} Pending)`,
    },
  ];

  const travelTabsBar = (
    <div className="inline-flex flex-wrap items-center gap-1 bg-[#FFFFFF] p-1 rounded-full border border-[#E6E8E7] shadow-xs">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => setTab(t.id)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
            tab === t.id
              ? "bg-[#141514] text-[#FFFFFF] shadow-xs"
              : "text-[#6B706E] hover:text-[#141514]"
          }`}
        >
          {tab === t.id && <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A26]" />}
          {t.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Single-Line Unified Top Bar: Back Arrow + Breadcrumb + KPIs + Add Route */}
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] px-4 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 shrink-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to Dashboard"
              title="Back to Dashboard"
              className="w-8 h-8 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] hover:bg-[#141514] hover:text-[#FFFFFF] text-[#141514] text-sm font-bold flex items-center justify-center transition cursor-pointer shrink-0"
            >
              ←
            </button>
          )}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs whitespace-nowrap">
            <button
              type="button"
              onClick={onBack}
              className="text-[#8A8E8C] hover:text-[#141514] font-medium transition cursor-pointer"
            >
              Dashboard
            </button>
            <span className="text-[#8A8E8C]">/</span>
            <span className="font-bold text-[#141514]">Travels</span>
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-2 text-[11px] font-semibold">
            <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-[#141514] tabular-nums">
              {totalBookingsCount}/{totalSeatsCapacity} Booked
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-rose-600 tabular-nums">
              {cancelledTickets.length} Cancelled
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-amber-600 tabular-nums">
              {pendingRefundsCount} Refunds
            </span>
          </div>

          {tab === "routes" && isManager && (
            <MaterialButton
              type="button"
              variant="filled"
              className="!px-4 !py-1.5 !text-xs whitespace-nowrap"
              onClick={() => {
                resetRouteForm();
                setShowRouteModal(true);
              }}
            >
              <PlusIcon className="w-3.5 h-3.5" />
              Add New Daily Route
            </MaterialButton>
          )}
        </div>
      </div>

      {/* TAB 1: DAILY ROUTES */}
      {tab === "routes" && (
        <div className="space-y-4">
          <CommandSummaryStrip
            leftSlot={travelTabsBar}
            cards={[
              {
                title: "Active corridors",
                subtitle: "Origin: Chalisgaon Hub",
                value: routes.length,
                badge: "Pan-India",
                accent: "emerald",
                showTicks: true,
                tickRatio: 0.88,
              },
              {
                title: "Total route distance",
                subtitle: "Combined daily network",
                value: `${routes.reduce((s, r) => s + r.distanceKm, 0).toLocaleString("en-IN")} km`,
                badge: "Trunk Lines",
                accent: "orange",
                showTicks: true,
                tickRatio: 0.72,
              },
              {
                title: "Avg route fare",
                subtitle: "Standard sleeper / seater",
                value: formatINR(
                  Math.round(
                    routes.reduce((s, r) => s + r.fare, 0) / Math.max(1, routes.length)
                  )
                ),
                badge: "Tariff",
                variant: "wave",
              },
            ]}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {routes.map((rt) => (
              <div
                key={rt.id}
                className="bg-[#FFFFFF] rounded-xl border border-[#E6E8E7] p-3.5 shadow-xs flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-[#FF5A26] uppercase tracking-wider">
                      {rt.routeCode}
                    </span>
                    <h3 className="text-sm font-bold text-[#141514] mt-0.5 flex items-center gap-1.5 truncate">
                      <MapPinIcon className="w-3.5 h-3.5 text-[#FF5A26] shrink-0" />
                      <span className="truncate">
                        {rt.origin} → {rt.destination}
                      </span>
                    </h3>
                    <p className="text-[11px] text-[#8A8E8C] mt-0.5 truncate" title={rt.viaCities}>
                      Via: {rt.viaCities}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                      rt.status === "On Time"
                        ? "bg-[#F4F5F4] text-[#141514]"
                        : rt.status === "Departed"
                        ? "bg-sky-50 text-sky-700"
                        : rt.status === "Boarding"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {rt.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 mt-2.5 pt-2.5 border-t border-[#E6E8E7] text-[11px]">
                  <div>
                    <span className="text-[#8A8E8C]">Dep: </span>
                    <span className="font-semibold text-[#141514] tabular-nums">{rt.departureTime}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[#8A8E8C]">Fare: </span>
                    <span className="font-bold text-[#141514] tabular-nums">{formatINR(rt.fare)}</span>
                  </div>
                  <div>
                    <span className="text-[#8A8E8C]">Arr: </span>
                    <span className="font-semibold text-[#141514] tabular-nums">{rt.arrivalTime}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[#8A8E8C]">Dist: </span>
                    <span className="font-semibold text-[#141514] tabular-nums">{rt.distanceKm} km</span>
                  </div>
                </div>

                <div className="mt-2.5 pt-2 border-t border-[#E6E8E7] flex items-center justify-between gap-2 text-[11px] text-[#8A8E8C]">
                  <span className="truncate">
                    <strong className="text-[#141514]">{rt.busNumber}</strong> · {rt.driverName}
                  </span>
                  {isManager && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditRoute(rt)}
                        className="px-2 py-1 rounded-md bg-[#F4F5F4] hover:bg-[#E6E8E7] text-[#141514] text-[10px] font-semibold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (editingRouteId === rt.id) resetRouteForm();
                          deleteRoute(rt.id);
                        }}
                        className="px-2 py-1 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {isManager && showRouteModal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#141514]/40 backdrop-blur-xs p-4"
              onClick={resetRouteForm}
            >
              <form
                onClick={(e) => e.stopPropagation()}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!rtOrigin.trim() || !rtDest.trim()) return;
                  const payload = {
                    routeCode:
                      rtCode.trim().toUpperCase() ||
                      `AT-${rtOrigin.slice(0, 3).toUpperCase()}-${rtDest.slice(0, 3).toUpperCase()}`,
                    origin: rtOrigin,
                    destination: rtDest,
                    viaCities: rtVia,
                    distanceKm: Number(rtDist) || 300,
                    departureTime: rtDep,
                    arrivalTime: rtArr,
                    fare: Number(rtFare) || 900,
                    busNumber: rtBus,
                    driverName: rtDriver,
                    status: rtStatus,
                  };
                  if (editingRouteId) {
                    updateRoute(editingRouteId, payload);
                  } else {
                    addRoute(payload);
                  }
                  resetRouteForm();
                }}
                className="w-full max-w-3xl bg-[#FFFFFF] rounded-3xl border border-[#E6E8E7] p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E6E8E7]">
                  <h3 className="text-base font-bold text-[#141514] flex items-center gap-2">
                    <PlusIcon className="w-4 h-4 text-[#FF5A26]" />
                    {editingRouteId
                      ? `Edit Route (${rtCode || editingRouteId})`
                      : "Add New Pan-India Daily Route (Manager)"}
                  </h3>
                  <button
                    type="button"
                    onClick={resetRouteForm}
                    aria-label="Close popup"
                    className="w-8 h-8 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] hover:bg-[#141514] hover:text-[#FFFFFF] text-[#6B706E] flex items-center justify-center transition cursor-pointer"
                  >
                    <CloseIcon className="w-4 h-4" />
                  </button>
                </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <MaterialTextField
                  label="Origin City"
                  type="text"
                  value={rtOrigin}
                  onChange={(e) => setRtOrigin(e.target.value)}
                  placeholder="Origin City"
                />
                <MaterialTextField
                  label="Destination City"
                  type="text"
                  value={rtDest}
                  onChange={(e) => setRtDest(e.target.value)}
                  placeholder="Destination City"
                />
                <MaterialTextField
                  label="Via Cities"
                  type="text"
                  value={rtVia}
                  onChange={(e) => setRtVia(e.target.value)}
                  placeholder="Via Cities"
                  containerClassName="col-span-2"
                />
                <MaterialTextField
                  label="Departure"
                  type="text"
                  value={rtDep}
                  onChange={(e) => setRtDep(e.target.value)}
                  placeholder="Departure"
                />
                <MaterialTextField
                  label="Arrival"
                  type="text"
                  value={rtArr}
                  onChange={(e) => setRtArr(e.target.value)}
                  placeholder="Arrival"
                />
                <MaterialTextField
                  label="Fare (₹)"
                  type="number"
                  value={rtFare}
                  onChange={(e) => setRtFare(e.target.value)}
                  placeholder="Fare ₹"
                />
                <MaterialSelect
                  label="Assigned Bus"
                  value={rtBus}
                  onChange={(e) => setRtBus(e.target.value)}
                >
                  {buses
                    .filter((b) => b.status !== "Sold")
                    .map((b) => (
                      <option key={b.busNumber} value={b.busNumber}>
                        {b.busNumber}
                      </option>
                    ))}
                </MaterialSelect>
                <MaterialTextField
                  label="Distance (km)"
                  type="number"
                  value={rtDist}
                  onChange={(e) => setRtDist(e.target.value)}
                  placeholder="Distance (km)"
                />
                <MaterialTextField
                  label="Driver Name"
                  type="text"
                  value={rtDriver}
                  onChange={(e) => setRtDriver(e.target.value)}
                  placeholder="Driver Name"
                />
                <MaterialSelect
                  label="Route Status"
                  value={rtStatus}
                  onChange={(e) => setRtStatus(e.target.value as DailyRoute["status"])}
                  containerClassName="col-span-2"
                >
                  <option value="On Time">On Time</option>
                  <option value="Boarding">Boarding</option>
                  <option value="Departed">Departed</option>
                  <option value="Delayed">Delayed</option>
                </MaterialSelect>
              </div>
              <div className="mt-5 pt-3 border-t border-[#E6E8E7] flex items-center justify-end gap-2.5">
                <MaterialButton
                  type="button"
                  variant="outlined"
                  onClick={resetRouteForm}
                >
                  Cancel
                </MaterialButton>
                <MaterialButton type="submit" variant="filled">
                  {editingRouteId ? "Save Route Changes" : "Publish Daily Route"}
                </MaterialButton>
              </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: BOOKINGS TODAY (CHARGING HUBS / COMMAND CENTER STYLE) */}
      {tab === "bookings" && (() => {
        const activeBooking =
          bookings.find((b) => b.busNumber === selectedBookingBus) || bookings[0];
        const activePct = activeBooking
          ? Math.round((activeBooking.bookedSeats / activeBooking.totalSeats) * 100)
          : 0;
        const occPct = Math.round(
          (totalBookingsCount / Math.max(1, totalSeatsCapacity)) * 100
        );
        const onlineSeats = Math.round(totalBookingsCount * 0.62);
        const counterSeats = totalBookingsCount - onlineSeats;
        const pendingRefundAmt = refundTickets
          .filter((r) => r.status === "Pending")
          .reduce((sum, r) => sum + r.refundAmount, 0);
        const tl = TIMELINE_CONFIG[bookingPeriod];
        const scaledTotal = Math.round(totalBookingsCount * tl.multiplier);
        const scaledRevenue = Math.round(totalRevenue * tl.multiplier);

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {travelTabsBar}
              <TimelineSelector value={bookingPeriod} onChange={setBookingPeriod} />
            </div>
            {/* TOP ROW: 7-col Visual Hub + 5-col Mix & Coaches Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              {/* Top Left: Visual Coach Hub Showcase */}
              <div className="xl:col-span-7 relative rounded-[24px] border border-[#E6E8E7] bg-[#EFEFED] overflow-hidden min-h-[380px] shadow-xs">
                <img
                  src="/vehicles/ac-sleeper.jpg"
                  alt="Apple Travellers Chalisgaon Coach Terminal"
                  className="w-full h-full object-cover min-h-[380px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141514]/55 via-transparent to-[#141514]/20" />

                {/* Hub Filter Pills */}
                <div className="absolute top-4 left-4 flex flex-wrap gap-1.5 z-10">
                  {["Chalisgaon", "Delhi", "Kolkata", "Mumbai"].map((hub, i) => (
                    <span
                      key={hub}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-sm ${
                        i === 0
                          ? "bg-[#141514] text-[#FFFFFF]"
                          : "bg-[#FFFFFF]/90 text-[#141514]"
                      }`}
                    >
                      {hub}
                    </span>
                  ))}
                </div>

                {/* Floating Bay Percentage Badges */}
                <div className="hidden sm:flex absolute top-20 left-5 gap-2.5 z-10">
                  {bookings.slice(0, 3).map((b, idx) => {
                    const p = Math.round((b.bookedSeats / b.totalSeats) * 100);
                    const isSel = b.busNumber === activeBooking?.busNumber;
                    return (
                      <button
                        key={b.busNumber}
                        type="button"
                        onClick={() => setSelectedBookingBus(b.busNumber)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-bold shadow-lg transition cursor-pointer ${
                          isSel
                            ? "bg-[#141514] text-[#FFFFFF] ring-2 ring-[#FF5A26]"
                            : "bg-[#FFFFFF]/95 text-[#141514]"
                        }`}
                      >
                        Bay 0{idx + 1} · <span className="text-[#FF5A26]">{p}%</span>
                      </button>
                    );
                  })}
                </div>

                {/* Floating Selected Coach Booking Card */}
                {activeBooking && (
                  <div className="relative sm:absolute sm:bottom-4 sm:right-4 sm:w-[310px] m-4 sm:m-0 bg-[#FFFFFF]/95 backdrop-blur-md rounded-2xl border border-[#E6E8E7] shadow-xl p-4 space-y-3 z-10">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-sm text-[#141514] tabular-nums">
                          {activeBooking.busNumber}
                        </h4>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8A8E8C]">
                          {activeBooking.route}
                        </p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[10px] font-bold">
                        Confirmed
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs pt-2 border-t border-[#E6E8E7]">
                      <div className="flex justify-between">
                        <span className="text-[#8A8E8C] text-[11px] uppercase">Occupancy</span>
                        <strong className="tabular-nums text-[#141514]">{activePct}%</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#8A8E8C] text-[11px] uppercase">Booked Seats</span>
                        <strong className="tabular-nums text-[#141514]">
                          {activeBooking.bookedSeats} / {activeBooking.totalSeats}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#8A8E8C] text-[11px] uppercase">Travel Date</span>
                        <strong className="tabular-nums text-[#141514]">
                          {activeBooking.date}
                        </strong>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E6E8E7]">
                      <div className="px-3 py-1.5 rounded-xl bg-[#141514] text-[#FFFFFF] text-xs font-bold tabular-nums">
                        {canSeeFinancialBookings
                          ? formatINR(activeBooking.revenue)
                          : `${activeBooking.bookedSeats} Seats`}
                      </div>
                      <button
                        type="button"
                        onClick={() => setTab("routes")}
                        className="px-3.5 py-1.5 rounded-xl bg-[#F4F5F4] hover:bg-[#FF5A26] hover:text-[#FFFFFF] text-[#141514] text-xs font-semibold transition cursor-pointer"
                      >
                        View Route →
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Top Right: Booking Mix + Coaches Grid */}
              <div className="xl:col-span-5 flex flex-col gap-5">
                {/* Booking Mix Card (Light Thin-Line Wave Design) */}
                <div className="bg-[#FFFFFF] text-[#141514] rounded-2xl border border-[#E6E8E7] p-5 flex flex-col justify-between shadow-xs">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#141514]">
                          Booking mix
                        </h3>
                        <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                          {bookingPeriod} · Online vs Counter
                        </p>
                      </div>
                      <span className="w-7 h-7 rounded-lg bg-[#F4F5F4] text-[#8A8E8C] flex items-center justify-center text-xs font-bold">
                        ⤢
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-light text-[#141514] tabular-nums">
                          {scaledTotal.toLocaleString("en-IN")}
                        </span>
                        <span className="text-[11px] text-[#8A8E8C]">Seats</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-[10px] font-medium text-[#8A8E8C]">
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2 h-[2px] bg-[#141514]" /> Counter
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2 h-[2px] bg-[#FF5A26]" /> Online
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2 h-[2px] bg-[#10B981]" /> Direct
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Dense Multi-Color Thin Bar Wave */}
                  <div className="mt-4 space-y-1.5">
                    <div className="h-16 flex items-end justify-between gap-[2px]">
                      {[
                        28, 42, 48, 56, 64, 70, 62, 74, 82, 76, 66, 58, 68, 76, 84, 72, 60, 52,
                        44, 56, 64, 74, 82, 88, 78, 70, 62, 54, 68, 76, 80, 72, 62, 52, 46, 58,
                        72, 78, 84, 74, 66, 56, 48, 58, 66, 54, 46, 52,
                      ].map((h, i) => {
                        const color =
                          i >= 36
                            ? "#E6E8E7"
                            : i >= 18 && i <= 25
                            ? "#10B981"
                            : i === 3 || i === 11 || i === 17 || i === 28 || i === 35
                            ? "#FF5A26"
                            : "#141514";
                        return (
                          <div
                            key={i}
                            className="relative flex-1 flex flex-col items-center h-full justify-end"
                          >
                            {i === 23 && (
                              <span className="text-[8px] text-[#FF5A26] leading-none mb-0.5">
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
                    <div className="flex justify-between text-[9px] text-[#8A8E8C] tabular-nums">
                      {tl.axis.map((lbl) => (
                        <span key={lbl}>{lbl}</span>
                      ))}
                    </div>
                    <div className="flex justify-between text-[10px] pt-1 border-t border-[#E6E8E7]">
                      <span className="text-[#8A8E8C] tabular-nums">
                        Counter: {counterSeats} (38%)
                      </span>
                      <span className="font-semibold text-[#FF5A26] tabular-nums">
                        Online: {onlineSeats} (62%)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Coaches / Bays Grid */}
                <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-5 space-y-3 shadow-xs flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-[#141514]">Coach bays</h3>
                      <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                        Per-bus seat allocation
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-[#8A8E8C]">
                      <span>● Filling</span>
                      <span className="text-[#FF5A26]">● Alert</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {bookings.map((b) => {
                      const pct = Math.round((b.bookedSeats / b.totalSeats) * 100);
                      const isSel = b.busNumber === activeBooking?.busNumber;
                      return (
                        <button
                          key={b.busNumber}
                          type="button"
                          onClick={() => setSelectedBookingBus(b.busNumber)}
                          className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                            isSel
                              ? "bg-[#F4F5F4] border-[#141514]"
                              : "bg-[#FFFFFF] border-[#E6E8E7] hover:border-[#141514]/30"
                          }`}
                        >
                          <p className="text-[10px] font-bold text-[#8A8E8C] truncate">
                            {b.busNumber}
                          </p>
                          <div className="flex items-center justify-between gap-1.5 mt-1">
                            <span className="text-sm font-semibold text-[#141514] tabular-nums">
                              {pct}%
                            </span>
                            <div className="flex-1 h-1 bg-[#E6E8E7] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-sky-600 rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setTab("cancellations-refunds")}
                      className="text-left p-2.5 rounded-xl border border-[#E6E8E7] bg-[#FFFFFF] hover:border-[#FF5A26] cursor-pointer"
                    >
                      <p className="text-[10px] font-bold text-[#8A8E8C]">CANCELLED</p>
                      <p className="text-sm font-semibold text-rose-600 mt-1 tabular-nums">
                        {cancelledTickets.length} PNR
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("cancellations-refunds")}
                      className="text-left p-2.5 rounded-xl border border-[#E6E8E7] bg-orange-50/50 hover:border-[#FF5A26] cursor-pointer"
                    >
                      <p className="text-[10px] font-bold text-[#8A8E8C]">REFUNDS</p>
                      <p className="text-sm font-semibold text-[#FF5A26] mt-1 tabular-nums">
                        {pendingRefundsCount} Pending
                      </p>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* BOTTOM ROW: Light Thin-Line / Wave Card Strip */}
            <CommandSummaryStrip
              cards={[
                {
                  title: "Seat utilisation",
                  subtitle: "HOURLY DEPARTURE SLOTS",
                  value: `${occPct}%`,
                  badge: `${scaledTotal} Booked`,
                  accent: "emerald",
                  showTicks: true,
                  tickRatio: occPct / 100,
                },
                {
                  title: "Bookings total",
                  subtitle: "PASSENGER SEAT BOOKINGS",
                  value: scaledTotal.toLocaleString("en-IN"),
                  badge: `${bookings.length} Coaches`,
                  accent: "dark",
                  showTicks: true,
                  tickRatio: 0.72,
                },
                {
                  title: "Financials",
                  subtitle: `TICKET REVENUE · ${pendingRefundsCount} PENDING REFUNDS`,
                  value: canSeeFinancialBookings ? formatINR(scaledRevenue) : "Restricted",
                  variant: "wave",
                  unitLabel: "Rev.",
                  legendLabels: ["Rev", "Refund", "Net"],
                },
              ]}
            />
          </div>
        );
      })()}

      {/* TAB 3: CANCELLED TICKETS & REFUND TICKETS */}
      {tab === "cancellations-refunds" && (
        <div className="space-y-5">
          <CommandSummaryStrip
            leftSlot={travelTabsBar}
            cards={[
              {
                title: "Cancelled tickets",
                subtitle: "PNR cancellations",
                value: cancelledTickets.length,
                badge: "Logged",
                accent: "orange",
                showTicks: true,
                tickRatio: 0.35,
              },
              {
                title: "Processed refunds",
                subtitle: "Settled to passengers",
                value: refundTickets.filter((r) => r.status === "Processed").length,
                badge: "Completed",
                accent: "emerald",
                showTicks: true,
                tickRatio:
                  refundTickets.filter((r) => r.status === "Processed").length /
                  Math.max(1, refundTickets.length),
              },
              {
                title: "Pending refund value",
                subtitle: "Awaiting accountant action",
                value: formatINR(
                  refundTickets
                    .filter((r) => r.status === "Pending")
                    .reduce((s, r) => s + r.refundAmount, 0)
                ),
                badge: `${pendingRefundsCount} Pending`,
                accent: "dark",
                showTicks: true,
                tickRatio: 0.6,
              },
            ]}
          />
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] overflow-hidden">
            <div className="p-5 border-b border-[#E6E8E7]">
              <h3 className="text-lg font-bold text-[#141514]">Cancelled Tickets</h3>
              <p className="text-xs text-[#8A8E8C]">
                Passenger cancellations logged across Pan-India routes
              </p>
            </div>
            <div className="divide-y divide-[#E6E8E7]">
              {cancelledTickets.map((c) => (
                <div key={c.pnr} className="p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700">
                        PNR: {c.pnr}
                      </span>
                      <span className="text-xs text-[#8A8E8C]">{c.busNumber}</span>
                    </div>
                    <p className="font-semibold text-[#141514] text-sm mt-1">
                      {c.passengerName} · {c.route}
                    </p>
                    <p className="text-xs text-[#8A8E8C] mt-0.5">
                      Reason: {c.reason} • Cancelled: {c.cancelledAt}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-[#141514] text-sm">
                      {formatINR(c.ticketAmount)}
                    </p>
                    <p className="text-[11px] text-[#8A8E8C]">{c.travelDate}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] overflow-hidden">
            <div className="p-5 border-b border-[#E6E8E7]">
              <h3 className="text-lg font-bold text-[#141514]">Refund Tickets</h3>
              <p className="text-xs text-[#8A8E8C]">
                Accountant &amp; Manager can process pending passenger refunds
              </p>
            </div>
            <div className="divide-y divide-[#E6E8E7]">
              {refundTickets.map((r) => (
                <div
                  key={r.refundId}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#F4F5F4] text-[#141514]">
                        {r.refundId}
                      </span>
                      <span className="text-xs text-[#8A8E8C]">PNR: {r.pnr}</span>
                      <span className="text-xs text-[#8A8E8C]">• {r.paymentMode}</span>
                    </div>
                    <p className="font-semibold text-[#141514] text-sm mt-1">
                      {r.passengerName} —{" "}
                      <span className="text-[#FF5A26] font-bold">
                        {formatINR(r.refundAmount)}
                      </span>
                    </p>
                    <p className="text-xs text-[#8A8E8C] mt-0.5">
                      Requested: {r.requestedAt}
                      {r.processedAt ? ` • Processed: ${r.processedAt}` : ""}
                    </p>
                  </div>
                  {r.status === "Processed" ? (
                    <span className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F4F5F4] text-[#141514] shrink-0">
                      ✓ Refund Processed
                    </span>
                  ) : canProcessRefund ? (
                    <button
                      type="button"
                      onClick={() => processRefund(r.refundId)}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FF5A26] hover:bg-[#E44B1B] text-[#FFFFFF] cursor-pointer shrink-0"
                    >
                      Process Refund
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-50 text-amber-700 shrink-0">
                      Pending
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
