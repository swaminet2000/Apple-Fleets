"use client";

import React, { useState } from "react";
import Link from "next/link";
import { formatINR, useAppStore } from "@/lib/store";
import AuthScreen from "./AuthScreen";
import VehiclesSection from "./VehiclesSection";
import TravelsSection from "./TravelsSection";
import BookingsSection from "./BookingsSection";
import FuelSection from "./FuelSection";
import AnnouncementsSection from "./AnnouncementsSection";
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
} from "./Icons";

type SectionKey =
  | "overview"
  | "vehicles"
  | "travels"
  | "bookings"
  | "fuel"
  | "announcements"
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
  const dashTimeline = TIMELINE_CONFIG[dashPeriod];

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
        <header className="bg-[#FFFFFF] border-b border-[#E6E8E7] px-5 lg:px-8 py-3.5 sticky top-0 z-20">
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
                {/* Widget 1: Fuel & fleet spend (Exact Wave Card Design) */}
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
                      </div>
                      <span className="w-7 h-7 rounded-lg bg-[#F4F5F4] text-[#8A8E8C] flex items-center justify-center text-xs font-bold">
                        ⤢
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-light text-[#141514] tabular-nums">
                          {formatINR(Math.round(totalFuelSpend * dashTimeline.multiplier))}
                        </span>
                        <span className="text-[11px] text-[#8A8E8C]">Fuel</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-[10px] font-medium text-[#8A8E8C]">
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2 h-[2px] bg-[#141514]" /> Diesel
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2 h-[2px] bg-[#FF5A26]" /> Maint
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2 h-[2px] bg-[#10B981]" /> Opt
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
                      {dashTimeline.axis.map((lbl) => (
                        <span key={lbl}>{lbl}</span>
                      ))}
                    </div>
                    <div className="flex justify-between text-[10px] pt-1 border-t border-[#E6E8E7]">
                      <span className="text-[#8A8E8C]">
                        Active Fleet: {activeBusesCount} Coaches
                      </span>
                      <span className="font-semibold text-[#FF5A26]">Manage Vehicles →</span>
                    </div>
                  </div>
                </div>

                {/* Widget 2: Profit & Expense Summary (Staff, Petrol, Maint/Accidents, Insurance, Ticket Final) */}
                <div
                  onClick={() => setActiveSection("bookings")}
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

                {/* Widget 3: Bookings, Cancellations & Refunds */}
                <div
                  onClick={() => setActiveSection("bookings")}
                  className="xl:col-span-3 bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] hover:border-[#141514]/30 p-5 flex flex-col justify-between cursor-pointer transition shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-[#141514]">
                          Bookings · {dashPeriod}
                        </h3>
                        <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                          Travels · {bookings.length} Coaches
                        </p>
                      </div>
                      <span className="text-[10px] font-semibold text-[#10B981] bg-emerald-50 px-2 py-0.5 rounded-full">
                        {avgOcc}% Occ.
                      </span>
                    </div>
                    <p className="text-3xl font-light text-[#141514] mt-3 tabular-nums">
                      {Math.round(totalBookedSeats * dashTimeline.multiplier).toLocaleString("en-IN")}
                    </p>
                  </div>

                  {/* Segmented Horizontal Bar */}
                  <div className="mt-4 space-y-2.5">
                    <div className="w-full h-2 rounded-full bg-[#F4F5F4] flex overflow-hidden gap-0.5">
                      <div className="bg-[#141514] h-full" style={{ width: "86%" }} />
                      <div className="bg-[#FF5A26] h-full" style={{ width: "9%" }} />
                      <div className="bg-[#D1D5DB] h-full" style={{ width: "5%" }} />
                    </div>
                    <div className="space-y-1 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-[#8A8E8C]">● Booked seats</span>
                        <strong className="tabular-nums">{totalBookedSeats}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#8A8E8C]">● Cancelled / Refunds</span>
                        <strong className="text-[#FF5A26] tabular-nums">
                          {cancelledTickets.length} / {pendingRefunds} Pending
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Widget 4: Financials & Staff Card (Energy Consumption Wave Design) */}
                <div
                  onClick={() => setActiveSection("staff")}
                  className="xl:col-span-3 bg-[#FFFFFF] text-[#141514] rounded-2xl border border-[#E6E8E7] hover:border-[#141514]/30 p-5 flex flex-col justify-between cursor-pointer transition shadow-xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#141514]">
                          Financials &amp; staff
                        </h3>
                        <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                          {dashPeriod} · {staff.length} Staff
                        </p>
                      </div>
                      <span className="w-7 h-7 rounded-lg bg-[#F4F5F4] text-[#8A8E8C] flex items-center justify-center text-xs font-bold">
                        ⤢
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-light text-[#141514] tabular-nums">
                          {formatINR(Math.round(totalRevenue * dashTimeline.multiplier))}
                        </span>
                        <span className="text-[11px] text-[#8A8E8C]">Rev.</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-[10px] font-medium text-[#8A8E8C]">
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2 h-[2px] bg-[#141514]" /> Rev
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2 h-[2px] bg-[#FF5A26]" /> Pay
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2 h-[2px] bg-[#10B981]" /> Net
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Dense Multi-Color Thin Bar Wave */}
                  <div className="mt-4 space-y-1.5">
                    <div className="h-16 flex items-end justify-between gap-[2px]">
                      {[
                        32, 46, 52, 48, 58, 72, 68, 82, 76, 86, 68, 64, 70, 58, 46, 36, 48, 54,
                        60, 68, 76, 72, 80, 68, 84, 78, 74, 72, 74, 62, 42, 34, 40, 48, 66, 72,
                        78, 84, 76, 72, 68, 74, 62, 54, 48, 42, 52, 60,
                      ].map((h, i) => {
                        const color =
                          i >= 36
                            ? "#E6E8E7"
                            : i >= 20 && i <= 26
                            ? "#10B981"
                            : i === 2 || i === 10 || i === 18 || i === 29 || i === 35
                            ? "#FF5A26"
                            : "#141514";
                        return (
                          <div key={i} className="relative flex-1 flex flex-col items-center h-full justify-end">
                            {i === 35 && (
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
                      {dashTimeline.axis.map((lbl) => (
                        <span key={lbl}>{lbl}</span>
                      ))}
                    </div>
                    <div className="flex justify-between text-[10px] pt-1 border-t border-[#E6E8E7]">
                      <span className="text-[#8A8E8C]">Payroll: {formatINR(totalPayroll)}</span>
                      <span className="font-semibold text-[#FF5A26]">Manage Staff →</span>
                    </div>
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
