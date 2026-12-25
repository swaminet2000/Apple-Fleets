"use client";

import React, { useMemo, useState } from "react";
import { formatINR, useAppStore } from "@/lib/store";
import { SectionTopBar } from "./SectionTopBar";
import {
  TIMELINE_CONFIG,
  TimelinePeriod,
  TimelineSelector,
} from "./TimelineSelector";
import { SearchIcon } from "./Icons";

export default function ProfitExpensesSection({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (section: "staff" | "fuel" | "vehicles" | "bookings") => void;
}) {
  const {
    buses,
    bookings,
    staff,
    petrolLogs,
    maintenance,
    repairs,
    accidents,
  } = useAppStore();

  const [period, setPeriod] = useState<TimelinePeriod>("Today");
  const [searchQuery, setSearchQuery] = useState("");
  const [expenseTab, setExpenseTab] = useState<
    "all" | "staff" | "fuel" | "maint" | "insurance"
  >("all");

  const timeline = TIMELINE_CONFIG[period];

  const activeBuses = buses.filter((b) => b.status !== "Sold");
  const totalRevenue = bookings.reduce((sum, b) => sum + b.revenue, 0);
  const totalPayroll = staff.reduce(
    (sum, s) => sum + (s.baseSalary + s.allowances - s.deductions),
    0
  );
  const totalFuelSpend = petrolLogs.reduce((sum, p) => sum + p.totalCost, 0);
  const totalMaintAndRepairCost =
    maintenance.reduce((sum, m) => sum + m.cost, 0) +
    repairs.reduce((sum, r) => sum + r.cost, 0);
  const totalAccidentCost = accidents.reduce(
    (sum, a) => sum + a.estimatedDamage,
    0
  );
  const totalMaintAccidentCost = totalMaintAndRepairCost + totalAccidentCost;
  const totalInsuranceCost = activeBuses.length * 3500;

  const scaledBookingFinal = Math.round(totalRevenue * timeline.multiplier);
  const scaledStaffPayments = Math.round(totalPayroll * timeline.multiplier);
  const scaledPetrolExpense = Math.round(totalFuelSpend * timeline.multiplier);
  const scaledMaintAccident = Math.round(
    totalMaintAccidentCost * timeline.multiplier
  );
  const scaledInsurance = Math.round(totalInsuranceCost * timeline.multiplier);
  const totalExpenses =
    scaledStaffPayments +
    scaledPetrolExpense +
    scaledMaintAccident +
    scaledInsurance;
  const netProfit = scaledBookingFinal - totalExpenses;
  const profitMarginPct =
    scaledBookingFinal > 0
      ? Math.round((netProfit / scaledBookingFinal) * 100)
      : 0;

  const expenseCategories = [
    {
      id: "staff" as const,
      label: "Staff Payments",
      amount: scaledStaffPayments,
      color: "bg-[#141514]",
      textColor: "text-[#141514]",
      hint: `${staff.length} Staff · Payroll`,
    },
    {
      id: "fuel" as const,
      label: "Petrol & Diesel Expense",
      amount: scaledPetrolExpense,
      color: "bg-[#FF5A26]",
      textColor: "text-[#141514]",
      hint: `${petrolLogs.length} Refill Logs`,
    },
    {
      id: "maint" as const,
      label: "Maint. & Accidents",
      amount: scaledMaintAccident,
      color: "bg-amber-500",
      textColor: "text-[#FF5A26]",
      hint: `${maintenance.length} Maint · ${repairs.length} Repairs · ${accidents.length} Acc.`,
    },
    {
      id: "insurance" as const,
      label: "Fleet Insurance",
      amount: scaledInsurance,
      color: "bg-[#10B981]",
      textColor: "text-[#141514]",
      hint: `${activeBuses.length} Active Insured Coaches`,
    },
  ];

  // Bus-wise P&L breakdown
  const busPnL = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeBuses
      .map((bus) => {
        const bookingRev =
          (bookings.find((b) => b.busNumber === bus.busNumber)?.revenue || 0) *
          timeline.multiplier;
        const fuelCost =
          petrolLogs
            .filter((p) => p.busNumber === bus.busNumber)
            .reduce((s, p) => s + p.totalCost, 0) * timeline.multiplier;
        const mCost =
          (maintenance
            .filter((m) => m.busNumber === bus.busNumber)
            .reduce((s, m) => s + m.cost, 0) +
            repairs
              .filter((r) => r.busNumber === bus.busNumber)
              .reduce((s, r) => s + r.cost, 0) +
            accidents
              .filter((a) => a.busNumber === bus.busNumber)
              .reduce((s, a) => s + a.estimatedDamage, 0)) *
          timeline.multiplier;
        const insCost = 3500 * timeline.multiplier;
        const staffShare =
          (totalPayroll / Math.max(1, activeBuses.length)) *
          timeline.multiplier;
        const totalBusExp = fuelCost + mCost + insCost + staffShare;
        const busNet = Math.round(bookingRev - totalBusExp);

        return {
          busNumber: bus.busNumber,
          model: bus.model,
          depotCity: bus.depotCity,
          revenue: Math.round(bookingRev),
          fuelCost: Math.round(fuelCost),
          maintCost: Math.round(mCost),
          insCost: Math.round(insCost),
          staffShare: Math.round(staffShare),
          net: busNet,
        };
      })
      .filter(
        (row) =>
          !q ||
          row.busNumber.toLowerCase().includes(q) ||
          row.model.toLowerCase().includes(q) ||
          row.depotCity.toLowerCase().includes(q)
      )
      .sort((a, b) => b.net - a.net);
  }, [
    activeBuses,
    bookings,
    petrolLogs,
    maintenance,
    repairs,
    accidents,
    totalPayroll,
    timeline.multiplier,
    searchQuery,
  ]);

  return (
    <div className="space-y-4">
      <SectionTopBar
        sectionName="Profit & Expenses"
        onBack={onBack}
        rightSlot={<TimelineSelector value={period} onChange={setPeriod} />}
      />

      {/* Top 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8E8C]">
              Net Profit ({period})
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                netProfit >= 0
                  ? "bg-emerald-50 text-[#10B981]"
                  : "bg-orange-50 text-[#FF5A26]"
              }`}
            >
              {netProfit >= 0 ? `+${profitMarginPct}%` : `${profitMarginPct}%`} Margin
            </span>
          </div>
          <p
            className={`text-2xl font-light tabular-nums mt-1.5 ${
              netProfit >= 0 ? "text-[#10B981]" : "text-[#FF5A26]"
            }`}
          >
            {formatINR(netProfit)}
          </p>
          <p className="text-[11px] text-[#6B706E] mt-1">
            Ticket Final minus all fleet expenses
          </p>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-4 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8E8C]">
            Ticket Booking Final Amount
          </span>
          <p className="text-2xl font-light text-[#141514] tabular-nums mt-1.5">
            {formatINR(scaledBookingFinal)}
          </p>
          <p className="text-[11px] text-[#6B706E] mt-1">
            Across {bookings.length} active route coaches
          </p>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-4 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8E8C]">
            Total Fleet Expenses
          </span>
          <p className="text-2xl font-light text-[#FF5A26] tabular-nums mt-1.5">
            {formatINR(totalExpenses)}
          </p>
          <p className="text-[11px] text-[#6B706E] mt-1">
            Staff + Petrol + Maint./Acc. + Insurance
          </p>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-4 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8E8C]">
            Fleet Insurance Coverage
          </span>
          <p className="text-2xl font-light text-[#141514] tabular-nums mt-1.5">
            {formatINR(scaledInsurance)}
          </p>
          <p className="text-[11px] text-[#6B706E] mt-1">
            {activeBuses.length} Active Insured Coaches
          </p>
        </div>
      </div>

      {/* Expense Breakdown & Category Share */}
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#141514]">
              Expense Breakdown ({period})
            </h3>
            <p className="text-[11px] text-[#6B706E]">
              Detailed cost split across Staff Payments, Petrol Expense, Maintenance &amp; Accidents, and Fleet Insurance.
            </p>
          </div>
          {onNavigate && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate("bookings")}
                className="px-3 py-1 rounded-full bg-[#F4F5F4] hover:bg-[#141514] hover:text-[#FFFFFF] text-[11px] font-semibold text-[#141514] transition cursor-pointer"
              >
                Bookings
              </button>
              <button
                type="button"
                onClick={() => onNavigate("staff")}
                className="px-3 py-1 rounded-full bg-[#F4F5F4] hover:bg-[#141514] hover:text-[#FFFFFF] text-[11px] font-semibold text-[#141514] transition cursor-pointer"
              >
                Staff Payroll
              </button>
              <button
                type="button"
                onClick={() => onNavigate("fuel")}
                className="px-3 py-1 rounded-full bg-[#F4F5F4] hover:bg-[#141514] hover:text-[#FFFFFF] text-[11px] font-semibold text-[#141514] transition cursor-pointer"
              >
                Fuel Logs
              </button>
              <button
                type="button"
                onClick={() => onNavigate("vehicles")}
                className="px-3 py-1 rounded-full bg-[#F4F5F4] hover:bg-[#141514] hover:text-[#FFFFFF] text-[11px] font-semibold text-[#141514] transition cursor-pointer"
              >
                Maint. &amp; Accidents
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {expenseCategories.map((cat) => {
            const sharePct =
              totalExpenses > 0
                ? Math.round((cat.amount / totalExpenses) * 100)
                : 0;
            return (
              <div
                key={cat.id}
                onClick={() =>
                  setExpenseTab(expenseTab === cat.id ? "all" : cat.id)
                }
                className={`rounded-xl border p-3.5 cursor-pointer transition ${
                  expenseTab === cat.id
                    ? "border-[#141514] bg-[#F4F5F4]"
                    : "border-[#E6E8E7] bg-[#FFFFFF] hover:border-[#141514]/40"
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#6B706E]">{cat.label}</span>
                  <span className="font-bold text-[#8A8E8C] tabular-nums">
                    {sharePct}%
                  </span>
                </div>
                <p className={`text-lg font-bold tabular-nums mt-1 ${cat.textColor}`}>
                  {formatINR(cat.amount)}
                </p>
                <div className="h-1.5 rounded-full bg-[#F4F5F4] overflow-hidden mt-2">
                  <div
                    className={`h-full rounded-full ${cat.color}`}
                    style={{ width: `${Math.max(4, sharePct)}%` }}
                  />
                </div>
                <p className="text-[10px] text-[#8A8E8C] mt-1.5">{cat.hint}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bus-wise Profit & Expense Ledger */}
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-5 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-[#141514]">
              Coach-wise Profit &amp; Expense Breakdown ({busPnL.length} Coaches)
            </h3>
            <p className="text-[11px] text-[#6B706E]">
              Ticket revenue vs. fuel, maintenance/accidents, insurance, and allocated staff payroll per coach.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <SearchIcon className="w-3.5 h-3.5 text-[#8A8E8C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search bus, model, depot..."
              className="w-full rounded-full bg-[#F4F5F4] border border-[#E6E8E7] pl-8 pr-3 py-1.5 text-xs text-[#141514] placeholder:text-[#8A8E8C] focus:outline-none focus:border-[#141514]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E6E8E7] text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                <th className="py-2.5 pr-3">Bus</th>
                <th className="py-2.5 px-3">Depot</th>
                <th className="py-2.5 px-3 text-right">Ticket Final</th>
                <th className="py-2.5 px-3 text-right">Staff Share</th>
                <th className="py-2.5 px-3 text-right">Petrol</th>
                <th className="py-2.5 px-3 text-right">Maint./Acc.</th>
                <th className="py-2.5 px-3 text-right">Insurance</th>
                <th className="py-2.5 pl-3 text-right">Net P&amp;L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E8E7]">
              {busPnL.map((row) => (
                <tr key={row.busNumber} className="hover:bg-[#F4F5F4]/60 transition">
                  <td className="py-2.5 pr-3">
                    <span className="font-bold text-[#141514] block">
                      {row.busNumber}
                    </span>
                    <span className="text-[10px] text-[#8A8E8C]">{row.model}</span>
                  </td>
                  <td className="py-2.5 px-3 text-[#6B706E]">{row.depotCity}</td>
                  <td className="py-2.5 px-3 text-right font-semibold text-[#141514] tabular-nums">
                    {formatINR(row.revenue)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-[#6B706E] tabular-nums">
                    {formatINR(row.staffShare)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-[#6B706E] tabular-nums">
                    {formatINR(row.fuelCost)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-[#FF5A26] font-medium tabular-nums">
                    {formatINR(row.maintCost)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-[#6B706E] tabular-nums">
                    {formatINR(row.insCost)}
                  </td>
                  <td
                    className={`py-2.5 pl-3 text-right font-bold tabular-nums ${
                      row.net >= 0 ? "text-[#10B981]" : "text-[#FF5A26]"
                    }`}
                  >
                    {formatINR(row.net)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
