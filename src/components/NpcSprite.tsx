"use client";

import React from "react";
import { NpcAct, NpcId } from "@/types/kb";
import { assetPath } from "@/lib/assets";

interface NpcSpriteProps {
  npcId: NpcId;
  act?: NpcAct;
  size?: "sm" | "md" | "lg" | "xl";
  showStatusPill?: boolean;
  flipX?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: "h-12 w-9",
  md: "h-22 w-14",
  lg: "h-32 w-20",
  xl: "h-40 w-26",
};

const ACT_LABELS: Record<NpcAct, { label: string; dot: string }> = {
  idle: { label: "พร้อมให้บริการ", dot: "bg-emerald-600" },
  thinking: { label: "กำลังค้นระเบียบ", dot: "bg-[#C7911B]" },
  talking: { label: "กำลังอธิบาย", dot: "bg-[#74045F]" },
  walking: { label: "กำลังเดินเข้าห้อง", dot: "bg-[#C7911B]" },
};

const ACT_ANIM_CLASS: Record<NpcAct, string> = {
  idle: "animate-sprite-idle",
  thinking: "animate-sprite-thinking",
  talking: "animate-sprite-talking",
  walking: "animate-sprite-walking",
};

export function NpcSprite({
  npcId,
  act = "idle",
  size = "lg",
  showStatusPill = false,
  flipX = false,
  className = "",
}: NpcSpriteProps) {
  const actInfo = ACT_LABELS[act];

  return (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      <div
        className={`relative flex items-end justify-center ${SIZE_MAP[size]}`}
      >
        {/* Grounded soft elliptical floor shadow */}
        <div
          className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[72%] h-2 rounded-full"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(24,14,26,0.42) 0%, rgba(24,14,26,0) 75%)",
          }}
        />

        <div
          className={`w-full h-full flex items-end justify-center ${
            flipX ? "-scale-x-100" : ""
          }`}
        >
          <img
            src={assetPath(`/npcs/${npcId}.png`)}
            alt={`NPC ${npcId}`}
            draggable={false}
            className={`h-full w-auto object-contain object-bottom pixel-art ${ACT_ANIM_CLASS[act]}`}
          />
        </div>
      </div>

      {showStatusPill && (
        <div className="mt-1 inline-flex items-center gap-1.5 rounded-md bg-white/95 border border-black/10 px-2.5 py-0.5 text-[11px] font-medium text-[#18141A] shadow-blend-sm">
          <span className={`w-1.5 h-1.5 rounded-full ${actInfo.dot}`} />
          <span>{actInfo.label}</span>
        </div>
      )}
    </div>
  );
}
