"use client";

import React, { useState } from "react";
import { ArrowRight, Building2, Check, ShieldCheck, Zap } from "lucide-react";
import { SSO_PERSONAS } from "@/data/sso-personas";
import { SsoPersona } from "@/types/kb";
import { NpcSprite } from "./NpcSprite";
import { GhibliLibraryBackdrop } from "./GhibliLibraryBackdrop";

interface SsoLoginScreenProps {
  onLogin: (persona: SsoPersona) => void;
}

export function SsoLoginScreen({ onLogin }: SsoLoginScreenProps) {
  const [selectedId, setSelectedId] = useState<string>(SSO_PERSONAS[0].id);
  const selectedPersona =
    SSO_PERSONAS.find((p) => p.id === selectedId) || SSO_PERSONAS[0];

  return (
    <div className="min-h-screen w-full bg-white flex flex-col lg:flex-row">
      {/* Left Architectural Panel — Locked Proportion PEA Purple (PANTONE 7650 C) */}
      <div className="w-full lg:w-[460px] xl:w-[520px] shrink-0 bg-[#74045F] text-white flex flex-col justify-between p-8 lg:p-10 relative overflow-hidden">
        {/* Top Brand Mark */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-white text-[#74045F] flex items-center justify-center">
            <Zap className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-normal">
              PEA Knowledge Hub
            </div>
            <div className="text-xs text-white/75">
              การไฟฟ้าส่วนภูมิภาค
            </div>
          </div>
        </div>

        {/* Center Editorial Copy + One Rich Moment (Ghibli Pixel Library Scene) */}
        <div className="my-10 space-y-6">
          <div className="space-y-3">
            <div className="inline-block border-l-2 border-[#C7911B] pl-3 text-xs font-medium text-[#F0D99B]">
              ระบบฐานความรู้องค์กรและผู้ช่วยระเบียบ กฟภ.
            </div>
            <h1 className="text-3xl lg:text-4xl font-semibold leading-tight">
              ค้นหาระเบียบ คำสั่ง และอำนาจอนุมัติตามสังกัดของคุณ
            </h1>
            <p className="text-sm text-white/80 leading-relaxed max-w-md">
              เชื่อมคลังเอกสาร PDF และ Markdown ที่ผ่านการตรวจสอบแล้วเข้ากับผู้เชี่ยวชาญ NPC เฉพาะด้าน พร้อมอ้างอิงรายข้อและ API สำหรับ Chatbot ภายในองค์กร
            </p>
          </div>

          {/* Framed Pixel Art Library Moment — Locked 16:9 */}
          <div className="rounded-xl overflow-hidden border border-white/15 bg-[#1B121E]">
            <div className="relative w-full aspect-[16/9]">
              <GhibliLibraryBackdrop variant="hub" />
              <div className="absolute inset-0 bg-[#18141A]/20 flex items-end justify-center pb-2">
                <NpcSprite npcId="librarian" act="idle" size="md" showStatusPill />
              </div>
            </div>
            <div className="px-4 py-3 bg-[#5E034D] text-white flex items-center justify-between text-xs">
              <span className="font-medium">คุณแพรวา · บรรณารักษ์ประจำศูนย์</span>
              <span className="font-mono text-[#F0D99B]">5 NPC Agents</span>
            </div>
          </div>
        </div>

        {/* Bottom Footnote */}
        <div className="text-xs text-white/60 flex items-center justify-between border-t border-white/15 pt-4">
          <span>Demo Prototype · Dual-Format PDF / Markdown</span>
          <span className="font-mono">SSO v2</span>
        </div>
      </div>

      {/* Right Full-Height Persona Selection Panel — Pure White (PANTONE 000 C) */}
      <div className="flex-1 min-w-0 bg-white flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">
        <div className="w-full max-w-2xl mx-auto space-y-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#74045F]">
              <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
              <span>จำลองการเข้าสู่ระบบ PEA Single Sign-On</span>
            </div>
            <h2 className="text-2xl font-semibold text-[#18141A]">
              เลือกโปรไฟล์พนักงานและขนาดสำนักงาน
            </h2>
            <p className="text-sm text-[#524B56]">
              ระบบจะใช้ตำแหน่งและระดับสำนักงานเป็นบริบทในการขมวดท้ายอำนาจอนุมัติและวงเงิน สามารถสลับสังกัดภายหลังได้จากแถบด้านบน
            </p>
          </div>

          {/* Persona Rows */}
          <div className="border border-black/10 rounded-xl divide-y divide-black/10 overflow-hidden">
            {SSO_PERSONAS.map((persona) => {
              const isSelected = persona.id === selectedId;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => setSelectedId(persona.id)}
                  className={`w-full text-left px-5 py-4 transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                    isSelected
                      ? "bg-[#FBF2F9]"
                      : "bg-white hover:bg-[#F8F7F9]"
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? "bg-[#74045F] border-[#74045F] text-white"
                          : "border-black/25 bg-white"
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3" strokeWidth={2.2} />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span className="text-sm font-semibold text-[#18141A]">
                          {persona.fullName}
                        </span>
                        <span className="font-mono text-xs text-[#7D7582] tabular-nums">
                          {persona.employeeCode}
                        </span>
                      </div>
                      <div className="text-xs text-[#524B56] mt-0.5">
                        {persona.position} ({persona.level}) · {persona.officeLabel}
                      </div>
                      <p className="text-xs text-[#7D7582] mt-1.5 leading-relaxed">
                        {persona.authoritySummary}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`font-mono text-xs font-medium px-2.5 py-1 rounded-md border shrink-0 ${
                      isSelected
                        ? "bg-[#74045F] text-white border-[#74045F]"
                        : "bg-white text-[#524B56] border-black/10"
                    }`}
                  >
                    {persona.officeShort}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Primary Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2 text-xs text-[#524B56]">
              <Building2 className="w-4 h-4 text-[#7D7582]" strokeWidth={1.5} />
              <span>
                เข้าใช้งานในนาม{" "}
                <strong className="font-semibold text-[#18141A]">
                  {selectedPersona.fullName}
                </strong>{" "}
                ({selectedPersona.officeShort})
              </span>
            </div>

            <button
              type="button"
              onClick={() => onLogin(selectedPersona)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#74045F] hover:bg-[#5E034D] text-white font-medium px-6 py-2.5 text-sm transition-colors cursor-pointer"
            >
              <span>เข้าสู่ระบบ</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
