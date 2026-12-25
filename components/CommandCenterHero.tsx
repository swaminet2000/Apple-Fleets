"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useAppStore } from "@/lib/store";
import BusDetailsModal from "./BusDetailsModal";
import { BusIcon, CloseIcon, MessageCircleIcon, NavigationIcon } from "./Icons";
import { MaterialButton, MaterialTextField } from "./MaterialForm";

interface CommandCenterHeroProps {
  selectedBus: string;
  onSelectBus: (busNumber: string) => void;
  onOpenGoogleMaps: () => void;
}

const CHALISGAON: [number, number] = [20.4606, 75.016];

// Fallback highway waypoints (used immediately before OSRM live road geometry loads)
const ROUTE_CONFIG: Record<
  string,
  { color: string; dest: [number, number]; fallbackPath: [number, number][] }
> = {
  "MH-01-AT-1024": {
    color: "#FF5A26",
    dest: [28.6139, 77.209], // Chalisgaon -> Delhi
    fallbackPath: [
      CHALISGAON,
      [20.9042, 74.7749], // Dhule
      [22.7196, 75.8577], // Indore
      [24.647, 77.3119], // Guna
      [26.2183, 78.1828], // Gwalior
      [27.1767, 78.0081], // Agra
      [28.6139, 77.209], // Delhi
    ],
  },
  "DL-01-AT-2045": {
    color: "#6366F1",
    dest: [22.5726, 88.3639], // Chalisgaon -> Kolkata
    fallbackPath: [
      CHALISGAON,
      [21.0077, 75.5626], // Jalgaon
      [20.7002, 77.0082], // Akola
      [21.1458, 79.0882], // Nagpur
      [21.2514, 81.6296], // Raipur
      [21.4669, 83.9812], // Sambalpur
      [22.346, 87.232], // Kharagpur
      [22.5726, 88.3639], // Kolkata
    ],
  },
  "TS-09-AT-6033": {
    color: "#F59E0B",
    dest: [12.9716, 77.5946], // Chalisgaon -> Bengaluru
    fallbackPath: [
      CHALISGAON,
      [19.8762, 75.3433], // Sambhajinagar
      [17.6599, 75.9064], // Solapur
      [16.8302, 75.71], // Vijayapura
      [14.2251, 76.398], // Chitradurga
      [12.9716, 77.5946], // Bengaluru
    ],
  },
  "KA-01-AT-3099": {
    color: "#10B981",
    dest: [19.076, 72.8777], // Chalisgaon -> Mumbai
    fallbackPath: [
      CHALISGAON,
      [20.5579, 74.5089], // Malegaon
      [19.9975, 73.7898], // Nashik
      [19.6952, 73.5626], // Igatpuri
      [19.2183, 72.9781], // Thane
      [19.076, 72.8777], // Mumbai
    ],
  },
};

function latLngToWorld(lat: number, lng: number, zoom: number) {
  const scale = 256 * Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const y =
    (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { x, y };
}

function interpolateOnRoad(
  path: [number, number][],
  ratio: number
): { lat: number; lng: number; nextLat: number; nextLng: number } {
  if (path.length === 0) {
    return { lat: CHALISGAON[0], lng: CHALISGAON[1], nextLat: CHALISGAON[0], nextLng: CHALISGAON[1] };
  }
  if (path.length === 1) {
    return { lat: path[0][0], lng: path[0][1], nextLat: path[0][0], nextLng: path[0][1] };
  }
  const clamped = Math.max(0, Math.min(1, ratio));
  // Compute cumulative segment lengths
  const segLens: number[] = [];
  let totalLen = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const dLat = path[i + 1][0] - path[i][0];
    const dLng = path[i + 1][1] - path[i][1];
    const len = Math.hypot(dLat, dLng);
    segLens.push(len);
    totalLen += len;
  }
  if (totalLen === 0) {
    return { lat: path[0][0], lng: path[0][1], nextLat: path[1][0], nextLng: path[1][1] };
  }
  let targetDist = clamped * totalLen;
  for (let i = 0; i < segLens.length; i++) {
    if (targetDist <= segLens[i] || i === segLens.length - 1) {
      const t = segLens[i] === 0 ? 0 : targetDist / segLens[i];
      const lat = path[i][0] + (path[i + 1][0] - path[i][0]) * t;
      const lng = path[i][1] + (path[i + 1][1] - path[i][1]) * t;
      return { lat, lng, nextLat: path[i + 1][0], nextLng: path[i + 1][1] };
    }
    targetDist -= segLens[i];
  }
  const last = path[path.length - 1];
  return { lat: last[0], lng: last[1], nextLat: last[0], nextLng: last[1] };
}

