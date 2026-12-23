"use client";

import React, { useEffect, useState } from "react";
import { UserPlus, X, Check } from "lucide-react";
import { NpcAct, NpcId, SsoPersona } from "@/types/kb";
import { NPCS, SPECIALIST_NPCS } from "@/data/npcs";
import { assetPath } from "@/lib/assets";
import { NpcSprite } from "./NpcSprite";

interface ConsultationRoomProps {
  roomNpcIds: NpcId[];
  activeNpcId: Exclude<NpcId, "librarian">;
  activeNpcAct: NpcAct;
  persona: SsoPersona;
  isUserTyping: boolean;
  enteringNpcId: NpcId | null;
  enteringKey: number;
  onFocusNpc: (npcId: Exclude<NpcId, "librarian">) => void;
  onInviteNpc: (npcId: Exclude<NpcId, "librarian">) => void;
  onRemoveNpc: (npcId: NpcId) => void;
}

/** Tiny overhead pixel-style speech / thinking / typing bubble */
function OverheadBubble({
  mode,
  label,
}: {
  mode: "typing" | "thinking" | "talking" | "arrived";
  label?: string;
}) {
  if (mode === "typing") {
    return (
      <div className="animate-bubble-pop relative bg-white border border-[#74045F]/40 rounded-lg px-2 py-1 shadow-blend-sm flex items-center gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-[#74045F] animate-dot-1" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#74045F] animate-dot-2" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#74045F] animate-dot-3" />
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white border-r border-b border-[#74045F]/40 rotate-45" />
      </div>
    );
  }

  if (mode === "thinking") {
    return (
      <div className="animate-bubble-pop relative bg-[#FCF8EC] border border-[#C7911B] rounded-lg px-2 py-1 shadow-blend-sm flex items-center gap-1">
        <span className="text-[10px] font-medium text-[#543A0C]">ค้นระเบียบ</span>
        <span className="w-1 h-1 rounded-full bg-[#C7911B] animate-dot-1" />
        <span className="w-1 h-1 rounded-full bg-[#C7911B] animate-dot-2" />
        <span className="w-1 h-1 rounded-full bg-[#C7911B] animate-dot-3" />
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#FCF8EC] border-r border-b border-[#C7911B] rotate-45" />
      </div>
    );
  }

  if (mode === "talking") {
    return (
      <div className="animate-bubble-pop relative bg-[#74045F] text-white border border-[#5E034D] rounded-lg px-2 py-1 shadow-blend-sm flex items-center gap-1">
        <span className="w-1 h-2 bg-[#F0D99B] rounded-xs animate-dot-1" />
        <span className="w-1 h-3 bg-white rounded-xs animate-dot-2" />
        <span className="w-1 h-2 bg-[#F0D99B] rounded-xs animate-dot-3" />
        <span className="text-[10px] font-medium ml-0.5">อธิบาย</span>
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#74045F] border-r border-b border-[#5E034D] rotate-45" />
      </div>
    );
  }

  return (
    <div className="animate-bubble-pop relative bg-white border border-[#C7911B] rounded-lg px-2 py-0.5 shadow-blend-sm">
      <span className="text-[10px] font-medium text-[#543A0C] whitespace-nowrap">
        {label || "พร้อมช่วยครับ"}
      </span>
      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white border-r border-b border-[#C7911B] rotate-45" />
    </div>
  );
}

/** High-craft 16-bit Pixel Avatar for the logged-in PEA Employee in the Consultation Room */
function UserMiniPixel({ isTyping }: { isTyping: boolean }) {
  return (
    <div className="relative h-20 w-12 flex items-end justify-center select-none drop-shadow-[0_6px_6px_rgba(24,14,26,0.55)]">
      <div
        className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[70%] h-2 rounded-full"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(24,14,26,0.42) 0%, rgba(24,14,26,0) 75%)",
        }}
      />
      <img
        src={assetPath("/npcs/employee.png")}
        alt="พนักงาน กฟภ."
        draggable={false}
        className={`h-full w-auto object-contain object-bottom pixel-art ${
          isTyping ? "animate-sprite-talking" : "animate-sprite-idle"
        }`}
      />
    </div>
  );
}

/** 2.5D Cozy Pixel Art PEA Consultation Room Backdrop with subtle warm door-open light */
function ConsultationRoomBackdrop({ doorOpen }: { doorOpen: boolean }) {
  return (
    <div className="relative w-full h-full overflow-hidden">
      <img
        src={assetPath("/rooms/consultation-room.jpg")}
        alt="ห้องให้คำปรึกษา กฟภ."
        className="w-full h-full object-cover object-center pixel-art select-none"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(24,14,26,0.08) 0%, rgba(24,14,26,0.04) 52%, rgba(24,14,26,0.42) 100%)",
        }}
      />
      {doorOpen && (
        <div
          className="pointer-events-none absolute top-[18%] right-[3%] w-[20%] h-[66%] animate-spawn-beam rounded-sm"
          style={{
            background:
              "linear-gradient(90deg, rgba(255,242,201,0) 0%, rgba(255,232,163,0.62) 65%, rgba(255,244,214,0.85) 100%)",
          }}
        />
      )}
    </div>
  );
}

