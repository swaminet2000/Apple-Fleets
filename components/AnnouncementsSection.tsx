"use client";

import React, { useMemo, useState } from "react";
import { useAppStore } from "@/lib/store";
import { TravelAnnouncement } from "@/lib/types";
import { MegaphoneIcon, SearchIcon } from "./Icons";
import { SectionTopBar } from "./SectionTopBar";
import {
  MaterialButton,
  MaterialSelect,
  MaterialTextArea,
  MaterialTextField,
} from "./MaterialForm";

export default function AnnouncementsSection({ onBack }: { onBack?: () => void }) {
  const {
    currentUser,
    announcements,
    addAnnouncement,
    toggleAnnouncement,
    deleteAnnouncement,
  } = useAppStore();

  const [annTitle, setAnnTitle] = useState("");
  const [annMsg, setAnnMsg] = useState("");
  const [annCat, setAnnCat] = useState<TravelAnnouncement["category"]>("General");
  const [annPriority, setAnnPriority] = useState<"High" | "Normal">("Normal");
  const [categoryFilter, setCategoryFilter] = useState<
    "All" | TravelAnnouncement["category"]
  >("All");
  const [searchQuery, setSearchQuery] = useState("");

  const isManager = (currentUser?.role || "Driver") === "Manager";

  const filteredAnnouncements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return announcements.filter((a) => {
      if (categoryFilter !== "All" && a.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.message.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    });
  }, [announcements, categoryFilter, searchQuery]);

  const activeCount = announcements.filter((a) => a.active).length;

  return (
    <div className="space-y-4">
      <SectionTopBar
        sectionName="Announcements"
        onBack={onBack}
        rightSlot={
          <>
            <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-[11px] font-semibold text-[#141514] tabular-nums">
              {activeCount} Live Notices
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#F4F5F4] border border-[#E6E8E7] text-[11px] font-semibold text-[#6B706E] tabular-nums">
              {announcements.length} Total
            </span>
          </>
        }
      />

      {/* Filter & Search Bar */}
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              "All",
              "General",
              "Festive Special",
              "Delay",
              "Route Diversion",
              "Weather Alert",
            ] as const
          ).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                categoryFilter === cat
                  ? "bg-[#141514] text-[#FFFFFF]"
                  : "bg-[#F4F5F4] text-[#6B706E] hover:text-[#141514] border border-[#E6E8E7]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[220px] flex-1 max-w-xs">
          <SearchIcon className="w-4 h-4 text-[#8A8E8C] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search announcements..."
            className="w-full pl-9 pr-4 py-2 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] text-xs text-[#141514] placeholder:text-[#8A8E8C] focus:outline-none focus:border-[#141514]"
          />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {isManager ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!annTitle.trim() || !annMsg.trim()) return;
              addAnnouncement({
                title: annTitle.trim(),
                message: annMsg.trim(),
                category: annCat,
                priority: annPriority,
                active: true,
              });
              setAnnTitle("");
              setAnnMsg("");
            }}
            className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-5 space-y-4 h-fit shadow-xs"
          >
            <h3 className="text-base font-bold text-[#141514] flex items-center gap-2">
              <MegaphoneIcon className="w-5 h-5 text-[#FF5A26]" />
              Publish Announcement
            </h3>
            <MaterialTextField
              label="Announcement Title"
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="e.g. Holi Special Volvo Coaches"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <MaterialSelect
                label="Category"
                value={annCat}
                onChange={(e) =>
                  setAnnCat(e.target.value as TravelAnnouncement["category"])
                }
              >
                <option value="General">General</option>
                <option value="Festive Special">Festive Special</option>
                <option value="Delay">Delay</option>
                <option value="Route Diversion">Route Diversion</option>
                <option value="Weather Alert">Weather Alert</option>
              </MaterialSelect>
              <MaterialSelect
                label="Priority"
                value={annPriority}
                onChange={(e) => setAnnPriority(e.target.value as "High" | "Normal")}
              >
                <option value="Normal">Normal</option>
                <option value="High">High</option>
              </MaterialSelect>
            </div>
            <MaterialTextArea
              label="Announcement Message"
              rows={3}
              required
              value={annMsg}
              onChange={(e) => setAnnMsg(e.target.value)}
              placeholder="Write passenger & staff announcement..."
            />
            <MaterialButton type="submit" variant="filled" fullWidth>
              Publish to Portal
            </MaterialButton>
          </form>
        ) : (
          <div className="bg-[#FFFFFF] border border-[#E6E8E7] rounded-2xl p-5 h-fit shadow-xs">
            <h3 className="font-bold text-[#141514] flex items-center gap-2">
              <MegaphoneIcon className="w-5 h-5 text-[#FF5A26]" />
              Announcement Feed
            </h3>
            <p className="text-xs text-[#8A8E8C] mt-1.5">
              Only Managers can publish, pause, or delete announcements in the Travel Announcement Portal.
            </p>
          </div>
        )}

        <div className="lg:col-span-2 space-y-3">
          {filteredAnnouncements.map((a) => (
            <div
              key={a.id}
              className={`rounded-2xl border p-5 transition shadow-xs ${
                a.active
                  ? "bg-[#FFFFFF] border-[#E6E8E7]"
                  : "bg-[#F4F5F4] border-[#E6E8E7] opacity-75"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      a.priority === "High"
                        ? "bg-[#FF5A26]/10 text-[#FF5A26]"
                        : "bg-[#F4F5F4] text-[#141514]"
                    }`}
                  >
                    {a.category}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      a.active
                        ? "bg-emerald-50 text-[#10B981]"
                        : "bg-[#E6E8E7] text-[#6B706E]"
                    }`}
                  >
                    {a.active ? "Live" : "Paused"}
                  </span>
                  <span className="text-xs text-[#8A8E8C] tabular-nums">{a.createdAt}</span>
                </div>

                {isManager && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleAnnouncement(a.id)}
                      className="text-xs font-semibold px-3 py-1 rounded-full border border-[#E6E8E7] hover:bg-[#141514] hover:text-[#FFFFFF] transition cursor-pointer"
                    >
                      {a.active ? "Pause" : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteAnnouncement(a.id)}
                      className="text-xs font-semibold px-3 py-1 rounded-full text-[#FF5A26] bg-[#FF5A26]/10 hover:bg-[#FF5A26] hover:text-[#FFFFFF] transition cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
              <h4 className="font-bold text-[#141514] mt-2.5">{a.title}</h4>
              <p className="text-sm text-[#141514]/80 mt-1">{a.message}</p>
            </div>
          ))}

          {filteredAnnouncements.length === 0 && (
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] p-10 text-center text-sm text-[#8A8E8C]">
              No announcements match your filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
