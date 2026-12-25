"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { formatINR, useAppStore } from "@/lib/store";
import AuthScreen from "./AuthScreen";
import VehiclesSection from "./VehiclesSection";
import TravelsSection from "./TravelsSection";
import BookingsSection from "./BookingsSection";
import FuelSection from "./FuelSection";
import AnnouncementsSection from "./AnnouncementsSection";
import ProfitExpensesSection from "./ProfitExpensesSection";
import StaffSection from "./StaffSection";
import CommandCenterHero from "./CommandCenterHero";
import ChalisgaonChatSection from "./ChalisgaonChatSection";
import {
  TIMELINE_CONFIG,
  TimelinePeriod,
  TimelineSelector,
} from "./TimelineSelector";
import {
  BusIcon,
  FuelIcon,
  LogOutIcon,
  MapPinIcon,
  MegaphoneIcon,
  MessageCircleIcon,
  NavigationIcon,
  TicketIcon,
  UsersIcon,
  WalletIcon,
} from "./Icons";

type SectionKey =
  | "overview"
  | "vehicles"
  | "travels"
  | "bookings"
  | "fuel"
  | "announcements"
  | "profit"
  | "staff"
  | "chat";

export default function DashboardShell() {
  const {
    hydrated,
    currentUser,
    users,
    buses,
    maintenance,
    repairs,
    accidents,
    petrolLogs,
    bookings,
    routes,
    passengerBookings,
    cancelledTickets,
    refundTickets,
    liveTracking,
    staff,
    lastSavedMessage,
    logout,
    resetDemoData,
  } = useAppStore();
  const [activeSection, setActiveSection] = useState<SectionKey>("overview");
  const [highlightedBus, setHighlightedBus] = useState<string>(
    liveTracking[0]?.busNumber || "MH-01-AT-1024"
  );
  const [dashPeriod, setDashPeriod] = useState<TimelinePeriod>("Today");
  const [liveDateTime, setLiveDateTime] = useState<string>("");
  const dashTimeline = TIMELINE_CONFIG[dashPeriod];

  useEffect(() => {
    const updateClock = () => {
      setLiveDateTime(
        new Date().toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F5F4] text-[#141514]">
        <p className="text-sm font-medium">Loading Apple Travellers Command Center...</p>
      </div>
    );
  }

  if (!currentUser) {
    return <AuthScreen />;
  }

  const pendingApprovals = users.filter((u) => u.status === "pending").length;
  const activeBusesCount = buses.filter((b) => b.status === "Active").length;
  const totalFuelSpend = petrolLogs.reduce((sum, p) => sum + p.totalCost, 0);
  const totalMaintAndRepairCost =
    maintenance.reduce((sum, m) => sum + m.cost, 0) +
    repairs.reduce((sum, r) => sum + r.cost, 0);
  const totalAccidentCost = accidents.reduce((sum, a) => sum + a.estimatedDamage, 0);
  const totalMaintAccidentCost = totalMaintAndRepairCost + totalAccidentCost;
  const totalInsuranceCost = buses.filter((b) => b.status !== "Sold").length * 3500;
  const totalBookedSeats = bookings.reduce((sum, b) => sum + b.bookedSeats, 0);
  const totalSeats = bookings.reduce((sum, b) => sum + b.totalSeats, 0);
  const avgOcc = Math.round((totalBookedSeats / Math.max(1, totalSeats)) * 100);
  const totalRevenue = bookings.reduce((sum, b) => sum + b.revenue, 0);
  const pendingRefunds = refundTickets.filter((r) => r.status === "Pending").length;
  const openMaintCount = maintenance.filter((m) => m.status !== "Completed").length;
  const openRepairsCount = repairs.filter((r) => r.status !== "Resolved").length;
  const pendingSalaryCount = staff.filter((s) => s.paymentStatus === "Pending").length;
  const missingDocsCount = staff.reduce(
    (sum, s) => sum + s.documents.filter((d) => d.status !== "Verified").length,
    0
  );
  const waitingBookingsCount = passengerBookings.filter(
    (b) => b.status === "Waiting"
  ).length;
  const todaysActionCount =
    pendingApprovals +
    pendingRefunds +
    openMaintCount +
    openRepairsCount +
    pendingSalaryCount;
  const totalPayroll = staff.reduce(
    (sum, s) => sum + (s.baseSalary + s.allowances - s.deductions),
    0
  );

  // Timeline-scaled P&L values
  const scaledBookingFinal = Math.round(totalRevenue * dashTimeline.multiplier);
  const scaledStaffPayments = Math.round(totalPayroll * dashTimeline.multiplier);
  const scaledPetrolExpense = Math.round(totalFuelSpend * dashTimeline.multiplier);
  const scaledMaintAccident = Math.round(totalMaintAccidentCost * dashTimeline.multiplier);
  const scaledInsurance = Math.round(totalInsuranceCost * dashTimeline.multiplier);
  const totalExpenses =
    scaledStaffPayments + scaledPetrolExpense + scaledMaintAccident + scaledInsurance;
  const netProfit = scaledBookingFinal - totalExpenses;
  const profitMarginPct =
    scaledBookingFinal > 0 ? Math.round((netProfit / scaledBookingFinal) * 100) : 0;

  const initials = currentUser.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const railItems: { id: SectionKey; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "overview", label: "Command Center", icon: <NavigationIcon className="w-4 h-4" /> },
    { id: "vehicles", label: "About Vehicles", icon: <BusIcon className="w-4 h-4" /> },
    { id: "travels", label: "About Travels", icon: <MapPinIcon className="w-4 h-4" /> },
    { id: "bookings", label: "Bookings & Seats", icon: <TicketIcon className="w-4 h-4" /> },
    { id: "fuel", label: "Fuel & Petrolings", icon: <FuelIcon className="w-4 h-4" /> },
    { id: "announcements", label: "Announcements", icon: <MegaphoneIcon className="w-4 h-4" /> },
    { id: "profit", label: "Profit & Expenses", icon: <WalletIcon className="w-4 h-4" /> },
    {
      id: "chat",
      label: "Chalisgaon Customer Care Chat",
      icon: <MessageCircleIcon className="w-4 h-4" />,
    },
    {
      id: "staff",
      label: "About Staff Management",
      icon: <UsersIcon className="w-4 h-4" />,
      badge: currentUser.role === "Manager" && pendingApprovals > 0 ? pendingApprovals : undefined,
    },
  ];

  // Sample bar heights for Fuel/Energy Consumption chart
  const barHeights = [34, 42, 38, 52, 64, 58, 72, 68, 84, 78, 66, 74, 88, 92, 82, 76, 62, 54, 48, 38, 32, 28];

  return (
    <div className="min-h-screen flex bg-[#F4F5F4] text-[#141514]">
      {/* Left Slim Icon Rail (64px) */}
      <aside className="w-16 shrink-0 bg-[#FFFFFF] border-r border-[#E6E8E7] flex flex-col items-center justify-between py-4 sticky top-0 h-screen z-30">
        <div className="flex flex-col items-center gap-6">
          <button
            type="button"
            onClick={() => setActiveSection("overview")}
            title="Apple Travellers Command Center"
            className="w-10 h-10 rounded-full bg-[#FF5A26] text-[#FFFFFF] flex items-center justify-center shadow-sm cursor-pointer"
          >
            <BusIcon className="w-5 h-5" />
          </button>

          <nav className="flex flex-col items-center gap-2">
            {railItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  onClick={() => setActiveSection(item.id)}
                  className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition cursor-pointer ${
                    active
                      ? "bg-[#141514] text-[#FFFFFF] shadow-sm"
                      : "text-[#8A8E8C] hover:bg-[#F4F5F4] hover:text-[#141514]"
                  }`}
                >
                  {item.icon}
                  {item.badge !== undefined && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF5A26] text-[#FFFFFF] text-[9px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={logout}
            title="Sign Out"
            className="w-9 h-9 rounded-xl text-[#8A8E8C] hover:bg-[#F4F5F4] hover:text-[#141514] flex items-center justify-center cursor-pointer"
          >
            <LogOutIcon className="w-4 h-4" />
          </button>
          <div
            title={`${currentUser.name} (${currentUser.role})`}
            className="w-9 h-9 rounded-full bg-[#FF5A26] text-[#FFFFFF] text-xs font-bold flex items-center justify-center"
          >
            {initials}
          </div>
        </div>
      </aside>

      {/* Main Full-Width Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Full-Width Header Bar */}
        <header className="bg-[#FFFFFF] border-b border-[#E6E8E7] px-5 lg:px-8 py-3.5 sticky top-0 z-40">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Title */}
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-[#141514] leading-tight">
                Apple Travellers Command Center
              </h1>
              <p className="text-[10px] font-medium uppercase tracking-widest text-[#8A8E8C] flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A26]" />
                PAN-INDIA LIVE · {currentUser.city.toUpperCase()} HUB
              </p>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveSection("chat")}
                className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                  activeSection === "chat"
                    ? "bg-[#141514] text-[#FFFFFF] border-[#141514]"
                    : "border-[#E6E8E7] text-[#141514] hover:bg-[#F4F5F4]"
                }`}
              >
                <MessageCircleIcon className="w-3.5 h-3.5 text-[#FF5A26]" />
                Chalisgaon Care Chat
              </button>
              <Link
                href="/homepage"
                className="hidden sm:inline-flex px-3 py-1.5 rounded-full border border-[#E6E8E7] text-xs font-medium text-[#141514] hover:bg-[#F4F5F4] transition"
              >
                Enterprise Home
              </Link>
              <button
                type="button"
                onClick={resetDemoData}
                className="hidden sm:inline-flex px-3 py-1.5 rounded-full border border-[#E6E8E7] text-xs font-medium text-[#8A8E8C] hover:text-[#141514] hover:bg-[#F4F5F4] transition cursor-pointer"
              >
                Reset
              </button>
              <div className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-[#F4F5F4] border border-[#E6E8E7]">
                <span className="w-7 h-7 rounded-full bg-[#141514] text-[#FFFFFF] text-[10px] font-bold flex items-center justify-center">
                  {initials}
                </span>
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-[#141514]">{currentUser.name}</p>
                  <p className="text-[10px] text-[#8A8E8C] uppercase">{currentUser.role}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Workspace Body */}
        <main className="flex-1 p-5 lg:p-6 space-y-5">
          {activeSection === "overview" ? (
            <>
              {/* FULL-WIDTH HERO MAP WITH FLOATING CARDS INSIDE */}
              <CommandCenterHero
                selectedBus={highlightedBus}
                onSelectBus={setHighlightedBus}
                onOpenGoogleMaps={() => setActiveSection("travels")}
              />

              {/* TIMELINE FILTER FOR DASHBOARD CARDS */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A8E8C]">
                  Operations Analytics · {dashTimeline.subtitle}
                </span>
                <TimelineSelector value={dashPeriod} onChange={setDashPeriod} />
              </div>

              {/* BOTTOM 4-COLUMN ANALYTICS & SECTION CARDS (MATCHING IMAGE 3) */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5">
                {/* Widget 1: Live Fuel & Fleet Spend Progress + Empty Seats Live */}
                <div
                  onClick={() => setActiveSection("fuel")}
                  className="xl:col-span-3 bg-[#FFFFFF] text-[#141514] rounded-2xl border border-[#E6E8E7] hover:border-[#141514]/30 p-5 flex flex-col justify-between cursor-pointer transition shadow-xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#141514]">
                          Fuel &amp; fleet spend
                        </h3>
                        <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                          {dashPeriod} · {petrolLogs.length} Fuel Logs
                        </p>
                        {liveDateTime && (
                          <p className="text-[10px] text-[#8A8E8C] tabular-nums mt-0.5">
                            {liveDateTime}
                          </p>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#FF5A26] bg-orange-50 px-2 py-0.5 rounded-full tabular-nums">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A26] animate-pulse" />
                        Live
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-baseline justify-between gap-2">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                          Fuel + Fleet Spend
                        </p>
                        <p className="text-2xl font-light text-[#141514] tabular-nums">
                          {formatINR(scaledPetrolExpense + scaledMaintAccident)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                          Empty Seats Live
                        </p>
                        <p className="text-2xl font-semibold text-[#10B981] tabular-nums">
                          {Math.max(0, totalSeats - totalBookedSeats)}
                        </p>
                      </div>
                    </div>

                    {/* Live Fuel vs Fleet Maint Progress Bar */}
                    {(() => {
                      const combined = Math.max(1, scaledPetrolExpense + scaledMaintAccident);
                      const fuelPct = Math.round((scaledPetrolExpense / combined) * 100);
                      const maintPct = Math.max(0, 100 - fuelPct);
                      return (
                        <div className="mt-2.5 space-y-1">
                          <div className="w-full h-2 rounded-full bg-[#F4F5F4] flex overflow-hidden gap-0.5">
                            <div
                              className="bg-[#141514] h-full transition-all"
                              style={{ width: `${fuelPct}%` }}
                            />
                            <div
                              className="bg-[#FF5A26] h-full transition-all"
                              style={{ width: `${maintPct}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-[10px] text-[#8A8E8C] tabular-nums">
                            <span>● Fuel {fuelPct}%</span>
                            <span>● Fleet Maint {maintPct}%</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Per-Log Live Fuel Progress */}
                  <div className="mt-3 pt-2.5 border-t border-[#E6E8E7] space-y-1.5">
                    {petrolLogs.slice(0, 3).map((p) => (
                      <div key={p.id} className="flex items-center justify-between text-[10px] gap-2">
                        <span className="font-medium text-[#141514] truncate">
                          {p.loggedBy} · {p.liters}L{" "}
                          <span className="text-[#8A8E8C]">({p.date})</span>
                        </span>
                        <span className="font-semibold text-[#141514] tabular-nums shrink-0">
                          {formatINR(p.totalCost)}
                        </span>
                      </div>
                    ))}
                    <div className="flex justify-between text-[10px] pt-1 border-t border-[#E6E8E7]">
                      <span className="text-[#8A8E8C]">
                        Active Fleet: {activeBusesCount} Coaches
                      </span>
                      <span className="font-semibold text-[#FF5A26]">Fuel Logs →</span>
                    </div>
                  </div>
                </div>

                {/* Widget 2: Profit & Expense Summary (Staff, Petrol, Maint/Accidents, Insurance, Ticket Final) */}
                <div
                  onClick={() => setActiveSection("profit")}
                  className="xl:col-span-3 bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] hover:border-[#141514]/30 p-5 flex flex-col justify-between cursor-pointer transition shadow-xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#141514]">
                          Profit &amp; Expenses
                        </h3>
                        <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                          {dashPeriod} · Net P&amp;L Summary
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full tabular-nums ${
                          netProfit >= 0
                            ? "text-[#10B981] bg-emerald-50"
                            : "text-[#FF5A26] bg-orange-50"
                        }`}
                      >
                        {netProfit >= 0 ? `+${profitMarginPct}%` : `${profitMarginPct}%`} Margin
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-baseline justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                          Net Profit
                        </p>
                        <p
                          className={`text-2xl font-light tabular-nums ${
                            netProfit >= 0 ? "text-[#10B981]" : "text-[#FF5A26]"
                          }`}
                        >
                          {formatINR(netProfit)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                          Ticket Final
                        </p>
                        <p className="text-sm font-semibold text-[#141514] tabular-nums">
                          {formatINR(scaledBookingFinal)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#E6E8E7] space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-[#6B706E]">Staff Payments</span>
                      <span className="font-semibold text-[#141514] tabular-nums">
                        {formatINR(scaledStaffPayments)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#6B706E]">Petrol Expense</span>
                      <span className="font-semibold text-[#141514] tabular-nums">
                        {formatINR(scaledPetrolExpense)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#6B706E]">Maint. &amp; Accidents</span>
                      <span className="font-semibold text-[#FF5A26] tabular-nums">
                        {formatINR(scaledMaintAccident)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#6B706E]">Fleet Insurance</span>
                      <span className="font-semibold text-[#141514] tabular-nums">
                        {formatINR(scaledInsurance)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Widget 3: Live Ticket Booking Progress & Empty Seats */}
                <div
                  onClick={() => setActiveSection("profit")}
                  className="xl:col-span-3 bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] hover:border-[#141514]/30 p-5 flex flex-col justify-between cursor-pointer transition shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#141514]">
                          Live booking progress
                        </h3>
                        <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                          {bookings.length} Coaches · {totalSeats} Total Seats
                        </p>
                        {liveDateTime && (
                          <p className="text-[10px] text-[#8A8E8C] tabular-nums mt-0.5">
                            {liveDateTime}
                          </p>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#10B981] bg-emerald-50 px-2 py-0.5 rounded-full tabular-nums">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                        {avgOcc}% Live
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-baseline justify-between gap-2">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                          Booked
                        </p>
                        <p className="text-2xl font-light text-[#141514] tabular-nums">
                          {totalBookedSeats}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                          Empty Seats Live
                        </p>
                        <p className="text-2xl font-semibold text-[#10B981] tabular-nums">
                          {Math.max(0, totalSeats - totalBookedSeats)}
                        </p>
                      </div>
                    </div>

                    {/* Dynamic Live Progress Bar */}
                    <div className="mt-2.5 w-full h-2 rounded-full bg-[#F4F5F4] flex overflow-hidden gap-0.5">
                      <div
                        className="bg-[#141514] h-full transition-all"
                        style={{ width: `${avgOcc}%` }}
                      />
                      <div
                        className="bg-[#10B981]/40 h-full transition-all"
                        style={{ width: `${Math.max(0, 100 - avgOcc)}%` }}
                      />
                    </div>
                  </div>

                  {/* Per-Coach Live Seat Progress */}
                  <div className="mt-3 pt-2.5 border-t border-[#E6E8E7] space-y-1.5">
                    {bookings.slice(0, 3).map((b) => {
                      const pct = Math.round((b.bookedSeats / Math.max(1, b.totalSeats)) * 100);
                      const empty = Math.max(0, b.totalSeats - b.bookedSeats);
                      return (
                        <div key={b.busNumber} className="space-y-0.5 text-[10px]">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[#141514] truncate">
                              {b.route}
                            </span>
                            <span className="tabular-nums text-[#6B706E] shrink-0">
                              <strong className="text-[#141514]">{b.bookedSeats}</strong>/{b.totalSeats} ·{" "}
                              <strong className="text-[#10B981]">{empty} empty</strong>
                            </span>
                          </div>
                          <div className="w-full h-1 rounded-full bg-[#F4F5F4] overflow-hidden">
                            <div
                              className="h-full bg-[#10B981] rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Widget 4: Today's Activities & Necessary Actions */}
                <div className="xl:col-span-3 bg-[#FFFFFF] text-[#141514] rounded-2xl border border-[#E6E8E7] p-5 flex flex-col justify-between shadow-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[#141514]">
                        Today&apos;s activities
                      </h3>
                      <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                        Necessary actions · Today
                      </p>
                    </div>
                    <span className="text-[10px] font-semibold text-[#FF5A26] bg-orange-50 px-2 py-0.5 rounded-full tabular-nums">
                      {todaysActionCount} Pending
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5">
                    {[
                      {
                        label: "Staff ID Approvals",
                        count: pendingApprovals,
                        target: "staff" as SectionKey,
                      },
                      {
                        label: "Ticket Refunds Due",
                        count: pendingRefunds,
                        target: "travels" as SectionKey,
                      },
                      {
                        label: "Maint. & Repairs Open",
                        count: openMaintCount + openRepairsCount,
                        target: "vehicles" as SectionKey,
                      },
                      {
                        label: "Staff Salaries Pending",
                        count: pendingSalaryCount,
                        target: "staff" as SectionKey,
                      },
                      {
                        label: "KYC Docs Pending",
                        count: missingDocsCount,
                        target: "staff" as SectionKey,
                      },
                      {
                        label: "Waiting List Seats",
                        count: waitingBookingsCount,
                        target: "bookings" as SectionKey,
                      },
                    ].map((act) => (
                      <button
                        key={act.label}
                        type="button"
                        onClick={() => setActiveSection(act.target)}
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#F4F5F4]/70 hover:bg-[#141514] hover:text-[#FFFFFF] text-[11px] transition cursor-pointer group"
                      >
                        <span className="font-medium truncate">{act.label}</span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
                              act.count > 0
                                ? "bg-[#FF5A26]/15 text-[#FF5A26] group-hover:bg-[#FF5A26] group-hover:text-[#FFFFFF]"
                                : "bg-emerald-50 text-[#10B981]"
                            }`}
                          >
                            {act.count > 0 ? act.count : "Done"}
                          </span>
                          <span className="text-[#8A8E8C] group-hover:text-[#FFFFFF]">→</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <section className="pb-10 space-y-4">
              {activeSection === "vehicles" && (
                <VehiclesSection
                  onBack={() => setActiveSection("overview")}
                  onOpenFuel={() => setActiveSection("fuel")}
                />
              )}
              {activeSection === "travels" && (
                <TravelsSection onBack={() => setActiveSection("overview")} />
              )}
              {activeSection === "bookings" && (
                <BookingsSection onBack={() => setActiveSection("overview")} />
              )}
              {activeSection === "fuel" && (
                <FuelSection onBack={() => setActiveSection("overview")} />
              )}
              {activeSection === "announcements" && (
                <AnnouncementsSection onBack={() => setActiveSection("overview")} />
              )}
              {activeSection === "profit" && (
                <ProfitExpensesSection
                  onBack={() => setActiveSection("overview")}
                  onNavigate={(section) => setActiveSection(section)}
                />
              )}
              {activeSection === "staff" && (
                <StaffSection onBack={() => setActiveSection("overview")} />
              )}
              {activeSection === "chat" && (
                <ChalisgaonChatSection onBack={() => setActiveSection("overview")} />
              )}
            </section>
          )}
        </main>
      </div>

      {lastSavedMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-full bg-[#141514] text-[#FFFFFF] text-xs font-semibold shadow-lg flex items-center gap-2 border border-[#FF5A26]/40">
          <span className="text-[#FF5A26]">✓</span>
          <span>{lastSavedMessage}</span>
        </div>
      )}
    </div>
  );
}
