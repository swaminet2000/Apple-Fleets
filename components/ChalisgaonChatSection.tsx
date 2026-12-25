"use client";

import React, { useState } from "react";
import { useAppStore } from "@/lib/store";
import { BusIcon, MessageCircleIcon, ShieldCheckIcon } from "./Icons";
import { SectionTopBar } from "./SectionTopBar";
import { MaterialButton, MaterialTextField } from "./MaterialForm";

export default function ChalisgaonChatSection({ onBack }: { onBack?: () => void }) {
  const {
    currentUser,
    liveTracking,
    customerCareChats,
    sendCustomerCareMessage,
  } = useAppStore();

  const [selectedBusNo, setSelectedBusNo] = useState(
    liveTracking[0]?.busNumber || "MH-01-AT-1024"
  );
  const [messageText, setMessageText] = useState("");
  const [replyAs, setReplyAs] = useState<"care" | "driver">(
    currentUser?.role === "Driver" ? "driver" : "care"
  );

  const activeBus =
    liveTracking.find((b) => b.busNumber === selectedBusNo) || liveTracking[0];
  const messages = customerCareChats[activeBus?.busNumber || ""] || [];

  const quickTemplates = [
    "Confirm Chalisgaon Bus Stand passenger pickup",
    "Share live highway ETA & traffic update",
    "Verify AC & sleeper cabin comfort check",
    "Passenger luggage / seat assistance requested",
  ];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBus || !messageText.trim()) return;
    sendCustomerCareMessage(
      activeBus.busNumber,
      activeBus.driverName,
      messageText,
      replyAs
    );
    setMessageText("");
  };

  return (
    <div className="space-y-4">
      <SectionTopBar
        sectionName="Chalisgaon Driver Care Chat"
        onBack={onBack}
        rightSlot={
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-[11px] font-semibold text-[#141514]">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
            Chalisgaon Care Desk · 24/7 Online
          </span>
        }
      />

      {/* Split Chat Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Vertical Driver Threads */}
        <div className="lg:col-span-4 bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-4 space-y-2.5 shadow-xs h-fit">
          <div className="flex items-center justify-between px-1 pb-2 border-b border-[#E6E8E7]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#8A8E8C]">
              Driver Channels ({liveTracking.length})
            </p>
            <MessageCircleIcon className="w-4 h-4 text-[#FF5A26]" />
          </div>

          {liveTracking.map((bus) => {
            const isSel = activeBus?.busNumber === bus.busNumber;
            const thread = customerCareChats[bus.busNumber] || [];
            const lastMsg = thread[thread.length - 1];
            return (
              <button
                key={bus.busNumber}
                type="button"
                onClick={() => setSelectedBusNo(bus.busNumber)}
                className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                  isSel
                    ? "bg-[#141514] text-[#FFFFFF] border-[#141514] shadow-md"
                    : "bg-[#FFFFFF] text-[#141514] border-[#E6E8E7] hover:bg-[#F4F5F4]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs flex items-center gap-1.5">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        bus.status === "Moving" ? "bg-[#10B981]" : "bg-amber-400"
                      }`}
                    />
                    {bus.driverName}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                      isSel
                        ? "bg-[#FF5A26] text-[#FFFFFF]"
                        : "bg-[#F4F5F4] text-[#8A8E8C]"
                    }`}
                  >
                    {bus.busNumber}
                  </span>
                </div>
                <p
                  className={`text-[11px] font-medium mt-1 ${
                    isSel ? "text-white/80" : "text-[#8A8E8C]"
                  }`}
                >
                  {bus.route} · {bus.currentCity}
                </p>
                {lastMsg && (
                  <p
                    className={`text-[11px] mt-1.5 truncate ${
                      isSel ? "text-white/60" : "text-[#8A8E8C]"
                    }`}
                  >
                    {lastMsg.text}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {/* Right Live Chat Window */}
        {activeBus && (
          <div className="lg:col-span-8 bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] shadow-xs flex flex-col overflow-hidden min-h-[500px]">
            {/* Chat Header */}
            <div className="p-4 sm:p-5 border-b border-[#E6E8E7] flex flex-wrap items-center justify-between gap-3 bg-[#F4F5F4]/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#141514] text-[#FFFFFF] flex items-center justify-center">
                  <BusIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-[#141514]">
                      {activeBus.driverName}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-orange-50 text-[#FF5A26] text-[10px] font-bold">
                      {activeBus.busNumber}
                    </span>
                  </div>
                  <p className="text-xs text-[#8A8E8C]">
                    {activeBus.route} • Now at {activeBus.currentCity}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-xl bg-[#FFFFFF] border border-[#E6E8E7] p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setReplyAs("care")}
                    className={`px-2.5 py-1 rounded-lg cursor-pointer transition ${
                      replyAs === "care"
                        ? "bg-[#141514] text-[#FFFFFF]"
                        : "text-[#8A8E8C]"
                    }`}
                  >
                    Chalisgaon Care
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyAs("driver")}
                    className={`px-2.5 py-1 rounded-lg cursor-pointer transition ${
                      replyAs === "driver"
                        ? "bg-[#FF5A26] text-[#FFFFFF]"
                        : "text-[#8A8E8C]"
                    }`}
                  >
                    Driver
                  </button>
                </div>

                <a
                  href={`tel:${activeBus.driverPhone.replace(/\s+/g, "")}`}
                  className="px-3.5 py-1.5 rounded-full bg-[#141514] hover:bg-[#2a2c2a] text-[#FFFFFF] text-xs font-semibold transition"
                >
                  Call Driver
                </a>
              </div>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[360px] bg-[#F4F5F4]/40">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-[#8A8E8C] py-12">
                  <ShieldCheckIcon className="w-8 h-8 text-[#FF5A26] mb-2" />
                  <p className="text-sm font-semibold text-[#141514]">
                    Chalisgaon Customer Care Channel Ready
                  </p>
                  <p className="text-xs mt-1">
                    Send a message or use a quick dispatch template below to connect with{" "}
                    {activeBus.driverName}.
                  </p>
                </div>
              ) : (
                messages.map((m) => {
                  const isCare = m.from === "care";
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${
                        isCare ? "items-end" : "items-start"
                      }`}
                    >
                      <span className="text-[10px] font-semibold text-[#8A8E8C] mb-1 px-1">
                        {m.senderName} · {m.time}
                      </span>
                      <div
                        className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                          isCare
                            ? "bg-[#141514] text-[#FFFFFF] rounded-br-xs"
                            : "bg-[#FFFFFF] text-[#141514] border border-[#E6E8E7] rounded-bl-xs"
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Quick Templates + M3 Input */}
            <div className="p-4 border-t border-[#E6E8E7] bg-[#FFFFFF] space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {quickTemplates.map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() =>
                      sendCustomerCareMessage(
                        activeBus.busNumber,
                        activeBus.driverName,
                        tpl,
                        replyAs
                      )
                    }
                    className="px-2.5 py-1 rounded-full bg-[#F4F5F4] hover:bg-orange-50 hover:text-[#FF5A26] border border-[#E6E8E7] text-[11px] font-medium text-[#141514] cursor-pointer transition"
                  >
                    + {tpl}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSend} className="flex items-end gap-2.5">
                <MaterialTextField
                  label={
                    replyAs === "care"
                      ? `Message from Chalisgaon Customer Care to ${activeBus.driverName}`
                      : `Message from ${activeBus.driverName} to Chalisgaon Care`
                  }
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Type message for driver / customer care..."
                  containerClassName="flex-1"
                />
                <MaterialButton type="submit" variant="filled">
                  Send
                </MaterialButton>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
