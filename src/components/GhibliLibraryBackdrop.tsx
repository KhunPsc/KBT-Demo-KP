"use client";

import React from "react";
import { assetPath } from "@/lib/assets";

interface GhibliLibraryBackdropProps {
  variant?: "hub" | "office";
  className?: string;
}

/**
 * 2.5D Cozy Sunset Pixel Art PEA Archive & Consultation Room Backdrop
 */
export function GhibliLibraryBackdrop({
  variant = "hub",
  className = "",
}: GhibliLibraryBackdropProps) {
  const src = assetPath(
    variant === "hub" ? "/rooms/hub-room.jpg" : "/rooms/consultation-room.jpg"
  );

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      <img
        src={src}
        alt={
          variant === "hub"
            ? "ห้องสมุดและคลังระเบียบ กฟภ."
            : "ห้องให้คำปรึกษา กฟภ."
        }
        className="w-full h-full object-cover object-center pixel-art select-none"
      />
      {/* Subtle warm ambient vignette so foreground sprites ground cleanly */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(24,14,26,0.12) 0%, rgba(24,14,26,0.04) 55%, rgba(24,14,26,0.34) 100%)",
        }}
      />
    </div>
  );
}
