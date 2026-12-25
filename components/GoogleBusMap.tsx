"use client";

import React, { useState } from "react";
import { useAppStore } from "@/lib/store";
import { BusIcon, MapPinIcon, NavigationIcon, SearchIcon } from "./Icons";
import { MaterialButton, MaterialTextField } from "./MaterialForm";

interface GoogleBusMapProps {
  selectedBusNumber?: string;
  onSelectBus?: (busNumber: string) => void;
  title?: string;
}

export default function GoogleBusMap({
  selectedBusNumber,
  onSelectBus,
  title = "Live Track Bus & Google Maps",
}: GoogleBusMapProps) {
  const { currentUser, liveTracking, advanceBusTracking, driverLogs, sendDriverDispatch } =
    useAppStore();
  const [internalBus, setInternalBus] = useState(
    liveTracking[0]?.busNumber || "MH-01-AT-1024"
  );
  const [trackSearch, setTrackSearch] = useState("");
  const [mapMode, setMapMode] = useState<"location" | "route">("route");
  const [driverMessage, setDriverMessage] = useState("");

  const filteredTrackers = liveTracking.filter(
    (t) =>
      t.busNumber.toLowerCase().includes(trackSearch.toLowerCase()) ||
      t.route.toLowerCase().includes(trackSearch.toLowerCase()) ||
      t.currentCity.toLowerCase().includes(trackSearch.toLowerCase())
  );

  const activeBusNo = selectedBusNumber || internalBus;
  const activeBus =
    liveTracking.find((b) => b.busNumber === activeBusNo) ||
    filteredTrackers[0] ||
    liveTracking[0];

  const handleSelect = (busNumber: string) => {
    setInternalBus(busNumber);
    onSelectBus?.(busNumber);
  };

  if (!activeBus) return null;

  const cleanOrigin = activeBus.origin.split("(")[0].trim();
  const cleanDest = activeBus.destination.split("(")[0].trim();

  const embedUrl =
    mapMode === "route"
      ? `https://maps.google.com/maps?saddr=${encodeURIComponent(
          `${cleanOrigin}, India`
        )}&daddr=${encodeURIComponent(`${cleanDest}, India`)}&output=embed`
      : `https://maps.google.com/maps?q=${activeBus.lat},${activeBus.lng}&z=10&output=embed`;

  const externalMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    `${cleanOrigin}, India`
  )}&destination=${encodeURIComponent(`${cleanDest}, India`)}`;

  const movingBuses = liveTracking.filter((b) => b.status === "Moving");

  return (
    <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] overflow-hidden shadow-sm">
      {/* Header Bar */}
      <div className="p-4 sm:p-5 border-b border-[#E6E8E7] flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-[#F4F5F4]">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A26] animate-pulse" />
            <h3 className="text-lg font-bold text-[#141514]">{title}</h3>
            <span className="px-2 py-0.5 rounded-full bg-[#FFFFFF] border border-[#FF5A26]/40 text-[#FF5A26] text-[11px] font-bold">
              {movingBuses.length} On Highway
            </span>
          </div>
          <p className="text-xs text-[#8A8E8C] mt-0.5">
            Search &amp; select any bus on the left to view live Google Map, highway telemetry, checkpoints, and connect with the driver.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#F4F5F4] p-1 border border-[#E6E8E7]">
            <button
              type="button"
              onClick={() => setMapMode("route")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                mapMode === "route"
                  ? "bg-[#FF5A26] text-[#FFFFFF]"
                  : "text-[#8A8E8C] hover:text-[#141514]"
              }`}
            >
              Full Route Map
            </button>
            <button
              type="button"
              onClick={() => setMapMode("location")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                mapMode === "location"
                  ? "bg-[#FF5A26] text-[#FFFFFF]"
                  : "text-[#8A8E8C] hover:text-[#141514]"
              }`}
            >
              Live GPS Pin
            </button>
          </div>

          <a
            href={externalMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#E6E8E7] hover:bg-[#F4F5F4] text-[#141514] text-xs font-semibold transition"
          >
            <NavigationIcon className="w-3.5 h-3.5 text-[#FF5A26]" />
            Open in Google Maps
          </a>

          <button
            type="button"
            onClick={() => advanceBusTracking(activeBus.busNumber)}
            className="px-3 py-2 rounded-xl bg-[#FF5A26] hover:bg-[#E44B1B] text-[#FFFFFF] text-xs font-semibold cursor-pointer"
          >
            Simulate GPS Tick (+12%)
          </button>
        </div>
      </div>

      {/* Unified Single Section: Left Vertical Bus List + Right Full Info & Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Vertical Column */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E6E8E7] p-4 space-y-3 bg-[#FFFFFF]">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#E6E8E7] bg-[#F4F5F4]/50">
            <SearchIcon className="w-4 h-4 text-[#8A8E8C] shrink-0" />
            <input
              type="text"
              value={trackSearch}
              onChange={(e) => setTrackSearch(e.target.value)}
              placeholder="Search bus no. or city..."
              className="w-full text-xs bg-transparent focus:outline-none text-[#141514]"
            />
          </div>

          <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8E8C] px-1">
            Live Tracking Buses ({filteredTrackers.length})
          </p>

          <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-0.5">
            {filteredTrackers.map((bus) => {
              const isSelected = bus.busNumber === activeBus.busNumber;
              return (
                <button
                  key={bus.busNumber}
                  type="button"
                  onClick={() => handleSelect(bus.busNumber)}
                  className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer ${
                    isSelected
                      ? "bg-[#F4F5F4] text-[#141514] border-[#FF5A26] shadow-sm"
                      : "bg-[#F4F5F4]/60 hover:bg-[#F4F5F4] border-[#E6E8E7] text-[#141514]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs flex items-center gap-1.5">
                      <BusIcon
                        className="w-3.5 h-3.5 text-[#FF5A26]"
                      />
                      {bus.busNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        bus.status === "Moving"
                          ? isSelected
                            ? "bg-[#FF5A26] text-[#FFFFFF]"
                            : "bg-[#F4F5F4] text-[#141514]"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {bus.status === "Moving" ? `${bus.speedKmh} km/h` : bus.status}
                    </span>
                  </div>
                  <p className="text-xs font-semibold mt-1.5 text-[#141514]">
                    {bus.route}
                  </p>
                  <p className="text-[11px] mt-1 flex items-center gap-1 text-[#8A8E8C]">
                    <MapPinIcon className="w-3 h-3 shrink-0" />
                    {bus.currentCity} • {bus.progressPercent}%
                  </p>
                  <div className="w-full h-1.5 rounded-full bg-[#141514]/15 mt-2 overflow-hidden">
                    <div
                      className="h-full bg-[#FF5A26] rounded-full"
                      style={{ width: `${bus.progressPercent}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Google Map + Live Telemetry + Checkpoints + Connect with Driver */}
        <div className="lg:col-span-8 flex flex-col">
          {/* Google Map */}
          <div className="relative w-full h-[320px] sm:h-[360px] bg-[#F4F5F4] border-b border-[#E6E8E7]">
            <iframe
              key={`${activeBus.busNumber}-${mapMode}-${activeBus.lat}-${activeBus.lng}`}
              title={`Google Map for ${activeBus.busNumber}`}
              src={embedUrl}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          {/* Full Bus Telemetry, Checkpoints & Driver Connect */}
          <div className="p-5 space-y-5 bg-[#FFFFFF]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#F4F5F4] text-[#141514] text-[11px] font-bold mb-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#FF5A26] animate-pulse" />
                  LIVE GPS TELEMETRY · {activeBus.status.toUpperCase()}
                </div>
                <h4 className="text-xl font-bold text-[#141514]">
                  {activeBus.busNumber} — {activeBus.route}
                </h4>
                <p className="text-xs text-[#8A8E8C] mt-0.5">
                  {activeBus.origin} → {activeBus.destination} • GPS: {activeBus.lat.toFixed(4)}° N,{" "}
                  {activeBus.lng.toFixed(4)}° E
                </p>
              </div>
            </div>

            {/* 4 Telemetry Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-[#F4F5F4] border border-[#1B3B3A]/5">
                <p className="text-[11px] text-[#8A8E8C]">Current Location</p>
                <p className="font-semibold text-[#141514] text-xs mt-0.5">
                  {activeBus.currentCity}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#F4F5F4] border border-[#1B3B3A]/5">
                <p className="text-[11px] text-[#8A8E8C]">Highway</p>
                <p className="font-semibold text-[#141514] text-xs mt-0.5">
                  {activeBus.highway}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#F4F5F4] border border-[#1B3B3A]/5">
                <p className="text-[11px] text-[#8A8E8C]">Live Speed</p>
                <p className="font-semibold text-[#141514] text-xs mt-0.5">
                  {activeBus.speedKmh} km/h
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#F4F5F4] border border-[#1B3B3A]/5">
                <p className="text-[11px] text-[#8A8E8C]">ETA</p>
                <p className="font-semibold text-[#141514] text-xs mt-0.5">
                  {activeBus.eta}
                </p>
              </div>
            </div>

            {/* Checkpoints Progress */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-[#8A8E8C] mb-2">
                <span>Journey Progress</span>
                <span>{activeBus.progressPercent}% Completed</span>
              </div>
              <div className="w-full h-2.5 bg-[#F4F5F4] rounded-full overflow-hidden mb-3">
                <div
                  className="h-full bg-gradient-to-r from-[#141514] to-[#FF5A26] rounded-full transition-all duration-500"
                  style={{ width: `${activeBus.progressPercent}%` }}
                />
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {activeBus.checkpoints.map((cp, idx) => {
                  const threshold = (idx / (activeBus.checkpoints.length - 1)) * 100;
                  const reached = activeBus.progressPercent >= threshold;
                  return (
                    <div key={cp} className="text-center">
                      <div
                        className={`w-3 h-3 rounded-full mx-auto mb-1 ${
                          reached ? "bg-[#FF5A26] ring-4 ring-[#E4EEEE]" : "bg-[#141514]/20"
                        }`}
                      />
                      <p
                        className={`text-[11px] font-medium ${
                          reached ? "text-[#141514] font-semibold" : "text-[#8A8E8C]"
                        }`}
                      >
                        {cp}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Connect with On-Duty Driver */}
            <div className="pt-4 border-t border-[#E6E8E7] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF5A26]">
                    Connect with On-Duty Driver
                  </p>
                  <p className="text-sm font-bold text-[#141514] mt-0.5">
                    {activeBus.driverName} · {activeBus.driverPhone}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`tel:${activeBus.driverPhone.replace(/\s+/g, "")}`}
                    className="px-3.5 py-2 rounded-xl bg-[#FF5A26] hover:bg-[#E44B1B] text-[#FFFFFF] text-xs font-semibold transition"
                  >
                    Call Driver
                  </a>
                  <a
                    href={`https://wa.me/${activeBus.driverPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                      `Hello ${activeBus.driverName}, checking live status for ${activeBus.busNumber} (${activeBus.route}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-[#F4F5F4] hover:bg-[#E6E8E7] text-[#141514] border border-[#FF5A26]/40 text-xs font-semibold transition"
                  >
                    WhatsApp Driver
                  </a>
                </div>
              </div>

              <div className="rounded-xl bg-[#F4F5F4] p-3.5 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {[
                    "Share live cabin status",
                    "Fog / traffic caution ahead",
                    "Confirm next stop passenger boarding",
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        sendDriverDispatch(activeBus.busNumber, activeBus.driverName, preset)
                      }
                      className="px-2.5 py-1 rounded-lg bg-[#FFFFFF] hover:bg-[#F4F5F4] border border-[#E6E8E7] text-[11px] font-semibold text-[#141514] cursor-pointer"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendDriverDispatch(
                      activeBus.busNumber,
                      activeBus.driverName,
                      driverMessage
                    );
                    setDriverMessage("");
                  }}
                  className="flex items-end gap-2"
                >
                  <MaterialTextField
                    label={`Dispatch Message to ${activeBus.driverName}`}
                    type="text"
                    value={driverMessage}
                    onChange={(e) => setDriverMessage(e.target.value)}
                    placeholder="Type highway or passenger instruction..."
                    containerClassName="flex-1"
                  />
                  <MaterialButton type="submit" variant="filled">
                    Send
                  </MaterialButton>
                </form>

                {(driverLogs[activeBus.busNumber] || []).length > 0 && (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pt-1">
                    {(driverLogs[activeBus.busNumber] || []).map((msg) => (
                      <div
                        key={msg.id}
                        className="px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#E6E8E7] text-xs flex items-start justify-between gap-2"
                      >
                        <div>
                          <span className="font-bold text-[#141514]">{msg.sender}: </span>
                          <span className="text-[#141514]/80">{msg.text}</span>
                        </div>
                        <span className="text-[10px] text-[#8A8E8C] shrink-0">{msg.time}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
