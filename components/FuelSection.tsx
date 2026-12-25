"use client";

import React, { useMemo, useState } from "react";
import { formatINR, useAppStore } from "@/lib/store";
import { CommandSummaryStrip } from "./CommandSummaryStrip";
import { SectionTopBar } from "./SectionTopBar";
import { CloseIcon, FuelIcon, MapPinIcon, PlusIcon, SearchIcon, UsersIcon } from "./Icons";
import {
  MaterialButton,
  MaterialSelect,
  MaterialTextField,
} from "./MaterialForm";

export default function FuelSection({ onBack }: { onBack?: () => void }) {
  const { currentUser, buses, petrolLogs, addPetrolLog } = useAppStore();

  const activeBuses = buses.filter((b) => b.status !== "Sold");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPerson, setSelectedPerson] = useState<string>("All");
  const [showLogModal, setShowLogModal] = useState(false);

  // Log Fuel Form State
  const [fuelBus, setFuelBus] = useState(activeBuses[0]?.busNumber || "MH-01-AT-1024");
  const [fuelType, setFuelType] = useState<"Diesel" | "Petrol">("Diesel");
  const [fuelLiters, setFuelLiters] = useState("180");
  const [fuelRate, setFuelRate] = useState("92.5");
  const [fuelOdo, setFuelOdo] = useState("142500");
  const [fuelStation, setFuelStation] = useState("IndianOil Express");
  const [fuelCity, setFuelCity] = useState("Chalisgaon");
  const [fuelLoggedBy, setFuelLoggedBy] = useState(currentUser?.name || "Rajesh Sharma");

  // Aggregate: Who filled and how much petrol/diesel
  const personSummaries = useMemo(() => {
    const map = new Map<
      string,
      { name: string; totalLiters: number; totalCost: number; refillCount: number; buses: Set<string> }
    >();
    for (const log of petrolLogs) {
      const name = log.loggedBy || "Unknown";
      const existing = map.get(name) || {
        name,
        totalLiters: 0,
        totalCost: 0,
        refillCount: 0,
        buses: new Set<string>(),
      };
      existing.totalLiters += log.liters;
      existing.totalCost += log.totalCost;
      existing.refillCount += 1;
      existing.buses.add(log.busNumber);
      map.set(name, existing);
    }
    return Array.from(map.values()).sort((a, b) => b.totalLiters - a.totalLiters);
  }, [petrolLogs]);

  const totalLiters = useMemo(
    () => petrolLogs.reduce((sum, p) => sum + p.liters, 0),
    [petrolLogs]
  );
  const totalSpend = useMemo(
    () => petrolLogs.reduce((sum, p) => sum + p.totalCost, 0),
    [petrolLogs]
  );
  const avgRate = useMemo(
    () =>
      petrolLogs.reduce((sum, p) => sum + p.ratePerLiter, 0) /
      Math.max(1, petrolLogs.length),
    [petrolLogs]
  );

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return petrolLogs.filter((p) => {
      if (selectedPerson !== "All" && p.loggedBy !== selectedPerson) return false;
      if (!q) return true;
      return (
        p.loggedBy.toLowerCase().includes(q) ||
        p.busNumber.toLowerCase().includes(q) ||
        p.station.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.fuelType.toLowerCase().includes(q)
      );
    });
  }, [petrolLogs, selectedPerson, searchQuery]);

  const handleSaveFuel = (e: React.FormEvent) => {
    e.preventDefault();
    const liters = Number(fuelLiters) || 0;
    const rate = Number(fuelRate) || 0;
    if (liters <= 0) return;

    addPetrolLog({
      busNumber: fuelBus,
      date: new Date().toISOString().slice(0, 10),
      fuelType,
      liters,
      ratePerLiter: rate,
      totalCost: Math.round(liters * rate),
      odometerKm: Number(fuelOdo) || 0,
      station: fuelStation.trim() || "Highway Fuel Station",
      city: fuelCity.trim() || "Chalisgaon",
      loggedBy: fuelLoggedBy.trim() || currentUser?.name || "Driver",
    });

    setShowLogModal(false);
  };

  return (
    <div className="space-y-4">
      <SectionTopBar
        sectionName="Fuel & Petrolings"
        onBack={onBack}
        rightSlot={
          <>
            <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-[11px] font-semibold text-[#10B981] tabular-nums">
              {totalLiters.toLocaleString("en-IN")} L Filled
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-[11px] font-semibold text-[#141514] tabular-nums">
              {formatINR(totalSpend)} Spend
            </span>
            <MaterialButton
              type="button"
              variant="filled"
              className="!px-4 !py-1.5 !text-xs whitespace-nowrap"
              onClick={() => setShowLogModal(true)}
            >
              <PlusIcon className="w-3.5 h-3.5" />
              Log Fuel Refill
            </MaterialButton>
          </>
        }
      />

      {/* Command Summary Strip */}
      <CommandSummaryStrip
        cards={[
          {
            title: "Total fuel filled",
            subtitle: "PETROL & DIESEL VOLUME",
            value: `${totalLiters.toLocaleString("en-IN")} L`,
            badge: `${petrolLogs.length} Refills`,
            accent: "emerald",
            showTicks: true,
            tickRatio: 0.82,
          },
          {
            title: "Average fuel rate",
            subtitle: "PER LITER ACROSS INDIA",
            value: `₹${avgRate.toFixed(1)}`,
            badge: `${personSummaries.length} Staff`,
            accent: "orange",
            showTicks: true,
            tickRatio: 0.65,
          },
          {
            title: "Total fuel spend",
            subtitle: "FLEET PETROLINGS LEDGER",
            value: formatINR(totalSpend),
            variant: "wave",
            unitLabel: "Fuel",
            legendLabels: ["Diesel", "Petrol", "Total"],
          },
        ]}
      />

      {/* 2-Column Workspace: Who Filled (Left) + Fuel Refill Logs (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Left Column: Who Filled & How Much Summary Cards */}
      <div className="xl:col-span-4 bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#141514]">
              Who Filled Fuel &amp; Quantity
            </h3>
            <p className="text-xs text-[#6B706E]">
              Click any person card to filter their refill logs.
            </p>
          </div>
          {selectedPerson !== "All" && (
            <button
              type="button"
              onClick={() => setSelectedPerson("All")}
              className="px-3 py-1.5 rounded-full bg-[#F4F5F4] hover:bg-[#141514] hover:text-[#FFFFFF] border border-[#E6E8E7] text-xs font-semibold text-[#141514] transition cursor-pointer"
            >
              Show All ({petrolLogs.length})
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-3">
          {personSummaries.map((person) => {
            const active = selectedPerson === person.name;
            return (
              <button
                key={person.name}
                type="button"
                onClick={() =>
                  setSelectedPerson(active ? "All" : person.name)
                }
                className={`text-left rounded-2xl border p-4 transition cursor-pointer ${
                  active
                    ? "bg-[#141514] text-[#FFFFFF] border-[#141514]"
                    : "bg-[#F4F5F4]/60 text-[#141514] border-[#E6E8E7] hover:border-[#141514]/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold truncate">
                    <UsersIcon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        active ? "text-[#FF5A26]" : "text-[#8A8E8C]"
                      }`}
                    />
                    {person.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                      active
                        ? "bg-[#FFFFFF]/15 text-[#FFFFFF]"
                        : "bg-[#FFFFFF] text-[#141514] border border-[#E6E8E7]"
                    }`}
                  >
                    {person.refillCount} {person.refillCount === 1 ? "Refill" : "Refills"}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <div>
                    <p
                      className={`text-[10px] uppercase tracking-wider ${
                        active ? "text-white/60" : "text-[#8A8E8C]"
                      }`}
                    >
                      Fuel Filled
                    </p>
                    <p className="text-xl font-bold tabular-nums">
                      {person.totalLiters.toLocaleString("en-IN")} L
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-[10px] uppercase tracking-wider ${
                        active ? "text-white/60" : "text-[#8A8E8C]"
                      }`}
                    >
                      Amount
                    </p>
                    <p
                      className={`text-sm font-semibold tabular-nums ${
                        active ? "text-[#10B981]" : "text-[#141514]"
                      }`}
                    >
                      {formatINR(person.totalCost)}
                    </p>
                  </div>
                </div>

                <p
                  className={`mt-2 text-[11px] truncate ${
                    active ? "text-white/70" : "text-[#6B706E]"
                  }`}
                >
                  Buses: {Array.from(person.buses).join(", ")}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column: Detailed Fuel Refill Ledger */}
      <div className="xl:col-span-8 bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#141514]">
              Fuel Refill Logs ({filteredLogs.length})
            </h3>
            <p className="text-xs text-[#6B706E]">
              Complete record of who filled petrol/diesel, liters filled, station, odometer, and cost.
            </p>
          </div>

          <div className="relative min-w-[240px] flex-1 max-w-sm">
            <SearchIcon className="w-4 h-4 text-[#8A8E8C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search person, bus no, station, city..."
              className="w-full pl-9 pr-4 py-2 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-xs text-[#141514] placeholder:text-[#8A8E8C] focus:outline-none focus:border-[#141514]"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#E6E8E7]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F4F5F4] border-b border-[#E6E8E7] text-[11px] uppercase tracking-wider text-[#8A8E8C]">
              <tr>
                <th className="px-4 py-3">Filled By (Person)</th>
                <th className="px-4 py-3">Quantity Filled</th>
                <th className="px-4 py-3">Fuel Type</th>
                <th className="px-4 py-3">Bus Number</th>
                <th className="px-4 py-3">Station &amp; City</th>
                <th className="px-4 py-3">Odometer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Total Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E8E7]">
              {filteredLogs.map((p) => (
                <tr key={p.id} className="hover:bg-[#F4F5F4]/60">
                  <td className="px-4 py-3 font-semibold text-[#141514]">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-[#141514] text-[#FFFFFF] text-[10px] font-bold flex items-center justify-center">
                        {p.loggedBy
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </span>
                      {p.loggedBy}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-[#10B981] tabular-nums">
                    {p.liters} L{" "}
                    <span className="text-xs font-normal text-[#8A8E8C]">
                      @ ₹{p.ratePerLiter}/L
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        p.fuelType === "Petrol"
                          ? "bg-orange-50 text-[#FF5A26]"
                          : "bg-[#F4F5F4] text-[#141514]"
                      }`}
                    >
                      {p.fuelType}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#141514]">
                    {p.busNumber}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6B706E]">
                    <span className="inline-flex items-center gap-1">
                      <MapPinIcon className="w-3.5 h-3.5 text-[#FF5A26]" />
                      {p.station} · {p.city}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6B706E] tabular-nums">
                    {p.odometerKm.toLocaleString("en-IN")} km
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6B706E] tabular-nums">
                    {p.date}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-[#141514] tabular-nums">
                    {formatINR(p.totalCost)}
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-sm text-[#8A8E8C]">
                    No fuel logs match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      </div>

      {/* Log Fuel Refill Modal Popup */}
      {showLogModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141514]/40 backdrop-blur-xs p-4"
          onClick={() => setShowLogModal(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveFuel}
            className="w-full max-w-xl bg-[#FFFFFF] rounded-3xl border border-[#E6E8E7] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E6E8E7]">
              <h3 className="text-base font-bold text-[#141514] flex items-center gap-2">
                <FuelIcon className="w-4 h-4 text-[#FF5A26]" />
                Log Petrol / Diesel Refill
              </h3>
              <button
                type="button"
                onClick={() => setShowLogModal(false)}
                aria-label="Close popup"
                className="w-8 h-8 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] hover:bg-[#141514] hover:text-[#FFFFFF] text-[#6B706E] flex items-center justify-center transition cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <MaterialTextField
                label="Filled By (Person Name)"
                type="text"
                required
                value={fuelLoggedBy}
                onChange={(e) => setFuelLoggedBy(e.target.value)}
                placeholder="e.g. Rajesh Sharma"
              />
              <MaterialSelect
                label="Bus Number"
                value={fuelBus}
                onChange={(e) => setFuelBus(e.target.value)}
              >
                {activeBuses.map((b) => (
                  <option key={b.busNumber} value={b.busNumber}>
                    {b.busNumber}
                  </option>
                ))}
              </MaterialSelect>
              <MaterialSelect
                label="Fuel Type"
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value as "Diesel" | "Petrol")}
              >
                <option value="Diesel">Diesel</option>
                <option value="Petrol">Petrol</option>
              </MaterialSelect>
              <MaterialTextField
                label="Liters Filled"
                type="number"
                required
                min="1"
                value={fuelLiters}
                onChange={(e) => setFuelLiters(e.target.value)}
              />
              <MaterialTextField
                label="Rate / Liter (₹)"
                type="number"
                step="0.1"
                required
                value={fuelRate}
                onChange={(e) => setFuelRate(e.target.value)}
              />
              <MaterialTextField
                label="Odometer (km)"
                type="number"
                value={fuelOdo}
                onChange={(e) => setFuelOdo(e.target.value)}
              />
              <MaterialTextField
                label="Fuel Station"
                type="text"
                value={fuelStation}
                onChange={(e) => setFuelStation(e.target.value)}
              />
              <MaterialTextField
                label="City"
                type="text"
                value={fuelCity}
                onChange={(e) => setFuelCity(e.target.value)}
              />
            </div>

            <div className="pt-3 border-t border-[#E6E8E7] flex items-center justify-between gap-3">
              <span className="text-sm font-bold text-[#141514] tabular-nums">
                Total: {formatINR((Number(fuelLiters) || 0) * (Number(fuelRate) || 0))}
              </span>
              <div className="flex items-center gap-2">
                <MaterialButton
                  type="button"
                  variant="outlined"
                  onClick={() => setShowLogModal(false)}
                >
                  Cancel
                </MaterialButton>
                <MaterialButton type="submit" variant="filled">
                  Save Fuel Entry
                </MaterialButton>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
