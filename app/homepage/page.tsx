"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BusIcon,
  CheckCircleIcon,
  FileTextIcon,
  FuelIcon,
  MapPinIcon,
  MegaphoneIcon,
  NavigationIcon,
  ShieldCheckIcon,
  TicketIcon,
  UsersIcon,
  WalletIcon,
  WrenchIcon,
} from "@/components/Icons";

const ROUTES = [
  {
    code: "AT-CHA-DEL",
    route: "Chalisgaon → Delhi",
    highway: "NH-52 Agra–Bombay Hwy",
    bus: "MH-01-AT-1024",
    occupancy: 93,
    speed: 82,
    eta: "12:30 PM (+1)",
    checkpoints: ["Chalisgaon", "Dhule", "Indore", "Guna", "Agra", "Delhi"],
  },
  {
    code: "AT-CHA-KOL",
    route: "Chalisgaon → Kolkata",
    highway: "NH-53 East–West Corridor",
    bus: "DL-01-AT-2045",
    occupancy: 89,
    speed: 76,
    eta: "05:15 PM (+1)",
    checkpoints: ["Chalisgaon", "Jalgaon", "Nagpur", "Raipur", "Sambalpur", "Kolkata"],
  },
  {
    code: "AT-CHA-BLR",
    route: "Chalisgaon → Bengaluru",
    highway: "NH-52 Southbound",
    bus: "TS-09-AT-6033",
    occupancy: 93,
    speed: 78,
    eta: "08:30 AM (+1)",
    checkpoints: ["Chalisgaon", "Sambhajinagar", "Solapur", "Vijayapura", "Chitradurga", "Bengaluru"],
  },
];

const ROLES_DATA = {
  Manager: {
    access: "100% Command Access",
    permissions: [
      "Approve or reject newly registered Staff User IDs",
      "Create, edit, and delete Pan-India daily routes",
      "Purchase new coaches & record old bus sales",
      "Publish & manage Travel Announcement Portal",
    ],
    compliance: 100,
  },
  Driver: {
    access: "Route & Telemetry Access",
    permissions: [
      "View assigned daily Pan-India routes & schedules",
      "Update live GPS location & connect with control room",
      "Log petrolings (fuel), odometer & highway incidents",
      "View personal profile, Driving License & salary slips",
    ],
    compliance: 96,
  },
  Accountant: {
    access: "Financial & Audit Access",
    permissions: [
      "Manage monthly staff salaries & bank/UPI accounts",
      "Process pending passenger ticket refunds",
      "Audit per-bus booking revenue & cancellations",
      "Track bus purchase/sale, repair & fuel expenses",
    ],
    compliance: 94,
  },
  Cleaner: {
    access: "Maintenance & Hygiene Access",
    permissions: [
      "Log deep cleaning & interior sanitization schedules",
      "Report coach repair issues to depot workshops",
      "View daily route assignments & announcements",
      "Access personal KYC profile & salary status",
    ],
    compliance: 88,
  },
};

