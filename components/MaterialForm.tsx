"use client";

import React from "react";

interface MaterialInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "className"> {
  label: string;
  helperText?: string;
  containerClassName?: string;
}

export function MaterialTextField({
  label,
  helperText,
  containerClassName = "",
  ...props
}: MaterialInputProps) {
  return (
    <div className={`relative pt-1.5 ${containerClassName}`}>
      <label className="absolute left-3 top-0 z-10 bg-[#FFFFFF] px-1.5 text-[11px] font-medium tracking-wide text-[#FF5A26]">
        {label}
      </label>
      <input
        {...props}
        className="w-full rounded-[8px] border border-[#E6E8E7] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#141514] placeholder:text-[#8A8E8C] transition focus:border-[#FF5A26] focus:outline-none focus:ring-2 focus:ring-[#FF5A26]/20"
      />
      {helperText && (
        <p className="mt-1 px-1 text-[11px] text-[#1B3B3A]/55">{helperText}</p>
      )}
    </div>
  );
}

interface MaterialSelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "className"> {
  label: string;
  containerClassName?: string;
  children: React.ReactNode;
}

export function MaterialSelect({
  label,
  containerClassName = "",
  children,
  ...props
}: MaterialSelectProps) {
  return (
    <div className={`relative pt-1.5 ${containerClassName}`}>
      <label className="absolute left-3 top-0 z-10 bg-[#FFFFFF] px-1.5 text-[11px] font-medium tracking-wide text-[#FF5A26]">
        {label}
      </label>
      <select
        {...props}
        className="w-full rounded-[8px] border border-[#E6E8E7] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#141514] transition focus:border-[#FF5A26] focus:outline-none focus:ring-2 focus:ring-[#FF5A26]/20"
      >
        {children}
      </select>
    </div>
  );
}

interface MaterialTextAreaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "className"> {
  label: string;
  containerClassName?: string;
}

export function MaterialTextArea({
  label,
  containerClassName = "",
  ...props
}: MaterialTextAreaProps) {
  return (
    <div className={`relative pt-1.5 ${containerClassName}`}>
      <label className="absolute left-3 top-0 z-10 bg-[#FFFFFF] px-1.5 text-[11px] font-medium tracking-wide text-[#FF5A26]">
        {label}
      </label>
      <textarea
        {...props}
        className="w-full rounded-[8px] border border-[#E6E8E7] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#141514] placeholder:text-[#8A8E8C] transition focus:border-[#FF5A26] focus:outline-none focus:ring-2 focus:ring-[#FF5A26]/20"
      />
    </div>
  );
}

interface MaterialButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "filled" | "tonal" | "outlined";
  fullWidth?: boolean;
}

export function MaterialButton({
  variant = "filled",
  fullWidth = false,
  className = "",
  children,
  ...props
}: MaterialButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium tracking-[0.01em] transition active:scale-[0.98] cursor-pointer";
  const styles =
    variant === "filled"
      ? "bg-[#141514] hover:bg-[#2A2C2A] text-[#FFFFFF] shadow-sm hover:shadow-md"
      : variant === "tonal"
      ? "bg-[#F4F5F4] hover:bg-[#E6E8E7] text-[#141514]"
      : "border border-[#E6E8E7] bg-transparent hover:bg-[#F4F5F4] text-[#141514]";

  return (
    <button
      {...props}
      className={`${base} ${styles} ${fullWidth ? "w-full" : ""} ${className}`}
    >
      {children}
    </button>
  );
}