export function ConsultationRoom({
  roomNpcIds,
  activeNpcId,
  activeNpcAct,
  persona,
  isUserTyping,
  enteringNpcId,
  enteringKey,
  onFocusNpc,
  onInviteNpc,
  onRemoveNpc,
}: ConsultationRoomProps) {
  const [walkingNpcId, setWalkingNpcId] = useState<NpcId | null>(null);
  const [justArrivedNpcId, setJustArrivedNpcId] = useState<NpcId | null>(null);

  useEffect(() => {
    if (!enteringNpcId) return;
    setWalkingNpcId(enteringNpcId);
    setJustArrivedNpcId(null);

    const walkDoneTimer = setTimeout(() => {
      setWalkingNpcId(null);
      setJustArrivedNpcId(enteringNpcId);
    }, 1150);

    const greetDoneTimer = setTimeout(() => {
      setJustArrivedNpcId(null);
    }, 3100);

    return () => {
      clearTimeout(walkDoneTimer);
      clearTimeout(greetDoneTimer);
    };
  }, [enteringNpcId, enteringKey]);

  const inviteCandidates = SPECIALIST_NPCS.filter(
    (sp) => !roomNpcIds.includes(sp.id)
  );

  // Count specialists in room so user can always keep at least 1 active specialist
  const specialistCountInRoom = roomNpcIds.filter((id) => id !== "librarian").length;
  const spriteSize = roomNpcIds.length >= 4 ? "sm" : "md";

  return (
    <div className="bg-white rounded-2xl border border-black/10 shadow-blend-sm overflow-hidden">
      {/* Room Header Strip */}
      <div className="px-4 py-2.5 border-b border-black/8 bg-[#FAF8FB] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-600" />
          <span className="text-xs font-semibold text-[#18141A]">
            ห้องให้คำปรึกษา กฟภ.
          </span>
        </div>
        <span className="text-[11px] font-medium text-[#74045F]">
          ผู้ตอบหลัก: {NPCS[activeNpcId].name}
        </span>
      </div>

      {/* Interactive Consultation Room Diorama — locked 16:9 aspect ratio */}
      <div className="relative w-full aspect-[16/9] overflow-hidden bg-[#1B121E] shadow-blend-stage">
        <ConsultationRoomBackdrop doorOpen={Boolean(walkingNpcId)} />

        {/* Characters Standing/Seated in the Consultation Room */}
        <div className="absolute inset-0 flex items-end justify-between px-2.5 pb-2.5 gap-1">
          {/* Left side: Logged-in PEA User Avatar with Typing Bubble */}
          <div className="relative flex flex-col items-center shrink-0">
            <div className="h-6 flex items-end justify-center mb-0.5">
              {isUserTyping && <OverheadBubble mode="typing" />}
            </div>
            <UserMiniPixel isTyping={isUserTyping} />
            <span className="mt-0.5 px-1.5 py-0.5 rounded bg-white/95 border border-black/10 text-[10px] font-medium text-[#18141A] whitespace-nowrap">
              {persona.shortName}
            </span>
          </div>

          {/* Center-Right: Active Lead NPC & Standby NPCs in the Room */}
          <div
            className={`flex-1 min-w-0 flex items-end justify-end pr-1.5 ${
              roomNpcIds.length >= 4 ? "-space-x-2" : "gap-1.5"
            }`}
          >
            {roomNpcIds.map((id) => {
              const isWalkingIn = walkingNpcId === id;
              const isLead = id === activeNpcId;
              const npcInfo = NPCS[id];
              const effectiveAct: NpcAct = isWalkingIn
                ? "walking"
                : isLead
                ? activeNpcAct
                : "idle";

              let bubbleMode: "thinking" | "talking" | "arrived" | null = null;
              if (!isWalkingIn) {
                if (isLead && activeNpcAct === "thinking") {
                  bubbleMode = "thinking";
                } else if (isLead && activeNpcAct === "talking") {
                  bubbleMode = "talking";
                } else if (justArrivedNpcId === id) {
                  bubbleMode = "arrived";
                }
              }

              const clickable = id !== "librarian";

              return (
                <button
                  key={id}
                  type="button"
                  disabled={!clickable}
                  onClick={() => {
                    if (id !== "librarian") {
                      onFocusNpc(id);
                    }
                  }}
                  className={`relative flex flex-col items-center shrink-0 transition-[opacity,transform] duration-200 ${
                    isWalkingIn ? "animate-npc-walk-enter z-20" : ""
                  } ${
                    isLead || isWalkingIn ? "opacity-100 z-10" : "opacity-80 hover:opacity-100"
                  } ${clickable ? "cursor-pointer" : "cursor-default"}`}
                  title={
                    clickable
                      ? isLead
                        ? `${npcInfo.name} (ผู้ตอบหลักปัจจุบัน)`
                        : `คลิกเพื่อตั้ง ${npcInfo.name} เป็นผู้ตอบหลัก`
                      : `${npcInfo.name} (บรรณารักษ์ผู้นำทาง)`
                  }
                >
                  {/* Overhead Animated Bubble (only on Lead / Arriving NPC) */}
                  <div className="h-6 flex items-end justify-center mb-0.5">
                    {bubbleMode && (
                      <OverheadBubble
                        mode={bubbleMode}
                        label={
                          id === "librarian" ? "เชิญเข้ามาแล้วค่ะ" : "พร้อมช่วยครับ"
                        }
                      />
                    )}
                  </div>

                  {/* Subtle gold ring on floor under the Lead Agent only */}
                  <div className="relative drop-shadow-[0_6px_6px_rgba(24,14,26,0.55)]">
                    {isLead && !isWalkingIn && (
                      <div
                        className="pointer-events-none absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-[90%] h-2.5 rounded-full border border-[#ECC462]"
                        style={{
                          background: "rgba(199,145,27,0.28)",
                        }}
                      />
                    )}
                    <NpcSprite
                      npcId={id}
                      act={effectiveAct}
                      size={spriteSize}
                      flipX={isWalkingIn}
                    />
                  </div>

                  {/* Name Plate (Lead = PEA Purple + Gold dot, Standby = Quiet White) */}
                  <span
                    className={`mt-0.5 rounded font-medium border whitespace-nowrap inline-flex items-center gap-1 transition-colors ${
                      roomNpcIds.length >= 4
                        ? "px-1 py-0.5 text-[9px]"
                        : "px-1.5 py-0.5 text-[10px]"
                    } ${
                      isLead
                        ? "bg-[#74045F] text-white border-[#C7911B]"
                        : "bg-white/95 text-[#524B56] border-black/10"
                    }`}
                  >
                    {isLead && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#ECC462]" />
                    )}
                    {npcInfo.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Room Participant Control Bar: Switch Lead Agent or Dismiss (×) */}
      <div className="px-4 py-3 border-t border-black/8 bg-white space-y-2">
        <div className="flex items-center justify-between text-[11px] text-[#7D7582]">
          <span className="font-medium text-[#524B56]">
            ในห้องขณะนี้ ({roomNpcIds.length}) · คลิกชื่อเพื่อสลับผู้ตอบหลัก
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {roomNpcIds.map((id) => {
            const npcInfo = NPCS[id];
            const isLead = id === activeNpcId;
            const canRemove =
              id === "librarian" || specialistCountInRoom > 1;
            const canSelectAsLead = id !== "librarian";

            return (
              <div
                key={`chip-${id}`}
                className={`inline-flex items-center rounded-lg border text-[11px] overflow-hidden ${
                  isLead
                    ? "bg-[#FBF2F9] border-[#74045F]/50 text-[#74045F]"
                    : "bg-[#F8F7F9] border-black/10 text-[#524B56]"
                }`}
              >
                <button
                  type="button"
                  disabled={!canSelectAsLead}
                  onClick={() => {
                    if (id !== "librarian") onFocusNpc(id);
                  }}
                  className={`px-2 py-1 inline-flex items-center gap-1 font-medium ${
                    canSelectAsLead
                      ? "hover:bg-[#74045F]/10 cursor-pointer"
                      : "cursor-default"
                  }`}
                >
                  {isLead && <Check className="w-3 h-3" strokeWidth={2} />}
                  <span>{npcInfo.name}</span>
                  <span className="text-[10px] opacity-75">
                    {isLead
                      ? "(ตอบหลัก)"
                      : id === "librarian"
                      ? "(นำทาง)"
                      : "(รอเรียก)"}
                  </span>
                </button>

                {canRemove && (
                  <button
                    type="button"
                    onClick={() => onRemoveNpc(id)}
                    title={`เชิญ ${npcInfo.name} ออกจากห้อง`}
                    aria-label={`เชิญ ${npcInfo.name} ออกจากห้อง`}
                    className="px-1.5 py-1 border-l border-black/10 text-[#7D7582] hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" strokeWidth={1.75} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Invite Additional Specialist NPC into the Consultation Room (Unlimited up to all Specialists) */}
      {inviteCandidates.length > 0 && (
        <div className="px-4 py-3 border-t border-black/8 bg-[#FAF8FB] space-y-2">
          <div className="text-[11px] font-medium text-[#524B56] flex items-center gap-1.5">
            <UserPlus className="w-3.5 h-3.5 text-[#74045F]" strokeWidth={1.5} />
            <span>เชิญผู้เชี่ยวชาญเดินเข้าห้องเพิ่ม</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {inviteCandidates.map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() =>
                  onInviteNpc(sp.id as Exclude<NpcId, "librarian">)
                }
                className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white hover:bg-[#FBF2F9] text-[#18141A] hover:text-[#74045F] border border-black/10 hover:border-[#74045F]/40 transition-colors cursor-pointer"
              >
                + {sp.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