export default function EnterpriseHomepage() {
  const [pulseTick, setPulseTick] = useState(0);
  const [activeRouteIdx, setActiveRouteIdx] = useState(0);
  const [activeRole, setActiveRole] = useState<keyof typeof ROLES_DATA>("Manager");
  const [busProgress, setBusProgress] = useState(64);
  const [activeVehicleNode, setActiveVehicleNode] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPulseTick((t) => (t + 1) % 100);
      setBusProgress((p) => (p >= 96 ? 18 : p + 1.5));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const currentRoute = ROUTES[activeRouteIdx];
  const roleInfo = ROLES_DATA[activeRole];

  const vehicleNodes = [
    {
      label: "No. of Buses",
      value: "7 Coaches",
      detail: "Volvo Multi-Axle, AC Sleeper & Seater operating from Chalisgaon across India.",
      icon: <BusIcon className="w-5 h-5" />,
    },
    {
      label: "Bus Maintenance",
      value: "98.2% Ready",
      detail: "Scheduled 40,000 km servicing, AC gas checks, and deep sleeper sanitization.",
      icon: <CheckCircleIcon className="w-5 h-5" />,
    },
    {
      label: "Bus Repair & Accidents",
      value: "Live Tickets",
      detail: "Instant workshop dispatch, severity tracking, and insurance claim monitoring.",
      icon: <WrenchIcon className="w-5 h-5" />,
    },
    {
      label: "Purchase, Sell & Petrolings",
      value: "₹58,849 Fuel",
      detail: "Fleet expansion, old coach decommissioning, and per-bus diesel/odometer logs.",
      icon: <FuelIcon className="w-5 h-5" />,
    },
  ];

  const fleetReadyPct = 86;

  return (
    <div className="min-h-screen bg-[#F4F5F4] text-[#141514] overflow-x-hidden">
      {/* Top Command Center Navbar */}
      <nav className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E6E8E7]">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#FF5A26] flex items-center justify-center shadow-sm">
              <BusIcon className="w-5 h-5 text-[#FFFFFF]" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-[#141514] block leading-none">
                Apple Travellers
              </span>
              <span className="text-[10px] font-medium uppercase tracking-widest text-[#8A8E8C]">
                Chalisgaon Hub · Pan-India Live
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-7 text-xs font-semibold text-[#8A8E8C]">
            <a href="#vehicles" className="hover:text-[#141514] transition">
              About Vehicles
            </a>
            <a href="#travels" className="hover:text-[#141514] transition">
              About Travels
            </a>
            <a href="#staff" className="hover:text-[#141514] transition">
              Staff Management
            </a>
          </div>

          <Link
            href="/"
            className="px-5 py-2 rounded-full bg-[#141514] hover:bg-[#2a2c2a] text-[#FFFFFF] text-xs font-semibold shadow-xs transition"
          >
            Open Command Center →
          </Link>
        </div>
      </nav>

      {/* HERO SECTION: Full-Width Command Center Banner with Light BG Image */}
      <section className="relative w-full border-b border-[#E6E8E7] bg-[#FFFFFF] overflow-hidden">
        <img
          src="/vehicles/ac-seater.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center opacity-18 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFFFFF]/90 via-[#FFFFFF]/80 to-[#F4F5F4]/85 pointer-events-none" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-12 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-xs font-semibold text-[#141514]">
              <span className="w-2 h-2 rounded-full bg-[#FF5A26] animate-pulse" />
              PAN-INDIA FLEET COMMAND CENTER
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#141514] leading-[1.06]">
              Command Every{" "}
              <span className="text-[#FF5A26]">Coach, Route</span> &amp; Crew Across India
            </h1>

            <p className="text-base text-[#8A8E8C] leading-relaxed max-w-xl">
              An enterprise operations platform uniting Chalisgaon-origin Pan-India bus
              corridors, live road-locked GPS tracking, passenger bookings &amp; refunds,
              and Manager-approved staff compliance in one real-time workspace.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/"
                className="px-6 py-3 rounded-full bg-[#FF5A26] hover:bg-[#e44b1b] text-[#FFFFFF] text-sm font-semibold shadow-sm transition"
              >
                Sign In / Register Staff ID
              </Link>
              <a
                href="#travels"
                className="px-6 py-3 rounded-full bg-[#F4F5F4] hover:bg-[#E6E8E7] border border-[#E6E8E7] text-[#141514] text-sm font-semibold transition"
              >
                View Live Route Telemetry
              </a>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#E6E8E7] max-w-md">
              <div>
                <p className="text-2xl font-light text-[#141514] tabular-nums">28+ Cities</p>
                <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C] mt-0.5">
                  Pan-India Corridors
                </p>
              </div>
              <div>
                <p className="text-2xl font-light text-[#FF5A26] tabular-nums">4 Roles</p>
                <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C] mt-0.5">
                  Manager-Gated
                </p>
              </div>
              <div>
                <p className="text-2xl font-light text-[#141514] tabular-nums">Live GPS</p>
                <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C] mt-0.5">
                  Road-Locked
                </p>
              </div>
            </div>
          </div>

          {/* Right Hero: Coach Photo + Floating Command Center Card */}
          <div className="lg:col-span-6 relative">
            <div className="rounded-3xl bg-[#F4F5F4] border border-[#E6E8E7] p-5 shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A8E8C]">
                  Live Corridor Telemetry
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-[#141514] text-[#FFFFFF]">
                  <span className="w-2 h-2 rounded-full bg-[#FF5A26] animate-pulse" />
                  {currentRoute.bus} · {currentRoute.route}
                </span>
              </div>

              <div className="rounded-2xl overflow-hidden border border-[#E6E8E7] bg-[#FFFFFF]">
                <img
                  src="/vehicles/volvo-multi-axle.jpg"
                  alt="Apple Travellers Volvo Multi-Axle Coach"
                  className="w-full h-56 object-cover"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#FFFFFF] border border-[#E6E8E7]">
                  <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                    Progress
                  </p>
                  <p className="text-xl font-light text-[#FF5A26] mt-0.5 tabular-nums">
                    {Math.round(busProgress)}%
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#FFFFFF] border border-[#E6E8E7]">
                  <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                    Highway Speed
                  </p>
                  <p className="text-xl font-light text-[#141514] mt-0.5 tabular-nums">
                    {76 + (pulseTick % 9)} km/h
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#141514] text-[#FFFFFF]">
                  <p className="text-[10px] uppercase tracking-wider text-white/50">
                    Occupancy
                  </p>
                  <p className="text-xl font-light text-[#FFFFFF] mt-0.5 tabular-nums">
                    93%
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: ABOUT VEHICLES (Gauge + Connected Lifecycle Nodes) */}
      <section id="vehicles" className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16 lg:py-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#FF5A26]">
              01 · About Vehicles
            </span>
            <h2 className="text-3xl font-bold text-[#141514] mt-1.5">
              Complete Coach Lifecycle &amp; Fleet Intelligence
            </h2>
          </div>
          <p className="text-sm text-[#8A8E8C] max-w-md">
            Track total buses, maintenance schedules, workshop repairs, accident logs,
            new coach purchases, old bus sales, and daily petrolings.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Semi-Circle Fleet Readiness Gauge + Coach Visual */}
          <div className="lg:col-span-5 bg-[#FFFFFF] rounded-3xl border border-[#E6E8E7] p-7 space-y-6 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#141514]">Fleet readiness</h3>
                <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                  Pan-India operational status
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                {fleetReadyPct}% Ready
              </span>
            </div>

            <div className="flex justify-center">
              <div className="relative w-52 h-28">
                <svg viewBox="0 0 180 95" className="w-full h-full">
                  <path
                    d="M 18 85 A 72 72 0 0 1 162 85"
                    fill="none"
                    stroke="#E6E8E7"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 18 85 A 72 72 0 0 1 162 85"
                    fill="none"
                    stroke="#FF5A26"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray="226"
                    strokeDashoffset={226 - (226 * fleetReadyPct) / 100}
                  />
                </svg>
                <div className="absolute inset-x-0 bottom-0 text-center">
                  <p className="text-3xl font-light text-[#141514] tabular-nums">
                    {fleetReadyPct}%
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-[#8A8E8C]">
                    Active Coaches
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#E6E8E7]">
              <img
                src="/vehicles/ac-sleeper.jpg"
                alt="AC Sleeper Fleet Coach"
                className="w-full h-40 object-cover"
              />
            </div>
          </div>

          {/* Right: Interactive Connected Process Flow */}
          <div className="lg:col-span-7 space-y-3.5">
            {vehicleNodes.map((node, idx) => {
              const isActive = activeVehicleNode === idx;
              return (
                <div key={node.label} className="relative flex items-start gap-4">
                  {idx < vehicleNodes.length - 1 && (
                    <div className="absolute left-5 top-11 bottom-0 w-[1.5px] bg-[#E6E8E7]" />
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveVehicleNode(idx)}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition z-10 cursor-pointer ${
                      isActive
                        ? "bg-[#141514] text-[#FFFFFF] shadow-sm"
                        : "bg-[#FFFFFF] border border-[#E6E8E7] text-[#FF5A26]"
                    }`}
                  >
                    {node.icon}
                  </button>
                  <div
                    onClick={() => setActiveVehicleNode(idx)}
                    className={`flex-1 p-4 rounded-2xl border transition cursor-pointer ${
                      isActive
                        ? "bg-[#FFFFFF] border-[#141514] shadow-sm"
                        : "bg-[#FFFFFF] border-[#E6E8E7] hover:border-[#141514]/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-sm text-[#141514]">{node.label}</h4>
                      <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-[#FF5A26] text-xs font-bold tabular-nums">
                        {node.value}
                      </span>
                    </div>
                    <p className="text-xs text-[#8A8E8C] mt-1">{node.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 2: ABOUT TRAVELS (Command Center Route Ruler + Bento Flow) */}
      <section id="travels" className="max-w-[1440px] mx-auto px-6 lg:px-12 pb-16 lg:pb-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#FF5A26]">
              02 · About Travels
            </span>
            <h2 className="text-3xl font-bold text-[#141514] mt-1.5">
              Live Route Telemetry, Bookings &amp; Refund Flow
            </h2>
          </div>

          <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[#FFFFFF] border border-[#E6E8E7]">
            {ROUTES.map((rt, idx) => (
              <button
                key={rt.code}
                type="button"
                onClick={() => setActiveRouteIdx(idx)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  activeRouteIdx === idx
                    ? "bg-[#141514] text-[#FFFFFF]"
                    : "text-[#8A8E8C] hover:text-[#141514]"
                }`}
              >
                {rt.route}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#FFFFFF] rounded-3xl border border-[#E6E8E7] p-7 shadow-xs space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold text-[#FF5A26] uppercase tracking-wider">
                {currentRoute.code} · {currentRoute.highway}
              </p>
              <h3 className="text-2xl font-bold text-[#141514] mt-1 tabular-nums">
                {currentRoute.bus} — {currentRoute.route}
              </h3>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="px-3 py-1.5 rounded-full bg-[#F4F5F4] font-semibold text-[#141514] tabular-nums">
                Speed: {currentRoute.speed} km/h
              </span>
              <span className="px-3 py-1.5 rounded-full bg-orange-50 font-semibold text-[#FF5A26] tabular-nums">
                ETA: {currentRoute.eta}
              </span>
            </div>
          </div>

          {/* Journey Ruler */}
          <div>
            <div className="relative h-5 flex items-center">
              <div className="w-full h-1 bg-[#E6E8E7] rounded-full" />
              <div
                className="absolute left-0 h-1 bg-[#141514] rounded-full transition-all duration-700"
                style={{ width: `${busProgress}%` }}
              />
              <div
                className="absolute w-3.5 h-3.5 rounded-full bg-[#FF5A26] border-2 border-[#FFFFFF] shadow-sm transition-all duration-700"
                style={{ left: `calc(${busProgress}% - 7px)` }}
              />
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-3">
              {currentRoute.checkpoints.map((cp, idx) => {
                const pct = (idx / (currentRoute.checkpoints.length - 1)) * 100;
                const reached = busProgress >= pct;
                return (
                  <div key={cp} className="text-center">
                    <p
                      className={`text-xs ${
                        reached ? "font-bold text-[#141514]" : "text-[#8A8E8C]"
                      }`}
                    >
                      {cp}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-6 border-t border-[#E6E8E7]">
            <div className="p-4 rounded-2xl bg-[#F4F5F4] border border-[#E6E8E7]">
              <div className="flex items-center gap-2 text-[#141514] font-bold text-xs uppercase">
                <TicketIcon className="w-4 h-4 text-[#FF5A26]" />
                Total Bookings
              </div>
              <p className="text-2xl font-light text-[#141514] mt-2 tabular-nums">146 Seats</p>
              <p className="text-xs text-[#8A8E8C] mt-1">
                Per-bus seat occupancy &amp; daily route revenue.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F4F5F4] border border-[#E6E8E7]">
              <div className="flex items-center gap-2 text-[#141514] font-bold text-xs uppercase">
                <MapPinIcon className="w-4 h-4 text-[#FF5A26]" />
                Cancelled Tickets
              </div>
              <p className="text-2xl font-light text-[#141514] mt-2 tabular-nums">3 Logged</p>
              <p className="text-xs text-[#8A8E8C] mt-1">
                Instant PNR tracking &amp; cancellation reason audit.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#141514] text-[#FFFFFF]">
              <div className="flex items-center gap-2 text-[#FF5A26] font-bold text-xs uppercase">
                <WalletIcon className="w-4 h-4" />
                Refund Tickets
              </div>
              <p className="text-2xl font-light text-[#FFFFFF] mt-2 tabular-nums">2 Pending</p>
              <p className="text-xs text-white/60 mt-1">
                One-click UPI, Bank &amp; Card reversal by Accountant.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F4F5F4] border border-[#E6E8E7]">
              <div className="flex items-center gap-2 text-[#141514] font-bold text-xs uppercase">
                <MegaphoneIcon className="w-4 h-4 text-[#FF5A26]" />
                Announcement Portal
              </div>
              <p className="text-2xl font-light text-[#141514] mt-2 tabular-nums">3 Active</p>
              <p className="text-xs text-[#8A8E8C] mt-1">
                Live festive specials, fog alerts &amp; route diversions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: ABOUT STAFF MANAGEMENT */}
      <section id="staff" className="max-w-[1440px] mx-auto px-6 lg:px-12 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#FF5A26]">
              03 · About Staff Management
            </span>
            <h2 className="text-3xl font-bold text-[#141514]">
              Role-Secured Access, Salaries &amp; KYC Compliance
            </h2>
            <p className="text-sm text-[#8A8E8C] leading-relaxed">
              Every team member registers with their User ID and role, remaining locked
              until approved by a Manager. Full personal profiles store Aadhaar, PAN,
              Heavy Vehicle License, Police Verification, and Bank/UPI payroll accounts.
            </p>

            <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[#FFFFFF] border border-[#E6E8E7]">
              {(Object.keys(ROLES_DATA) as (keyof typeof ROLES_DATA)[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setActiveRole(role)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    activeRole === role
                      ? "bg-[#141514] text-[#FFFFFF]"
                      : "text-[#8A8E8C] hover:text-[#141514]"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>

            <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#E6E8E7] space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#FF5A26] flex items-center gap-2">
                <ShieldCheckIcon className="w-4 h-4" />
                Manager-Only ID Approval Workflow
              </p>
              <div className="flex items-center justify-between text-xs font-semibold text-[#141514]">
                <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7]">
                  1. Register ID
                </span>
                <span className="text-[#8A8E8C]">→</span>
                <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-[#FF5A26]">
                  2. Pending Gate
                </span>
                <span className="text-[#8A8E8C]">→</span>
                <span className="px-2.5 py-1 rounded-lg bg-[#141514] text-[#FFFFFF]">
                  3. Manager Approves
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#FFFFFF] rounded-3xl border border-[#E6E8E7] p-7 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E6E8E7]">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#141514] text-[#FFFFFF] flex items-center justify-center">
                  <UsersIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#141514]">
                    {activeRole} Permissions
                  </h3>
                  <p className="text-xs text-[#FF5A26] font-semibold">{roleInfo.access}</p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] uppercase tracking-wider text-[#8A8E8C] block">
                  KYC Compliance
                </span>
                <span className="text-2xl font-light text-[#141514] tabular-nums">
                  {roleInfo.compliance}%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {roleInfo.permissions.map((perm) => (
                <div
                  key={perm}
                  className="p-4 rounded-2xl bg-[#F4F5F4] border border-[#E6E8E7] flex items-start gap-2.5"
                >
                  <CheckCircleIcon className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#141514]/85 leading-relaxed">{perm}</p>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-[#141514] text-[#FFFFFF] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs font-medium text-white/85">
                <FileTextIcon className="w-4 h-4 text-[#FF5A26]" />
                Required Docs: Aadhaar • PAN • Driving License • Police Verification • Medical
              </div>
              <Link
                href="/"
                className="px-4 py-2 rounded-full bg-[#FF5A26] hover:bg-[#e44b1b] text-[#FFFFFF] text-xs font-semibold transition"
              >
                Launch Full Portal →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