export default function CommandCenterHero({
  selectedBus,
  onSelectBus,
  onOpenGoogleMaps,
}: CommandCenterHeroProps) {
  const {
    liveTracking,
    bookings,
    customerCareChats,
    sendCustomerCareMessage,
    advanceBusTracking,
    tickLivePositions,
  } = useAppStore();
  const [filter, setFilter] = useState<"all" | "moving" | "halted">("all");
  const [liveMotion, setLiveMotion] = useState(true);
  const [chatPopupBus, setChatPopupBus] = useState<string | null>(null);
  const [busDetailsPopupBus, setBusDetailsPopupBus] = useState<string | null>(null);
  const [popupReply, setPopupReply] = useState("");

  // Live OSRM road polylines ([lat, lng][])
  const [roadPaths, setRoadPaths] = useState<Record<string, [number, number][]>>(() => {
    const initial: Record<string, [number, number][]> = {};
    for (const [k, v] of Object.entries(ROUTE_CONFIG)) {
      initial[k] = v.fallbackPath;
    }
    return initial;
  });

  useEffect(() => {
    let cancelled = false;
    async function fetchRoadGeometry() {
      const entries = Object.entries(ROUTE_CONFIG);
      await Promise.all(
        entries.map(async ([busNo, cfg]) => {
          try {
            const url = `https://router.project-osrm.org/route/v1/driving/${CHALISGAON[1]},${CHALISGAON[0]};${cfg.dest[1]},${cfg.dest[0]}?overview=full&geometries=geojson`;
            const res = await fetch(url);
            if (!res.ok) return;
            const data = await res.json();
            const coords: [number, number][] | undefined =
              data?.routes?.[0]?.geometry?.coordinates;
            if (!cancelled && coords && coords.length > 2) {
              // GeoJSON is [lng, lat] -> convert to [lat, lng]
              setRoadPaths((prev) => ({
                ...prev,
                [busNo]: coords.map(([lng, lat]) => [lat, lng]),
              }));
            }
          } catch {
            // Keep multi-waypoint highway fallback
          }
        })
      );
    }
    fetchRoadGeometry();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!liveMotion) return;
    const id = setInterval(() => {
      tickLivePositions();
    }, 1000);
    return () => clearInterval(id);
  }, [liveMotion, tickLivePositions]);

  // Real Web-Mercator Map Viewport (centered near Chalisgaon / Central India)
  const [zoom, setZoom] = useState(5);
  const [center, setCenter] = useState<{ lat: number; lng: number }>({
    lat: 21.2,
    lng: 78.2,
  });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    startLat: number;
    startLng: number;
  } | null>(null);

  const filteredBuses = liveTracking.filter((b) => {
    if (filter === "moving") return b.status === "Moving";
    if (filter === "halted") return b.status !== "Moving";
    return true;
  });

  const activeBus =
    liveTracking.find((b) => b.busNumber === selectedBus) || liveTracking[0];
  const bookingInfo = bookings.find(
    (b) => b.busNumber === activeBus?.busNumber
  ) || { totalSeats: 44, bookedSeats: 41 };

  const totalSeats = Math.min(28, bookingInfo.totalSeats);
  const filledSeats = Math.round(
    (bookingInfo.bookedSeats / Math.max(1, bookingInfo.totalSeats)) * totalSeats
  );

  const getBusRoadPos = (busNumber: string, progressPercent: number) => {
    const path = roadPaths[busNumber] || ROUTE_CONFIG[busNumber]?.fallbackPath || [CHALISGAON];
    return interpolateOnRoad(path, progressPercent / 100);
  };

  const handleSelectBusAndFocus = (busNumber: string) => {
    onSelectBus(busNumber);
    const target = liveTracking.find((b) => b.busNumber === busNumber);
    if (target) {
      const roadPos = getBusRoadPos(target.busNumber, target.progressPercent);
      setCenter({ lat: roadPos.lat, lng: roadPos.lng });
      setZoom((z) => (z < 7 ? 7 : z));
    }
  };

  const handleZoomIn = () => setZoom((z) => Math.min(12, z + 1));
  const handleZoomOut = () => setZoom((z) => Math.max(4, z - 1));
  const handleResetIndia = () => {
    setZoom(5);
    setCenter({ lat: 21.2, lng: 78.2 });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startLat: center.lat,
      startLng: center.lng,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const scale = 256 * Math.pow(2, zoom);
    const dLng = (-dx / scale) * 360;
    const dLat = (dy / scale) * 260;
    setCenter({
      lat: Math.max(5, Math.min(36, dragRef.current.startLat + dLat)),
      lng: Math.max(66, Math.min(98, dragRef.current.startLng + dLng)),
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    dragRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.deltaY < 0) handleZoomIn();
    else handleZoomOut();
  };

  const boxW = 1400;
  const boxH = 580;
  const centerWorld = latLngToWorld(center.lat, center.lng, zoom);
  const centerTileX = Math.floor(centerWorld.x / 256);
  const centerTileY = Math.floor(centerWorld.y / 256);
  const maxTile = Math.pow(2, zoom);

  const tiles = useMemo(() => {
    const list: { key: string; url: string; left: number; top: number }[] = [];
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        const tx = centerTileX + dx;
        const ty = centerTileY + dy;
        if (tx < 0 || ty < 0 || tx >= maxTile || ty >= maxTile) continue;
        const worldX = tx * 256;
        const worldY = ty * 256;
        list.push({
          key: `${zoom}-${tx}-${ty}`,
          url: `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/${zoom}/${ty}/${tx}`,
          left: boxW / 2 + (worldX - centerWorld.x),
          top: boxH / 2 + (worldY - centerWorld.y),
        });
      }
    }
    return list;
  }, [zoom, centerTileX, centerTileY, maxTile, centerWorld.x, centerWorld.y]);

  const projectToBox = (lat: number, lng: number) => {
    const w = latLngToWorld(lat, lng, zoom);
    return {
      x: boxW / 2 + (w.x - centerWorld.x),
      y: boxH / 2 + (w.y - centerWorld.y),
    };
  };

  const chalisgaonScreen = projectToBox(CHALISGAON[0], CHALISGAON[1]);

  return (
    <div className="relative w-full rounded-[24px] border border-[#E6E8E7] bg-[#F4F5F4] overflow-hidden shadow-xs min-h-[580px] flex flex-col lg:block">
      {/* Real Interactive Esri Light Gray Slippy-Tile Map Layer */}
      <div
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        className={`relative lg:absolute inset-0 w-full h-[400px] lg:h-full overflow-hidden flex items-center justify-center ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <div
          className="relative shrink-0 select-none"
          style={{ width: `${boxW}px`, height: `${boxH}px` }}
        >
          {tiles.map((t) => (
            <img
              key={t.key}
              src={t.url}
              alt=""
              draggable={false}
              style={{
                position: "absolute",
                left: `${t.left}px`,
                top: `${t.top}px`,
                width: "256px",
                height: "256px",
              }}
              className="pointer-events-none"
            />
          ))}

          {/* Live Road Polylines (OSRM Driving Geometry) + Top-Down Coaches */}
          <svg
            width={boxW}
            height={boxH}
            viewBox={`0 0 ${boxW} ${boxH}`}
            className="absolute inset-0 pointer-events-none"
          >
            {liveTracking.map((bus) => {
              const cfg = ROUTE_CONFIG[bus.busNumber];
              const path = roadPaths[bus.busNumber] || cfg?.fallbackPath;
              if (!cfg || !path) return null;

              const pointsStr = path
                .map(([lat, lng]) => {
                  const pt = projectToBox(lat, lng);
                  return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                })
                .join(" ");

              const roadPos = getBusRoadPos(bus.busNumber, bus.progressPercent);
              const pBus = projectToBox(roadPos.lat, roadPos.lng);
              const pNext = projectToBox(roadPos.nextLat, roadPos.nextLng);
              const pDest = projectToBox(cfg.dest[0], cfg.dest[1]);
              const isSelected = activeBus?.busNumber === bus.busNumber;

              const angleDeg =
                pNext.x === pBus.x && pNext.y === pBus.y
                  ? 0
                  : (Math.atan2(pNext.y - pBus.y, pNext.x - pBus.x) * 180) / Math.PI;

              return (
                <g key={bus.busNumber}>
                  {/* Crisp, Thin, Smooth Highway Road Line (No Blurred Halo) */}
                  <polyline
                    points={pointsStr}
                    fill="none"
                    stroke={cfg.color}
                    strokeWidth={isSelected ? 2 : 1.35}
                    strokeOpacity={isSelected ? 1 : 0.78}
                    strokeDasharray={bus.status === "Halted" ? "5 4" : undefined}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    shapeRendering="geometricPrecision"
                  />

                  {/* Destination City Node */}
                  <circle
                    cx={pDest.x}
                    cy={pDest.y}
                    r="3.5"
                    fill="#FFFFFF"
                    stroke={cfg.color}
                    strokeWidth="2"
                  />

                  {/* Top-Down Aerial Luxury Coach Icon Sticked to Road (No Wheels) */}
                  <g
                    transform={`translate(${pBus.x}, ${pBus.y}) rotate(${angleDeg})`}
                  >
                    <rect
                      x="-18"
                      y="-7"
                      width="38"
                      height="16"
                      rx="5"
                      fill="#141514"
                      fillOpacity="0.18"
                    />
                    <rect
                      x="-19"
                      y="-9"
                      width="38"
                      height="16"
                      rx="4.5"
                      fill={cfg.color}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M 11 -7.5 L 16 -6 C 17.5 -4 17.5 2 16 4 L 11 5.5 Z"
                      fill="#141514"
                    />
                    <rect
                      x="-9"
                      y="-6"
                      width="8"
                      height="10"
                      rx="1.5"
                      fill="#FFFFFF"
                      fillOpacity="0.88"
                    />
                    <rect
                      x="1"
                      y="-6"
                      width="7"
                      height="10"
                      rx="1.5"
                      fill="#FFFFFF"
                      fillOpacity="0.88"
                    />
                    <rect
                      x="-16.5"
                      y="-5.5"
                      width="4"
                      height="9"
                      rx="1"
                      fill="#141514"
                      fillOpacity="0.35"
                    />
                  </g>
                </g>
              );
            })}

            {/* Chalisgaon Origin Hub Marker */}
            <g transform={`translate(${chalisgaonScreen.x}, ${chalisgaonScreen.y})`}>
              <circle r="10" fill="#141514" fillOpacity="0.15" />
              <circle r="5.5" fill="#141514" stroke="#FFFFFF" strokeWidth="2" />
              <rect x="8" y="-10" width="84" height="19" rx="6" fill="#141514" />
              <text x="14" y="3" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                Chalisgaon Hub
              </text>
            </g>
          </svg>

          {/* Interactive Live Bus Pill Markers + Driver Message Popups */}
          {liveTracking.map((bus) => {
            const roadPos = getBusRoadPos(bus.busNumber, bus.progressPercent);
            const pos = projectToBox(roadPos.lat, roadPos.lng);
            const cfg = ROUTE_CONFIG[bus.busNumber];
            const pinColor = cfg?.color || "#FF5A26";
            const isSelected = activeBus?.busNumber === bus.busNumber;
            const thread = customerCareChats[bus.busNumber] || [];
            const lastDriverMsg = [...thread].reverse().find((m) => m.from === "driver");
            const latestIsDriver = thread[thread.length - 1]?.from === "driver";

            return (
              <div
                key={bus.busNumber}
                style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
                className="absolute -translate-x-1/2 -translate-y-full z-10 flex flex-col items-center"
              >
                {/* Floating Driver Message Popup Bubble above Bus */}
                {lastDriverMsg && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectBusAndFocus(bus.busNumber);
                      setChatPopupBus(bus.busNumber);
                    }}
                    className="mb-1.5 max-w-[210px] text-left px-3 py-1.5 rounded-2xl bg-[#FFFFFF] hover:bg-orange-50 border border-[#FF5A26]/50 shadow-xl transition cursor-pointer flex items-center gap-2"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#FF5A26] text-[#FFFFFF] flex items-center justify-center shrink-0 relative">
                      <MessageCircleIcon className="w-3 h-3" />
                      {latestIsDriver && (
                        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#10B981] ring-2 ring-[#FFFFFF]" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-[#FF5A26] leading-none">
                        {bus.driverName.split(" ")[0]} · Open Chat
                      </p>
                      <p className="text-[10px] font-medium text-[#141514] truncate mt-0.5">
                        {lastDriverMsg.text}
                      </p>
                    </div>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    handleSelectBusAndFocus(bus.busNumber);
                    setBusDetailsPopupBus(bus.busNumber);
                  }}
                  title={`Click to view ${bus.busNumber} history, route, seats & driver profile`}
                  className="cursor-pointer group"
                >
                  <div
                    className={`flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border-[1.5px] border-[#FFFFFF] shadow-xl transition ${
                      isSelected
                        ? "bg-[#141514] text-[#FFFFFF] scale-110 ring-4 ring-[#FF5A26]/25"
                        : "bg-[#141514]/95 text-[#FFFFFF] hover:scale-105"
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: pinColor }}
                    >
                      <BusIcon className="w-3 h-3 text-[#FFFFFF]" />
                    </span>
                    <span className="font-bold text-[11px] tracking-tight tabular-nums">
                      {bus.busNumber}
                    </span>
                    <span className="text-[11px] font-medium text-white/65 tabular-nums">
                      {Math.round(bus.progressPercent)}%
                    </span>
                  </div>
                  <div className="w-[1.5px] h-5 bg-[#141514]/40 mx-auto" />
                  <div
                    className="w-2.5 h-2.5 rounded-full mx-auto"
                    style={{
                      backgroundColor: pinColor,
                      boxShadow: `0 0 0 4px ${pinColor}33`,
                    }}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Left Floating Card: Active Fleet */}
      <div className="relative lg:absolute lg:top-5 lg:left-5 lg:bottom-5 lg:w-[300px] z-20 p-4 lg:p-0 pointer-events-auto">
        <div className="bg-[#FFFFFF]/95 backdrop-blur-md rounded-2xl border border-[#E6E8E7] shadow-lg p-4 h-full flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-[#141514]">Active fleet</h3>
              <p className="text-[10px] font-medium uppercase tracking-wider text-[#8A8E8C]">
                Origin: Chalisgaon, MH
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#F4F5F4] text-[10px] font-semibold text-[#141514]">
              {liveTracking.length} Live
            </span>
          </div>

          <div className="flex items-center gap-1.5 mb-3">
            {[
              { id: "all", label: `All ${liveTracking.length}` },
              {
                id: "moving",
                label: `On route ${liveTracking.filter((b) => b.status === "Moving").length}`,
              },
              {
                id: "halted",
                label: `Halted ${liveTracking.filter((b) => b.status !== "Moving").length}`,
              },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id as typeof filter)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                  filter === f.id
                    ? "bg-[#141514] text-[#FFFFFF]"
                    : "bg-[#F4F5F4] text-[#8A8E8C] hover:text-[#141514]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 overflow-y-auto pr-0.5 flex-1">
            {filteredBuses.map((bus) => {
              const isSelected = activeBus?.busNumber === bus.busNumber;
              return (
                <button
                  key={bus.busNumber}
                  type="button"
                  onClick={() => handleSelectBusAndFocus(bus.busNumber)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                    isSelected
                      ? "bg-[#141514] text-[#FFFFFF] border-[#141514] shadow-md"
                      : "bg-[#FFFFFF] text-[#141514] border-[#E6E8E7] hover:border-[#141514]/30"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs tabular-nums">{bus.busNumber}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        bus.status === "Moving"
                          ? isSelected
                            ? "bg-[#FF5A26] text-[#FFFFFF]"
                            : "bg-emerald-50 text-emerald-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {bus.status === "Moving" ? "On route" : bus.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 my-2.5 text-xs font-semibold">
                    <span className="truncate">{bus.origin.split(",")[0].trim()}</span>
                    <div className="flex-1 flex items-center gap-1 px-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A26]" />
                      <span className="flex-1 border-b border-dashed border-[#8A8E8C]/60" />
                      <span className="w-4 h-4 rounded-full bg-[#FF5A26] text-[#FFFFFF] flex items-center justify-center">
                        <BusIcon className="w-2.5 h-2.5" />
                      </span>
                      <span className="flex-1 border-b border-dashed border-[#8A8E8C]/60" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                    </div>
                    <span className="truncate">{bus.destination.split("(")[0].trim()}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-1 text-[10px] pt-1">
                    <div>
                      <span className="text-[#8A8E8C] block uppercase">Prog.</span>
                      <span className="font-semibold tabular-nums">
                        {Math.round(bus.progressPercent)}%
                      </span>
                    </div>
                    <div>
                      <span className="text-[#8A8E8C] block uppercase">Speed</span>
                      <span className="font-semibold tabular-nums">{bus.speedKmh} km/h</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[#8A8E8C] block uppercase">Driver</span>
                      <span className="font-semibold truncate block">
                        {bus.driverName.split(" ")[0]}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Floating Telemetry Card */}
      {activeBus && (
        <div className="relative lg:absolute lg:top-5 lg:right-16 lg:w-[320px] z-20 p-4 pt-0 lg:p-0 pointer-events-auto">
          <div className="bg-[#FFFFFF]/95 backdrop-blur-md rounded-2xl border border-[#E6E8E7] shadow-lg p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#141514] text-[#FFFFFF] flex items-center justify-center">
                  <BusIcon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#141514] tabular-nums">
                    {activeBus.busNumber}
                  </h4>
                  <p className="text-[10px] font-medium uppercase tracking-wider text-[#8A8E8C]">
                    {activeBus.route}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 text-[#FF5A26] text-[10px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A26]" />
                {activeBus.status === "Moving" ? "In transit" : activeBus.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1 border-t border-[#E6E8E7]">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                  Current City
                </p>
                <p className="text-sm font-semibold text-[#141514] mt-0.5 truncate">
                  {activeBus.currentCity}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">ETA</p>
                <p className="text-sm font-light text-[#141514] mt-0.5 tabular-nums truncate">
                  {activeBus.eta}
                </p>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wider mb-1.5">
                <span className="text-[#8A8E8C]">Journey Progress</span>
                <span className="text-[#FF5A26] tabular-nums">
                  {Math.round(activeBus.progressPercent)}% Complete
                </span>
              </div>
              <div className="relative h-5 flex items-center">
                <div className="w-full h-1 bg-[#E6E8E7] rounded-full" />
                <div
                  className="absolute left-0 h-1 bg-[#141514] rounded-full transition-all duration-500"
                  style={{ width: `${activeBus.progressPercent}%` }}
                />
                <div
                  className="absolute w-3.5 h-3.5 rounded-full bg-[#FF5A26] border-2 border-[#FFFFFF] shadow-sm transition-all duration-500"
                  style={{ left: `calc(${activeBus.progressPercent}% - 7px)` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wider mb-1.5">
                <span className="text-[#8A8E8C]">Seat Hold</span>
                <span className="text-[#141514] tabular-nums">
                  {bookingInfo.bookedSeats} / {bookingInfo.totalSeats} Seats
                </span>
              </div>
              <div className="p-2 rounded-xl bg-[#F4F5F4] border border-[#E6E8E7] grid grid-cols-14 gap-1">
                {Array.from({ length: totalSeats }).map((_, idx) => {
                  const isFilled = idx < filledSeats;
                  const isHighlight = idx === 2 || idx === 16;
                  return (
                    <div
                      key={idx}
                      className={`h-3 rounded-[3px] ${
                        !isFilled
                          ? "border border-dashed border-[#8A8E8C]/50 bg-[#FFFFFF]"
                          : isHighlight
                          ? "bg-[#FF5A26]"
                          : "bg-[#141514]"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-[#E6E8E7] flex items-center justify-between gap-1.5">
              <a
                href={`tel:${activeBus.driverPhone.replace(/\s+/g, "")}`}
                className="flex-1 text-center py-2 rounded-xl bg-[#141514] hover:bg-[#2a2c2a] text-[#FFFFFF] text-[11px] font-semibold transition"
              >
                Call {activeBus.driverName.split(" ")[0]}
              </a>
              <button
                type="button"
                onClick={() => setChatPopupBus(activeBus.busNumber)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FF5A26] hover:bg-[#e44b1b] text-[#FFFFFF] text-[11px] font-semibold cursor-pointer transition"
              >
                <MessageCircleIcon className="w-3 h-3" />
                Message
              </button>
              <button
                type="button"
                onClick={() => advanceBusTracking(activeBus.busNumber)}
                className="px-2.5 py-2 rounded-xl bg-[#F4F5F4] hover:bg-[#E6E8E7] text-[#141514] text-[11px] font-semibold cursor-pointer transition"
              >
                +12%
              </button>
              <button
                type="button"
                onClick={onOpenGoogleMaps}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#F4F5F4] hover:bg-[#E6E8E7] text-[#141514] text-[11px] font-semibold cursor-pointer transition"
              >
                <NavigationIcon className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Right Edge Map Reset + Zoom Level Indicator */}
      <div className="hidden lg:flex absolute top-5 right-4 z-20 flex-col gap-2">
        <button
          type="button"
          onClick={handleResetIndia}
          title="Center on All India (Zoom 5)"
          className="w-9 h-9 rounded-xl bg-[#141514] text-[#FFFFFF] flex items-center justify-center shadow-md cursor-pointer text-xs font-bold"
        >
          ⌖
        </button>
        <div className="px-2 py-1 rounded-xl bg-[#FFFFFF]/95 border border-[#E6E8E7] text-[10px] font-bold text-center text-[#141514] tabular-nums shadow-xs">
          Z{zoom}
        </div>
      </div>

      {/* Bottom-Right Zoom In (+) / Zoom Out (-) Pill */}
      <div className="absolute bottom-5 right-4 z-20 flex flex-col rounded-2xl bg-[#FFFFFF]/95 backdrop-blur-md border border-[#E6E8E7] shadow-md overflow-hidden">
        <button
          type="button"
          onClick={handleZoomIn}
          title="Zoom In"
          className="w-10 h-10 flex items-center justify-center text-lg font-medium text-[#141514] hover:bg-[#F4F5F4] border-b border-[#E6E8E7] cursor-pointer"
        >
          +
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          title="Zoom Out"
          className="w-10 h-10 flex items-center justify-center text-lg font-medium text-[#141514] hover:bg-[#F4F5F4] cursor-pointer"
        >
          −
        </button>
      </div>

      {/* Bottom Floating Legend + Live Motion Toggle */}
      <div className="hidden lg:flex absolute bottom-5 left-1/2 -translate-x-1/2 z-20 items-center gap-3 px-4 py-1.5 rounded-full bg-[#FFFFFF]/95 backdrop-blur-md border border-[#E6E8E7] shadow-sm text-[11px] font-medium text-[#141514]">
        <button
          type="button"
          onClick={() => setLiveMotion((m) => !m)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition ${
            liveMotion
              ? "bg-[#10B981]/15 text-emerald-700"
              : "bg-[#F4F5F4] text-[#8A8E8C]"
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              liveMotion ? "bg-[#10B981] animate-pulse" : "bg-[#8A8E8C]"
            }`}
          />
          {liveMotion ? "Live Motion: ON" : "Live Motion: PAUSED"}
        </button>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#FF5A26]" /> Chalisgaon–Delhi
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#6366F1]" /> Chalisgaon–Kolkata
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#F59E0B]" /> Chalisgaon–BLR
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#10B981]" /> Chalisgaon–Mumbai
        </span>
      </div>

      {/* In-Map Bus Details & History Timeline Popup */}
      <BusDetailsModal
        busNumber={busDetailsPopupBus}
        onClose={() => setBusDetailsPopupBus(null)}
      />

      {/* In-Map Driver Chat Popup Modal */}
      {chatPopupBus && (() => {
        const chatBus = liveTracking.find((b) => b.busNumber === chatPopupBus);
        if (!chatBus) return null;
        const thread = customerCareChats[chatBus.busNumber] || [];
        return (
          <div
            onClick={() => setChatPopupBus(null)}
            className="fixed inset-0 z-50 bg-[#141514]/40 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-[#FFFFFF] rounded-3xl border border-[#E6E8E7] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-4 sm:p-5 border-b border-[#E6E8E7] bg-[#F4F5F4] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FF5A26] text-[#FFFFFF] flex items-center justify-center">
                    <MessageCircleIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#141514]">
                      Chalisgaon Care ↔ {chatBus.driverName}
                    </h4>
                    <p className="text-[11px] text-[#8A8E8C]">
                      {chatBus.busNumber} · {chatBus.route} ({chatBus.currentCity})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setChatPopupBus(null)}
                  aria-label="Close popup"
                  className="w-8 h-8 rounded-full bg-[#FFFFFF] border border-[#E6E8E7] hover:bg-[#141514] hover:text-[#FFFFFF] text-[#6B706E] flex items-center justify-center transition cursor-pointer"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-2.5 max-h-72 overflow-y-auto bg-[#F4F5F4]/50">
                {thread.map((m) => {
                  const isCare = m.from === "care";
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isCare ? "items-end" : "items-start"}`}
                    >
                      <span className="text-[10px] font-semibold text-[#8A8E8C] mb-0.5 px-1">
                        {m.senderName} · {m.time}
                      </span>
                      <div
                        className={`max-w-[85%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed shadow-xs ${
                          isCare
                            ? "bg-[#141514] text-[#FFFFFF] rounded-br-xs"
                            : "bg-[#FFFFFF] text-[#141514] border border-[#E6E8E7] rounded-bl-xs"
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!popupReply.trim()) return;
                  sendCustomerCareMessage(
                    chatBus.busNumber,
                    chatBus.driverName,
                    popupReply,
                    "care"
                  );
                  setPopupReply("");
                }}
                className="p-4 border-t border-[#E6E8E7] bg-[#FFFFFF] flex items-end gap-2"
              >
                <MaterialTextField
                  label="Reply from Chalisgaon Customer Care"
                  type="text"
                  value={popupReply}
                  onChange={(e) => setPopupReply(e.target.value)}
                  placeholder={`Message ${chatBus.driverName}...`}
                  containerClassName="flex-1"
                />
                <MaterialButton type="submit" variant="filled">
                  Send
                </MaterialButton>
              </form>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
