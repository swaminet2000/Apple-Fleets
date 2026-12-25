"use client";

import React, { useState } from "react";
import { formatINR, useAppStore } from "@/lib/store";
import { BusVehicle } from "@/lib/types";
import {
  AlertTriangleIcon,
  BusIcon,
  PlusIcon,
  SearchIcon,
  WrenchIcon,
} from "./Icons";
import { CommandSummaryStrip } from "./CommandSummaryStrip";
import { SectionTopBar } from "./SectionTopBar";
import {
  MaterialButton,
  MaterialSelect,
  MaterialTextArea,
  MaterialTextField,
} from "./MaterialForm";

type VehicleTab =
  | "fleet"
  | "maintenance"
  | "repair"
  | "accident";

export default function VehiclesSection({
  onBack,
  onOpenFuel,
}: {
  onBack?: () => void;
  onOpenFuel?: () => void;
}) {
  const {
    currentUser,
    buses,
    maintenance,
    repairs,
    accidents,
    addMaintenance,
    toggleMaintenanceStatus,
    addRepair,
    resolveRepair,
    reportAccident,
  } = useAppStore();

  const [tab, setTab] = useState<VehicleTab>("fleet");
  const [search, setSearch] = useState("");
  const [selectedBus, setSelectedBus] = useState<BusVehicle | null>(null);

  const role = currentUser?.role || "Driver";
  const canResolveRepair = role === "Manager" || role === "Accountant";

  const activeBuses = buses.filter((b) => b.status !== "Sold");

  // Maintenance form
  const [mntBus, setMntBus] = useState(activeBuses[0]?.busNumber || "MH-01-AT-1024");
  const [mntTask, setMntTask] = useState("");
  const [mntType, setMntType] = useState<
    "Routine Service" | "Deep Cleaning" | "Tyre & Brake Check" | "AC Servicing"
  >("Deep Cleaning");
  const [mntCost, setMntCost] = useState("3500");

  // Repair form
  const [repBus, setRepBus] = useState(activeBuses[0]?.busNumber || "MH-01-AT-1024");
  const [repIssue, setRepIssue] = useState("");
  const [repWorkshop, setRepWorkshop] = useState("Mumbai Central Garage");
  const [repSeverity, setRepSeverity] = useState<"Low" | "Medium" | "Critical">("Medium");
  const [repCost, setRepCost] = useState("8500");

  // Accident form
  const [accBus, setAccBus] = useState(activeBuses[0]?.busNumber || "MH-01-AT-1024");
  const [accLocation, setAccLocation] = useState("");
  const [accSeverity, setAccSeverity] = useState<"Minor" | "Moderate" | "Major">("Minor");
  const [accDesc, setAccDesc] = useState("");
  const [accDamage, setAccDamage] = useState("15000");

  const totalActive = buses.filter((b) => b.status === "Active").length;
  const totalMaint = buses.filter((b) => b.status === "In Maintenance").length;
  const totalRepair = buses.filter((b) => b.status === "In Repair").length;
  const totalSold = buses.filter((b) => b.status === "Sold").length;

  const filteredBuses = buses.filter(
    (b) =>
      b.busNumber.toLowerCase().includes(search.toLowerCase()) ||
      b.model.toLowerCase().includes(search.toLowerCase()) ||
      b.depotCity.toLowerCase().includes(search.toLowerCase())
  );

  const getBusImage = (type: BusVehicle["type"]) => {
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
  };

  const tabs: { id: VehicleTab; label: string }[] = [
    { id: "fleet", label: `No. of Buses (${buses.length})` },
    { id: "maintenance", label: `Bus Maintenance (${maintenance.length})` },
    { id: "repair", label: `Bus Repair (${repairs.length})` },
    { id: "accident", label: `Bus Accident (${accidents.length})` },
  ];

  const vehicleTabsBar = (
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
      <SectionTopBar
        sectionName="Vehicles"
        onBack={onBack}
        rightSlot={
          <div className="flex items-center gap-2 text-[11px] font-semibold">
            <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-[#FF5A26] tabular-nums">
              {totalActive} Active
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-amber-600 tabular-nums">
              {totalMaint} Maint.
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-rose-600 tabular-nums">
              {totalRepair} Repair
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-[#8A8E8C] tabular-nums">
              {totalSold} Sold
            </span>
          </div>
        }
      />

      {/* TAB 1: FLEET OVERVIEW */}
      {tab === "fleet" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {vehicleTabsBar}
            <div className="flex items-center gap-3 bg-[#FFFFFF] border border-[#E6E8E7] rounded-full px-3.5 py-2 min-w-[240px] max-w-md flex-1">
              <SearchIcon className="w-4 h-4 text-[#8A8E8C]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by bus number, model, or city..."
                className="w-full text-xs focus:outline-none text-[#141514]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredBuses.map((bus) => (
              <div
                key={bus.busNumber}
                onClick={() => setSelectedBus(bus)}
                className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] hover:border-[#FF5A26] overflow-hidden shadow-xs hover:shadow-md transition cursor-pointer"
              >
                <div className="relative w-full h-36 bg-[#F4F5F4] overflow-hidden border-b border-[#E6E8E7]">
                  <img
                    src={getBusImage(bus.type)}
                    alt={`${bus.model} (${bus.busNumber})`}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm ${
                      bus.status === "Active"
                        ? "bg-[#FF5A26] text-[#FFFFFF]"
                        : bus.status === "In Maintenance"
                        ? "bg-amber-100 text-amber-800"
                        : bus.status === "In Repair"
                        ? "bg-rose-100 text-rose-800"
                        : "bg-[#F4F5F4] text-[#141514]"
                    }`}
                  >
                    {bus.status}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#FF5A26] flex items-center justify-center">
                        <BusIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-[#141514] text-base">{bus.busNumber}</h3>
                        <p className="text-xs text-[#8A8E8C]">{bus.model}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 mt-4 pt-4 border-t border-[#E6E8E7] text-xs">
                    <div>
                      <span className="text-[#8A8E8C] block">Coach Type</span>
                      <span className="font-semibold text-[#141514]">
                        {bus.type} ({bus.capacity} Seats)
                      </span>
                    </div>
                    <div>
                      <span className="text-[#8A8E8C] block">Depot City</span>
                      <span className="font-semibold text-[#141514]">{bus.depotCity}</span>
                    </div>
                    <div>
                      <span className="text-[#8A8E8C] block">Assigned Driver</span>
                      <span className="font-semibold text-[#141514]">{bus.assignedDriver}</span>
                    </div>
                    <div>
                      <span className="text-[#8A8E8C] block">Odometer</span>
                      <span className="font-semibold text-[#141514]">
                        {bus.odometerKm.toLocaleString("en-IN")} km
                      </span>
                    </div>
                  </div>
                  {bus.status === "Sold" && bus.buyerName && (
                    <div className="mt-3 p-2.5 rounded-xl bg-[#F4F5F4] text-xs text-[#141514]/80">
                      Sold to <strong>{bus.buyerName}</strong> for{" "}
                      <strong>{formatINR(bus.soldPrice || 0)}</strong> on {bus.soldDate}
                    </div>
                  )}
                  <p className="mt-3 text-[11px] font-semibold text-[#FF5A26]">
                    Click card for full coach details →
                  </p>
                </div>
              </div>
            ))}
          </div>

          {selectedBus && (
            <div
              onClick={() => setSelectedBus(null)}
              className="fixed inset-0 z-50 bg-[#141514]/35 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-[#FFFFFF] rounded-3xl border border-[#FF5A26]/30 max-w-lg w-full overflow-hidden shadow-2xl"
              >
                <div className="relative h-52 bg-[#F4F5F4]">
                  <img
                    src={getBusImage(selectedBus.type)}
                    alt={selectedBus.model}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setSelectedBus(null)}
                    className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#FFFFFF]/90 text-[#141514] text-xs font-bold shadow cursor-pointer"
                  >
                    ✕ Close
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#FF5A26] uppercase">
                        {selectedBus.type} · {selectedBus.capacity} Seats
                      </span>
                      <h3 className="text-2xl font-bold text-[#141514]">
                        {selectedBus.busNumber}
                      </h3>
                      <p className="text-sm text-[#8A8E8C]">{selectedBus.model}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#F4F5F4] text-[#141514] text-xs font-bold">
                      {selectedBus.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs pt-3 border-t border-[#E6E8E7]">
                    <div>
                      <span className="text-[#8A8E8C] block">Depot City</span>
                      <strong className="text-[#141514]">{selectedBus.depotCity}</strong>
                    </div>
                    <div>
                      <span className="text-[#8A8E8C] block">Assigned Driver</span>
                      <strong className="text-[#141514]">{selectedBus.assignedDriver}</strong>
                    </div>
                    <div>
                      <span className="text-[#8A8E8C] block">Odometer</span>
                      <strong className="text-[#141514]">
                        {selectedBus.odometerKm.toLocaleString("en-IN")} km
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#8A8E8C] block">Purchase Date &amp; Value</span>
                      <strong className="text-[#141514]">
                        {selectedBus.purchaseDate} ({formatINR(selectedBus.purchasePrice)})
                      </strong>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBus(null);
                        setTab("maintenance");
                      }}
                      className="py-2 rounded-xl bg-[#141514] text-[#FFFFFF] text-xs font-semibold cursor-pointer"
                    >
                      Maintenance
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBus(null);
                        if (onOpenFuel) {
                          onOpenFuel();
                        } else {
                          setTab("repair");
                        }
                      }}
                      className="py-2 rounded-xl bg-[#F4F5F4] text-[#141514] text-xs font-semibold cursor-pointer"
                    >
                      Petrolings
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: BUS MAINTENANCE */}
      {tab === "maintenance" && (
        <div className="space-y-5">
          <CommandSummaryStrip
            leftSlot={vehicleTabsBar}
            cards={[
              {
                title: "Maintenance logs",
                subtitle: "Scheduled & completed",
                value: maintenance.length,
                badge: `${maintenance.filter((m) => m.status === "Completed").length} Done`,
                accent: "emerald",
                showTicks: true,
                tickRatio:
                  maintenance.filter((m) => m.status === "Completed").length /
                  Math.max(1, maintenance.length),
              },
              {
                title: "Scheduled due",
                subtitle: "Upcoming coach service",
                value: maintenance.filter((m) => m.status === "Scheduled").length,
                badge: "Active Queue",
                accent: "orange",
                showTicks: true,
                tickRatio: 0.45,
              },
              {
                title: "Maintenance spend",
                subtitle: "Total service cost",
                value: formatINR(maintenance.reduce((s, m) => s + m.cost, 0)),
                badge: "Fleet Care",
                accent: "dark",
                showTicks: true,
                tickRatio: 0.72,
              },
            ]}
          />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!mntTask.trim()) return;
              addMaintenance({
                busNumber: mntBus,
                task: mntTask,
                type: mntType,
                date: new Date().toISOString().slice(0, 10),
                nextDue: "2027-03-30",
                cost: Number(mntCost) || 0,
                performedBy: currentUser?.name || "Depot Staff",
                status: "Scheduled",
              });
              setMntTask("");
            }}
            className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-5 space-y-3.5 h-fit"
          >
            <h3 className="text-lg font-bold text-[#141514] flex items-center gap-2">
              <PlusIcon className="w-4 h-4 text-[#FF5A26]" />
              Log Bus Maintenance
            </h3>
            <MaterialSelect
              label="Bus Number"
              value={mntBus}
              onChange={(e) => setMntBus(e.target.value)}
            >
              {activeBuses.map((b) => (
                <option key={b.busNumber} value={b.busNumber}>
                  {b.busNumber} ({b.depotCity})
                </option>
              ))}
            </MaterialSelect>
            <MaterialSelect
              label="Maintenance Type"
              value={mntType}
              onChange={(e) => setMntType(e.target.value as typeof mntType)}
            >
              <option value="Routine Service">Routine Service</option>
              <option value="Deep Cleaning">Deep Cleaning</option>
              <option value="Tyre & Brake Check">Tyre &amp; Brake Check</option>
              <option value="AC Servicing">AC Servicing</option>
            </MaterialSelect>
            <MaterialTextField
              label="Task Description"
              type="text"
              required
              value={mntTask}
              onChange={(e) => setMntTask(e.target.value)}
              placeholder="e.g. Sleeper cabin sanitization & tyre rotation"
            />
            <MaterialTextField
              label="Estimated Cost (₹)"
              type="number"
              value={mntCost}
              onChange={(e) => setMntCost(e.target.value)}
            />
            <MaterialButton type="submit" variant="filled" fullWidth>
              Add Maintenance Record
            </MaterialButton>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {maintenance.map((m) => (
              <div
                key={m.id}
                className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#F4F5F4] text-[#141514]">
                      {m.busNumber}
                    </span>
                    <span className="text-xs font-semibold text-[#FF5A26]">{m.type}</span>
                    <span className="text-xs text-[#8A8E8C]">• {m.date}</span>
                  </div>
                  <p className="font-semibold text-[#141514] mt-1 text-sm">{m.task}</p>
                  <p className="text-xs text-[#8A8E8C] mt-0.5">
                    By {m.performedBy} • Cost: <strong>{formatINR(m.cost)}</strong> • Next Due:{" "}
                    {m.nextDue}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleMaintenanceStatus(m.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer shrink-0 ${
                    m.status === "Completed"
                      ? "bg-[#F4F5F4] text-[#141514] border border-[#FF5A26]/40"
                      : "bg-amber-50 text-amber-800 border border-amber-200"
                  }`}
                >
                  {m.status === "Completed" ? "✓ Completed" : "Mark Completed"}
                </button>
              </div>
            ))}
          </div>
          </div>
        </div>
      )}

      {/* TAB 3: BUS REPAIR */}
      {tab === "repair" && (
        <div className="space-y-5">
          <CommandSummaryStrip
            leftSlot={vehicleTabsBar}
            cards={[
              {
                title: "Repair tickets",
                subtitle: "Workshop faults",
                value: repairs.length,
                badge: `${repairs.filter((r) => r.status !== "Resolved").length} Open`,
                accent: "orange",
                showTicks: true,
                tickRatio: 0.55,
              },
              {
                title: "Resolved repairs",
                subtitle: "Cleared for highway",
                value: repairs.filter((r) => r.status === "Resolved").length,
                badge: "Verified",
                accent: "emerald",
                showTicks: true,
                tickRatio:
                  repairs.filter((r) => r.status === "Resolved").length /
                  Math.max(1, repairs.length),
              },
              {
                title: "Repair cost",
                subtitle: "Total workshop billing",
                value: formatINR(repairs.reduce((s, r) => s + r.cost, 0)),
                badge: "Workshop",
                accent: "dark",
                showTicks: true,
                tickRatio: 0.65,
              },
            ]}
          />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!repIssue.trim()) return;
              addRepair({
                busNumber: repBus,
                issue: repIssue,
                workshop: repWorkshop,
                severity: repSeverity,
                cost: Number(repCost) || 0,
                reportedDate: new Date().toISOString().slice(0, 10),
                status: "In Progress",
              });
              setRepIssue("");
            }}
            className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-5 space-y-3.5 h-fit"
          >
            <h3 className="text-lg font-bold text-[#141514] flex items-center gap-2">
              <WrenchIcon className="w-4 h-4 text-[#FF5A26]" />
              Report Bus Repair
            </h3>
            <MaterialSelect
              label="Bus Number"
              value={repBus}
              onChange={(e) => setRepBus(e.target.value)}
            >
              {activeBuses.map((b) => (
                <option key={b.busNumber} value={b.busNumber}>
                  {b.busNumber}
                </option>
              ))}
            </MaterialSelect>
            <MaterialTextField
              label="Issue / Fault"
              type="text"
              required
              value={repIssue}
              onChange={(e) => setRepIssue(e.target.value)}
              placeholder="e.g. Alternator belt replacement"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <MaterialSelect
                label="Severity"
                value={repSeverity}
                onChange={(e) => setRepSeverity(e.target.value as typeof repSeverity)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="Critical">Critical</option>
              </MaterialSelect>
              <MaterialTextField
                label="Est. Cost (₹)"
                type="number"
                value={repCost}
                onChange={(e) => setRepCost(e.target.value)}
              />
            </div>
            <MaterialTextField
              label="Workshop"
              type="text"
              value={repWorkshop}
              onChange={(e) => setRepWorkshop(e.target.value)}
            />
            <MaterialButton type="submit" variant="filled" fullWidth>
              Create Repair Ticket
            </MaterialButton>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {repairs.map((r) => (
              <div
                key={r.id}
                className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#F4F5F4] text-[#141514]">
                      {r.busNumber}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded ${
                        r.severity === "Critical"
                          ? "bg-rose-100 text-rose-700"
                          : r.severity === "Medium"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-[#F4F5F4] text-[#141514]"
                      }`}
                    >
                      {r.severity}
                    </span>
                    <span className="text-xs text-[#8A8E8C]">Reported {r.reportedDate}</span>
                  </div>
                  <p className="font-semibold text-[#141514] mt-1 text-sm">{r.issue}</p>
                  <p className="text-xs text-[#8A8E8C] mt-0.5">
                    Workshop: {r.workshop} • Cost: <strong>{formatINR(r.cost)}</strong>
                  </p>
                </div>
                {r.status === "Resolved" ? (
                  <span className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F4F5F4] text-[#141514]">
                    ✓ Resolved
                  </span>
                ) : canResolveRepair ? (
                  <button
                    type="button"
                    onClick={() => resolveRepair(r.id)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FF5A26] hover:bg-[#E44B1B] text-[#FFFFFF] cursor-pointer"
                  >
                    Mark Resolved
                  </button>
                ) : (
                  <span className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-50 text-amber-700">
                    {r.status}
                  </span>
                )}
              </div>
            ))}
          </div>
          </div>
        </div>
      )}

      {/* TAB 4: BUS ACCIDENT */}
      {tab === "accident" && (
        <div className="space-y-5">
          <CommandSummaryStrip
            leftSlot={vehicleTabsBar}
            cards={[
              {
                title: "Accident reports",
                subtitle: "Pan-India incidents",
                value: accidents.length,
                badge: "Safety Log",
                accent: "orange",
                showTicks: true,
                tickRatio: 0.35,
              },
              {
                title: "Insurance claims",
                subtitle: "Filed & under review",
                value: accidents.filter((a) => a.insuranceClaim !== "Not Needed").length,
                badge: "Tracked",
                accent: "emerald",
                showTicks: true,
                tickRatio: 0.8,
              },
              {
                title: "Estimated damage",
                subtitle: "Total claim value",
                value: formatINR(accidents.reduce((s, a) => s + a.estimatedDamage, 0)),
                badge: "Insured",
                accent: "dark",
                showTicks: true,
                tickRatio: 0.5,
              },
            ]}
          />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!accLocation.trim() || !accDesc.trim()) return;
              reportAccident({
                busNumber: accBus,
                driverName: currentUser?.name || "Assigned Driver",
                date: new Date().toISOString().slice(0, 10),
                location: accLocation,
                severity: accSeverity,
                description: accDesc,
                insuranceClaim: "Filed",
                estimatedDamage: Number(accDamage) || 0,
              });
              setAccLocation("");
              setAccDesc("");
            }}
            className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-5 space-y-3.5 h-fit"
          >
            <h3 className="text-lg font-bold text-[#141514] flex items-center gap-2">
              <AlertTriangleIcon className="w-4 h-4 text-[#FF5A26]" />
              Report Bus Accident
            </h3>
            <MaterialSelect
              label="Bus Number"
              value={accBus}
              onChange={(e) => setAccBus(e.target.value)}
            >
              {activeBuses.map((b) => (
                <option key={b.busNumber} value={b.busNumber}>
                  {b.busNumber}
                </option>
              ))}
            </MaterialSelect>
            <MaterialTextField
              label="Highway / City Location"
              type="text"
              required
              value={accLocation}
              onChange={(e) => setAccLocation(e.target.value)}
              placeholder="e.g. NH-48 near Surat Bypass"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <MaterialSelect
                label="Severity"
                value={accSeverity}
                onChange={(e) => setAccSeverity(e.target.value as typeof accSeverity)}
              >
                <option value="Minor">Minor</option>
                <option value="Moderate">Moderate</option>
                <option value="Major">Major</option>
              </MaterialSelect>
              <MaterialTextField
                label="Est. Damage (₹)"
                type="number"
                value={accDamage}
                onChange={(e) => setAccDamage(e.target.value)}
              />
            </div>
            <MaterialTextArea
              label="Incident Details"
              rows={3}
              required
              value={accDesc}
              onChange={(e) => setAccDesc(e.target.value)}
              placeholder="Describe incident & passenger safety status..."
            />
            <MaterialButton type="submit" variant="filled" fullWidth>
              Submit Accident Report
            </MaterialButton>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {accidents.map((a) => (
              <div
                key={a.id}
                className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded bg-[#F4F5F4] text-[#141514]">
                      {a.busNumber}
                    </span>
                    <span className="text-xs font-semibold text-[#8A8E8C]">
                      Driver: {a.driverName}
                    </span>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800">
                    Insurance: {a.insuranceClaim}
                  </span>
                </div>
                <p className="font-semibold text-[#141514] mt-2 text-sm">{a.location}</p>
                <p className="text-sm text-[#141514]/80 mt-1">{a.description}</p>
                <p className="text-xs text-[#8A8E8C] mt-2">
                  Date: {a.date} • Severity: {a.severity} • Est. Damage:{" "}
                  <strong className="text-[#141514]">{formatINR(a.estimatedDamage)}</strong>
                </p>
              </div>
            ))}
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
