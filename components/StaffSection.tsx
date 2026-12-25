"use client";

import React, { useState } from "react";
import { formatINR, useAppStore } from "@/lib/store";
import { StaffProfile } from "@/lib/types";
import {
  CheckCircleIcon,
  FileTextIcon,
  ShieldCheckIcon,
  UsersIcon,
  WalletIcon,
  XCircleIcon,
} from "./Icons";
import { MaterialButton, MaterialTextField } from "./MaterialForm";
import { CommandSummaryStrip } from "./CommandSummaryStrip";
import { SectionTopBar } from "./SectionTopBar";

type StaffTab = "profiles" | "salaries" | "accounts" | "approvals";

export default function StaffSection({ onBack }: { onBack?: () => void }) {
  const {
    currentUser,
    users,
    staff,
    approveUser,
    rejectUser,
    markSalaryPaid,
    updateStaffAccount,
    updateStaffProfile,
    verifyStaffDocument,
  } = useAppStore();

  const role = currentUser?.role || "Driver";
  const isManager = role === "Manager";
  const isAccountant = role === "Accountant";
  const canViewAllStaff = isManager || isAccountant;

  const [tab, setTab] = useState<StaffTab>("profiles");
  const [selectedStaff, setSelectedStaff] = useState<StaffProfile | null>(null);
  const [editingAccount, setEditingAccount] = useState<StaffProfile | null>(null);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [profPhone, setProfPhone] = useState("");
  const [profEmail, setProfEmail] = useState("");
  const [profCity, setProfCity] = useState("");
  const [profAddress, setProfAddress] = useState("");
  const [profBlood, setProfBlood] = useState("");
  const [profEmergency, setProfEmergency] = useState("");

  const startProfileEdit = (p: StaffProfile) => {
    setEditingProfileId(p.staffId);
    setProfPhone(p.phone);
    setProfEmail(p.email);
    setProfCity(p.city);
    setProfAddress(p.address);
    setProfBlood(p.bloodGroup);
    setProfEmergency(p.emergencyContact);
  };

  const [bankName, setBankName] = useState("");
  const [accNumber, setAccNumber] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [upiId, setUpiId] = useState("");

  const visibleStaff = canViewAllStaff
    ? staff
    : staff.filter((s) => s.userId === currentUser?.id);

  const pendingUsers = users.filter((u) => u.status === "pending");

  const openAccountEdit = (s: StaffProfile) => {
    setEditingAccount(s);
    setBankName(s.bankName);
    setAccNumber(s.accountNumber);
    setIfsc(s.ifscCode);
    setUpiId(s.upiId);
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAccount) return;
    updateStaffAccount(editingAccount.staffId, {
      bankName,
      accountNumber: accNumber,
      ifscCode: ifsc,
      upiId,
      accountStatus: "Verified",
    });
    setEditingAccount(null);
  };

  const totalPayroll = staff.reduce(
    (sum, s) => sum + (s.baseSalary + s.allowances - s.deductions),
    0
  );

  const tabs: { id: StaffTab; label: string; show: boolean }[] = [
    { id: "profiles", label: "Staff Profiles & Documents", show: true },
    { id: "salaries", label: "Staff Salaries", show: true },
    { id: "accounts", label: "Staff Accounts", show: canViewAllStaff },
    {
      id: "approvals",
      label: `Manager ID Approvals (${pendingUsers.length})`,
      show: isManager,
    },
  ];

  const activeProfile = selectedStaff
    ? staff.find((s) => s.staffId === selectedStaff.staffId) || null
    : null;

  const staffTabsBar = (
    <div className="inline-flex flex-wrap items-center gap-1 bg-[#FFFFFF] p-1 rounded-full border border-[#E6E8E7] shadow-xs">
      {tabs
        .filter((t) => t.show)
        .map((t) => (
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
        sectionName="Staff Management"
        onBack={onBack}
        rightSlot={
          canViewAllStaff ? (
            <div className="flex items-center gap-2 text-[11px] font-semibold">
              <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-[#141514] tabular-nums">
                {staff.length} Staff
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-[#FF5A26] tabular-nums">
                Payroll: {formatINR(totalPayroll)}
              </span>
            </div>
          ) : undefined
        }
      />

      {/* TAB 1: STAFF PROFILES & REQUIRED DOCUMENTS */}
      {tab === "profiles" && (
        <div className="space-y-5">
          <CommandSummaryStrip
            leftSlot={staffTabsBar}
            cards={[
              {
                title: "Staff directory",
                subtitle: "Active personnel",
                value: visibleStaff.length,
                badge: "Verified Team",
                accent: "emerald",
                showTicks: true,
                tickRatio: 0.85,
              },
              {
                title: "KYC documents",
                subtitle: "Aadhaar, PAN, DL, Police",
                value: `${visibleStaff.reduce(
                  (s, st) => s + st.documents.filter((d) => d.status === "Verified").length,
                  0
                )} Verified`,
                badge: "Compliance",
                accent: "orange",
                showTicks: true,
                tickRatio: 0.82,
              },
              {
                title: "Pending verifications",
                subtitle: "Requires Manager review",
                value: visibleStaff.reduce(
                  (s, st) => s + st.documents.filter((d) => d.status !== "Verified").length,
                  0
                ),
                badge: "KYC Gate",
                accent: "dark",
                showTicks: true,
                tickRatio: 0.3,
              },
            ]}
          />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
          <div className="lg:col-span-1 space-y-2 max-h-[420px] overflow-y-auto pr-1.5">
            {visibleStaff.map((s) => {
              const verifiedDocs = s.documents.filter((d) => d.status === "Verified").length;
              const isSelected = (activeProfile || visibleStaff[0])?.staffId === s.staffId;
              return (
                <button
                  key={s.staffId}
                  type="button"
                  onClick={() => setSelectedStaff(s)}
                  className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                    isSelected
                      ? "bg-[#F4F5F4] text-[#141514] border-[#FF5A26] shadow-sm"
                      : "bg-[#FFFFFF] hover:bg-[#F4F5F4] border-[#E6E8E7] text-[#141514]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                          isSelected
                            ? "bg-[#FF5A26] text-[#FFFFFF]"
                            : "bg-orange-50 text-[#FF5A26]"
                        }`}
                      >
                        {s.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm">{s.name}</h3>
                        <p className="text-xs text-[#8A8E8C]">
                          {s.role} · {s.userId}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        verifiedDocs === s.documents.length
                          ? "bg-[#FFFFFF] text-[#FF5A26]"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {verifiedDocs}/{s.documents.length} Docs
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-2">
            {activeProfile || visibleStaff[0] ? (
              (() => {
                const profile = activeProfile || visibleStaff[0];
                return (
                  <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-4 space-y-3.5 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E8E7] pb-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF5A26]">
                          {profile.staffId} · {profile.role}
                        </span>
                        <h3 className="text-lg font-bold text-[#141514] leading-tight">
                          {profile.name}
                        </h3>
                        <p className="text-xs text-[#8A8E8C]">
                          User ID: <strong>{profile.userId}</strong> • Base City: {profile.city}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F4F5F4] text-[#141514]">
                          Joined {profile.joiningDate}
                        </span>
                        {editingProfileId !== profile.staffId &&
                          (isManager || profile.userId === currentUser?.id) && (
                            <button
                              type="button"
                              onClick={() => startProfileEdit(profile)}
                              className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FF5A26]/10 text-[#FF5A26] hover:bg-[#FF5A26] hover:text-[#FFFFFF] transition cursor-pointer"
                            >
                              Edit Profile
                            </button>
                          )}
                      </div>
                    </div>

                    {editingProfileId === profile.staffId ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          updateStaffProfile(profile.staffId, {
                            phone: profPhone,
                            email: profEmail,
                            city: profCity,
                            address: profAddress,
                            bloodGroup: profBlood,
                            emergencyContact: profEmergency,
                          });
                          setEditingProfileId(null);
                        }}
                        className="p-4 rounded-2xl bg-[#F8FAFA] border border-[#FF5A26]/30 space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <MaterialTextField
                            label="Phone"
                            value={profPhone}
                            onChange={(e) => setProfPhone(e.target.value)}
                          />
                          <MaterialTextField
                            label="Email"
                            value={profEmail}
                            onChange={(e) => setProfEmail(e.target.value)}
                          />
                          <MaterialTextField
                            label="City"
                            value={profCity}
                            onChange={(e) => setProfCity(e.target.value)}
                          />
                          <MaterialTextField
                            label="Blood Group"
                            value={profBlood}
                            onChange={(e) => setProfBlood(e.target.value)}
                          />
                          <MaterialTextField
                            label="Emergency Contact"
                            value={profEmergency}
                            onChange={(e) => setProfEmergency(e.target.value)}
                            containerClassName="sm:col-span-2"
                          />
                          <MaterialTextField
                            label="Residential Address"
                            value={profAddress}
                            onChange={(e) => setProfAddress(e.target.value)}
                            containerClassName="sm:col-span-2"
                          />
                        </div>
                        <div className="flex gap-2">
                          <MaterialButton type="submit" variant="filled">
                            Save Profile
                          </MaterialButton>
                          <MaterialButton
                            type="button"
                            variant="outlined"
                            onClick={() => setEditingProfileId(null)}
                          >
                            Cancel
                          </MaterialButton>
                        </div>
                      </form>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                        <div>
                          <span className="text-[11px] text-[#8A8E8C] block">Phone</span>
                          <span className="font-semibold text-[#141514] tabular-nums">{profile.phone}</span>
                        </div>
                        <div>
                          <span className="text-[11px] text-[#8A8E8C] block">Email</span>
                          <span className="font-semibold text-[#141514] truncate block">{profile.email}</span>
                        </div>
                        <div>
                          <span className="text-[11px] text-[#8A8E8C] block">Blood Group</span>
                          <span className="font-semibold text-[#141514]">{profile.bloodGroup}</span>
                        </div>
                        <div>
                          <span className="text-[11px] text-[#8A8E8C] block">Emergency Contact</span>
                          <span className="font-semibold text-[#141514]">
                            {profile.emergencyContact}
                          </span>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-[11px] text-[#8A8E8C] block">Residential Address</span>
                          <span className="font-semibold text-[#141514]">{profile.address}</span>
                        </div>
                      </div>
                    )}

                    <div className="pt-3 border-t border-[#E6E8E7]">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#141514] mb-2.5 flex items-center gap-1.5">
                        <FileTextIcon className="w-3.5 h-3.5 text-[#FF5A26]" />
                        Required Personal &amp; Compliance Documents
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {profile.documents.map((doc) => (
                          <div
                            key={doc.name}
                            className="px-3 py-2 rounded-xl border border-[#E6E8E7] bg-[#F4F5F4]/60 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[#141514] text-xs truncate">{doc.name}</p>
                              <p className="text-[11px] text-[#8A8E8C] truncate">
                                {doc.docNumber} · {doc.updatedAt}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                  doc.status === "Verified"
                                    ? "bg-[#FFFFFF] text-[#10B981] border border-[#E6E8E7]"
                                    : doc.status === "Pending"
                                    ? "bg-amber-50 text-amber-800"
                                    : "bg-rose-50 text-rose-700"
                                }`}
                              >
                                {doc.status}
                              </span>
                              {isManager && doc.status !== "Verified" && (
                                <button
                                  type="button"
                                  onClick={() => verifyStaffDocument(profile.staffId, doc.name)}
                                  className="px-2 py-0.5 rounded-md bg-[#FF5A26] text-[#FFFFFF] text-[10px] font-semibold cursor-pointer"
                                >
                                  Verify
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-8 text-center text-[#8A8E8C]">
                Select a staff member to view their full personal profile &amp; documents.
              </div>
            )}
          </div>
          </div>
        </div>
      )}

      {/* TAB 2: STAFF SALARIES */}
      {tab === "salaries" && (
        <div className="space-y-5">
          <CommandSummaryStrip
            leftSlot={staffTabsBar}
            cards={[
              {
                title: "Salaries settled",
                subtitle: "Paid this cycle",
                value: visibleStaff.filter((s) => s.paymentStatus === "Paid").length,
                badge: "Disbursed",
                accent: "emerald",
                showTicks: true,
                tickRatio:
                  visibleStaff.filter((s) => s.paymentStatus === "Paid").length /
                  Math.max(1, visibleStaff.length),
              },
              {
                title: "Pending payouts",
                subtitle: "Awaiting settlement",
                value: visibleStaff.filter((s) => s.paymentStatus === "Pending").length,
                badge: "Action Needed",
                accent: "orange",
                showTicks: true,
                tickRatio: 0.45,
              },
              {
                title: "Total monthly payroll",
                subtitle: "Net payable",
                value: formatINR(
                  visibleStaff.reduce(
                    (sum, s) => sum + (s.baseSalary + s.allowances - s.deductions),
                    0
                  )
                ),
                badge: "Payroll",
                accent: "dark",
                showTicks: true,
                tickRatio: 0.78,
              },
            ]}
          />
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F4F5F4] border-b border-[#E6E8E7] text-xs uppercase text-[#8A8E8C]">
                <tr>
                  <th className="px-4 py-3">Staff</th>
                  <th className="px-4 py-3">Base</th>
                  <th className="px-4 py-3">Allowances</th>
                  <th className="px-4 py-3">Deductions</th>
                  <th className="px-4 py-3">Net Salary</th>
                  <th className="px-4 py-3">Status</th>
                  {canViewAllStaff && <th className="px-4 py-3">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E8E7]">
                {visibleStaff.map((s) => {
                  const net = s.baseSalary + s.allowances - s.deductions;
                  return (
                    <tr key={s.staffId} className="hover:bg-[#F4F5F4]/60">
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#141514]">{s.name}</p>
                        <p className="text-xs text-[#8A8E8C]">
                          {s.role} · {s.staffId}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-[#141514]/80">{formatINR(s.baseSalary)}</td>
                      <td className="px-4 py-3 text-[#FF5A26] font-semibold">
                        +{formatINR(s.allowances)}
                      </td>
                      <td className="px-4 py-3 text-rose-600">-{formatINR(s.deductions)}</td>
                      <td className="px-4 py-3 font-bold text-[#141514]">{formatINR(net)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            s.paymentStatus === "Paid"
                              ? "bg-[#F4F5F4] text-[#141514]"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {s.paymentStatus} ({s.lastPaidDate})
                        </span>
                      </td>
                      {canViewAllStaff && (
                        <td className="px-4 py-3">
                          {s.paymentStatus === "Pending" ? (
                            <button
                              type="button"
                              onClick={() => markSalaryPaid(s.staffId)}
                              className="px-3 py-1.5 rounded-xl bg-[#FF5A26] hover:bg-[#E44B1B] text-[#FFFFFF] text-xs font-semibold cursor-pointer"
                            >
                              Mark Paid
                            </button>
                          ) : (
                            <span className="text-xs text-[#8A8E8C]">Settled</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </div>
        </div>
      )}

      {/* TAB 3: STAFF ACCOUNTS */}
      {tab === "accounts" && canViewAllStaff && (
        <div className="space-y-4">
          {staffTabsBar}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {staff.map((s) => (
              <div
                key={s.staffId}
                className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-5 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#F4F5F4] flex items-center justify-center text-[#FF5A26]">
                      <WalletIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[#141514]">{s.name}</h3>
                      <p className="text-xs text-[#8A8E8C]">
                        {s.role} · PAN: {s.panNumber}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      s.accountStatus === "Verified"
                        ? "bg-[#F4F5F4] text-[#141514]"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {s.accountStatus}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs pt-2 border-t border-[#E6E8E7]">
                  <div>
                    <span className="text-[#8A8E8C] block">Bank Name</span>
                    <span className="font-semibold text-[#141514]">{s.bankName}</span>
                  </div>
                  <div>
                    <span className="text-[#8A8E8C] block">Account Number</span>
                    <span className="font-semibold text-[#141514]">{s.accountNumber}</span>
                  </div>
                  <div>
                    <span className="text-[#8A8E8C] block">IFSC Code</span>
                    <span className="font-semibold text-[#141514]">{s.ifscCode}</span>
                  </div>
                  <div>
                    <span className="text-[#8A8E8C] block">UPI ID</span>
                    <span className="font-semibold text-[#141514]">{s.upiId}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openAccountEdit(s)}
                  className="text-xs font-semibold text-[#FF5A26] hover:underline cursor-pointer"
                >
                  Edit Bank / UPI Details →
                </button>
              </div>
            ))}
          </div>

          {editingAccount && (
            <form
              onSubmit={handleSaveAccount}
              className="bg-[#FFFFFF] rounded-2xl border border-[#FF5A26] p-5 space-y-4"
            >
              <h4 className="font-bold text-[#141514]">
                Update Bank Account for {editingAccount.name}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <MaterialTextField
                  label="Bank Name"
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="Bank Name"
                />
                <MaterialTextField
                  label="Account Number"
                  type="text"
                  value={accNumber}
                  onChange={(e) => setAccNumber(e.target.value)}
                  placeholder="Account Number"
                />
                <MaterialTextField
                  label="IFSC Code"
                  type="text"
                  value={ifsc}
                  onChange={(e) => setIfsc(e.target.value)}
                  placeholder="IFSC Code"
                />
                <MaterialTextField
                  label="UPI ID"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="UPI ID"
                />
              </div>
              <div className="flex gap-2">
                <MaterialButton type="submit" variant="filled">
                  Save &amp; Verify Account
                </MaterialButton>
                <MaterialButton
                  type="button"
                  variant="outlined"
                  onClick={() => setEditingAccount(null)}
                >
                  Cancel
                </MaterialButton>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB 4: MANAGER-ONLY ID APPROVALS */}
      {tab === "approvals" && isManager && (
        <div className="space-y-4">
          {staffTabsBar}
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] overflow-hidden">
          <div className="p-5 border-b border-[#E6E8E7] flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-[#141514] flex items-center gap-2">
                <ShieldCheckIcon className="w-5 h-5 text-[#FF5A26]" />
                Pending Staff ID Approvals (Manager Only)
              </h3>
              <p className="text-xs text-[#8A8E8C] mt-0.5">
                New registrations remain locked until you approve their User ID.
              </p>
            </div>
          </div>

          {pendingUsers.length === 0 ? (
            <div className="p-8 text-center text-[#8A8E8C] text-sm">
              <UsersIcon className="w-8 h-8 mx-auto text-[#141514]/25 mb-2" />
              All registered User IDs have been reviewed.
            </div>
          ) : (
            <div className="divide-y divide-[#E6E8E7]">
              {pendingUsers.map((u) => (
                <div
                  key={u.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-amber-100 text-amber-800">
                        {u.id}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-[#F4F5F4] text-[#141514]">
                        Role: {u.role}
                      </span>
                    </div>
                    <p className="font-bold text-[#141514] mt-1">{u.name}</p>
                    <p className="text-xs text-[#8A8E8C]">
                      {u.city} • {u.phone} • Requested on {u.createdAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => approveUser(u.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF5A26] hover:bg-[#E44B1B] text-[#FFFFFF] text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircleIcon className="w-4 h-4" />
                      Approve ID
                    </button>
                    <button
                      type="button"
                      onClick={() => rejectUser(u.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer"
                    >
                      <XCircleIcon className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          </div>
        </div>
      )}
    </div>
  );
}
