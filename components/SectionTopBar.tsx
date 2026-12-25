"use client";

import React from "react";

interface SectionTopBarProps {
  sectionName: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}

export function SectionTopBar({
  sectionName,
  onBack,
  rightSlot,
}: SectionTopBarProps) {
  return (
    <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E8E7] px-4 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 shrink-0">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Dashboard"
            title="Back to Dashboard"
            className="w-8 h-8 rounded-full bg-[#F4F5F4] border border-[#E6E8E7] hover:bg-[#141514] hover:text-[#FFFFFF] text-[#141514] text-sm font-bold flex items-center justify-center transition cursor-pointer shrink-0"
          >
            ←
          </button>
        )}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs whitespace-nowrap"
        >
          <button
            type="button"
            onClick={onBack}
            className="text-[#8A8E8C] hover:text-[#141514] font-medium transition cursor-pointer"
          >
            Dashboard
          </button>
          <span className="text-[#8A8E8C]">/</span>
          <span className="font-bold text-[#141514]">{sectionName}</span>
        </nav>
      </div>

      {rightSlot && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {rightSlot}
        </div>
      )}
    </div>
  );
}
