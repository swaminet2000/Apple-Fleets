"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import { UserRole } from "@/lib/types";
import { BusIcon, CheckCircleIcon, LockIcon, ShieldCheckIcon } from "./Icons";
import {
  MaterialButton,
  MaterialSelect,
  MaterialTextField,
} from "./MaterialForm";

const ROLES: UserRole[] = ["Driver", "Accountant", "Cleaner", "Manager"];

export default function AuthScreen() {
  const { login, register, users } = useAppStore();
  const [mode, setMode] = useState<"login" | "register">("login");

  const [userId, setUserId] = useState("AT-MGR-01");
  const [password, setPassword] = useState("manager123");
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const [regId, setRegId] = useState("");
  const [regName, setRegName] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState<UserRole>("Driver");
  const [regPhone, setRegPhone] = useState("");
  const [regCity, setRegCity] = useState("Chalisgaon");

  const pendingCount = users.filter((u) => u.status === "pending").length;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(userId, password);
    setFeedback(res);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const res = register({
      id: regId,
      password: regPassword,
      name: regName,
      role: regRole,
      phone: regPhone,
      email: "",
      city: regCity,
    });
    setFeedback(res);
    if (res.ok) {
      setRegId("");
      setRegName("");
      setRegPassword("");
      setRegPhone("");
    }
  };

  const quickFill = (id: string, pass: string) => {
    setMode("login");
    setUserId(id);
    setPassword(pass);
    setFeedback(null);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F4F5F4] text-[#141514] flex items-center justify-center p-5 sm:p-8 lg:p-12 overflow-hidden">
      {/* Full-Screen Bright Light Background Image */}
      <img
        src="/vehicles/ac-seater.jpg"
        alt="Apple Travellers Highway Coach"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-70 pointer-events-none select-none"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#FFFFFF]/55 via-[#F4F5F4]/40 to-[#FFFFFF]/55 pointer-events-none" />

      <div className="relative z-10 w-full max-w-[1280px] grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Light Showcase Container with Contained Coach Image */}
        <div className="lg:col-span-7 bg-[#FFFFFF]/92 backdrop-blur-md rounded-[28px] border border-[#E6E8E7] p-6 sm:p-8 shadow-lg flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#FF5A26] flex items-center justify-center shadow-sm">
                  <BusIcon className="w-5 h-5 text-[#FFFFFF]" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#141514] leading-none">
                    Apple Travellers
                  </h1>
                  <p className="text-[11px] font-medium uppercase tracking-widest text-[#8A8E8C] mt-1">
                    Chalisgaon Hub · Pan-India Command Center
                  </p>
                </div>
              </div>

              <Link
                href="/homepage"
                className="px-3.5 py-1.5 rounded-full bg-[#F4F5F4] hover:bg-[#E6E8E7] border border-[#E6E8E7] text-xs font-semibold text-[#141514] transition"
              >
                Enterprise Home →
              </Link>
            </div>

            {/* Contained Catchy Coach Image */}
            <div className="relative rounded-2xl overflow-hidden border border-[#E6E8E7] bg-[#F4F5F4]">
              <img
                src="/vehicles/volvo-multi-axle.jpg"
                alt="Apple Travellers Luxury Express Coach"
                className="w-full h-56 sm:h-64 object-cover object-center"
              />
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#FFFFFF]/95 backdrop-blur-xs border border-[#E6E8E7] text-[11px] font-semibold text-[#141514] flex items-center gap-1.5 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                Live Trunk Corridors · Chalisgaon → Delhi / Kolkata / BLR / Mumbai
              </div>
              <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-[#141514] text-[#FFFFFF] text-[11px] font-semibold shadow-sm tabular-nums">
                {pendingCount} Pending ID Approval
              </div>
            </div>

            <p className="text-sm text-[#8A8E8C] leading-relaxed">
              Unified Pan-India coach fleet, live road-locked GPS tracking, ticket
              bookings &amp; refunds, and Manager-approved staff compliance.
            </p>
          </div>

          {/* Light Quick-Fill Demo Credentials */}
          <div className="rounded-2xl bg-[#F4F5F4] border border-[#E6E8E7] p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#8A8E8C] mb-2.5">
              Quick-Fill Demo Credentials (Click any role to sign in)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => quickFill("AT-MGR-01", "manager123")}
                className="text-left px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] hover:border-[#FF5A26] border border-[#E6E8E7] transition flex items-center justify-between cursor-pointer"
              >
                <span>
                  <strong className="text-[#141514]">Manager</strong> · AT-MGR-01
                </span>
                <span className="text-[#FF5A26] font-semibold text-[11px]">Full Access</span>
              </button>
              <button
                type="button"
                onClick={() => quickFill("AT-DRV-01", "driver123")}
                className="text-left px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] hover:border-[#FF5A26] border border-[#E6E8E7] transition flex items-center justify-between cursor-pointer"
              >
                <span>
                  <strong className="text-[#141514]">Driver</strong> · AT-DRV-01
                </span>
                <span className="text-[#8A8E8C] text-[11px]">Routes &amp; Logs</span>
              </button>
              <button
                type="button"
                onClick={() => quickFill("AT-ACC-01", "account123")}
                className="text-left px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] hover:border-[#FF5A26] border border-[#E6E8E7] transition flex items-center justify-between cursor-pointer"
              >
                <span>
                  <strong className="text-[#141514]">Accountant</strong> · AT-ACC-01
                </span>
                <span className="text-[#8A8E8C] text-[11px]">Finance</span>
              </button>
              <button
                type="button"
                onClick={() => quickFill("AT-CLN-01", "cleaner123")}
                className="text-left px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] hover:border-[#FF5A26] border border-[#E6E8E7] transition flex items-center justify-between cursor-pointer"
              >
                <span>
                  <strong className="text-[#141514]">Cleaner</strong> · AT-CLN-01
                </span>
                <span className="text-[#8A8E8C] text-[11px]">Maintenance</span>
              </button>
              <button
                type="button"
                onClick={() => quickFill("AT-DRV-02", "pending123")}
                className="sm:col-span-2 text-left px-3.5 py-2.5 rounded-xl bg-orange-50 hover:bg-orange-100/70 border border-[#FF5A26]/30 transition flex items-center justify-between cursor-pointer"
              >
                <span>
                  <strong className="text-[#141514]">Pending User</strong> · AT-DRV-02 (Arjun Verma)
                </span>
                <span className="text-[#FF5A26] font-bold text-[11px]">
                  Test Manager Approval Gate
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Light Auth Card */}
        <div className="lg:col-span-5 bg-[#FFFFFF]/92 backdrop-blur-md rounded-[28px] border border-[#E6E8E7] p-7 sm:p-8 shadow-lg flex flex-col justify-center">
          {/* Segmented Pill Switcher */}
          <div className="flex rounded-2xl border border-[#E6E8E7] bg-[#F4F5F4] p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setFeedback(null);
              }}
              className={`flex-1 py-2.5 text-xs font-semibold rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                mode === "login"
                  ? "bg-[#141514] text-[#FFFFFF] shadow-sm"
                  : "text-[#8A8E8C] hover:text-[#141514]"
              }`}
            >
              {mode === "login" && <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A26]" />}
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setFeedback(null);
              }}
              className={`flex-1 py-2.5 text-xs font-semibold rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                mode === "register"
                  ? "bg-[#141514] text-[#FFFFFF] shadow-sm"
                  : "text-[#8A8E8C] hover:text-[#141514]"
              }`}
            >
              {mode === "register" && <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A26]" />}
              New Staff Register
            </button>
          </div>

          {feedback && (
            <div
              className={`mb-5 p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
                feedback.ok
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-orange-50 border-[#FF5A26]/30 text-[#141514]"
              }`}
            >
              {feedback.ok ? (
                <CheckCircleIcon className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              ) : (
                <LockIcon className="w-4 h-4 shrink-0 mt-0.5 text-[#FF5A26]" />
              )}
              <p className="leading-snug">{feedback.message}</p>
            </div>
          )}

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-[#141514]">Staff Portal Login</h2>
                <p className="text-xs text-[#8A8E8C] mt-1">
                  Enter your approved Apple Travellers User ID and password.
                </p>
              </div>

              <MaterialTextField
                label="User ID"
                type="text"
                required
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="e.g. AT-MGR-01"
              />

              <MaterialTextField
                label="Password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
              />

              <MaterialButton type="submit" variant="filled" fullWidth>
                Sign In to Command Center
              </MaterialButton>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <h2 className="text-2xl font-bold text-[#141514]">
                  Register New Staff ID
                </h2>
                <p className="text-xs text-[#8A8E8C] mt-1 flex items-center gap-1.5">
                  <ShieldCheckIcon className="w-4 h-4 text-[#FF5A26] shrink-0" />
                  Only a Manager can approve your ID before you can log in.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <MaterialTextField
                  label="Desired User ID"
                  type="text"
                  required
                  value={regId}
                  onChange={(e) => setRegId(e.target.value)}
                  placeholder="e.g. AT-DRV-05"
                />
                <MaterialSelect
                  label="Role"
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value as UserRole)}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </MaterialSelect>
              </div>

              <MaterialTextField
                label="Full Name"
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="e.g. Rohan Deshpande"
              />

              <div className="grid grid-cols-2 gap-3">
                <MaterialTextField
                  label="Phone Number"
                  type="text"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="+91 98..."
                />
                <MaterialTextField
                  label="Base City"
                  type="text"
                  value={regCity}
                  onChange={(e) => setRegCity(e.target.value)}
                  placeholder="Chalisgaon"
                />
              </div>

              <MaterialTextField
                label="Password"
                type="password"
                required
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Create password"
              />

              <MaterialButton type="submit" variant="filled" fullWidth>
                Submit for Manager Approval
              </MaterialButton>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
