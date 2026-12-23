"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Send,
  FileText,
  Paperclip,
  Building2,
  Plus,
  MessageSquare,
  Clock,
} from "lucide-react";
import {
  ChatCitation,
  ChatMessage,
  ChatThread,
  KbDocument,
  NpcAct,
  NpcId,
  SsoPersona,
} from "@/types/kb";
import { NPCS, SPECIALIST_NPCS } from "@/data/npcs";
import { NpcSprite } from "./NpcSprite";
import { ConsultationRoom } from "./ConsultationRoom";

interface SpecialistChatProps {
  activeNpcId: Exclude<NpcId, "librarian">;
  roomNpcIds: NpcId[];
  lensLabel?: string;
  persona: SsoPersona;
  documents: KbDocument[];
  threads: ChatThread[];
  activeThreadId: string;
  messages: ChatMessage[];
  npcAct: NpcAct;
  isLoading: boolean;
  enteringNpcId: NpcId | null;
  enteringKey: number;
  onBackToHub: () => void;
  onSwitchNpc: (npcId: Exclude<NpcId, "librarian">) => void;
  onFocusRoomNpc: (npcId: Exclude<NpcId, "librarian">) => void;
  onInviteNpc: (npcId: Exclude<NpcId, "librarian">) => void;
  onRemoveNpc: (npcId: NpcId) => void;
  onSelectThread: (threadId: string) => void;
  onNewThread: () => void;
  onSendMessage: (text: string) => void;
  onOpenCitation: (docId: string, clauseId?: string) => void;
}

function renderFormattedText(text: string) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-[#18141A]">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1" />;
        const parts = line.split(/(\*\*.*?\*\*)/g);
        return (
          <p key={i} className={line.trim().startsWith("-") ? "pl-3" : ""}>
            {parts.map((part, idx) =>
              part.startsWith("**") && part.endsWith("**") ? (
                <strong key={idx} className="font-semibold text-[#18141A]">
                  {part.slice(2, -2)}
                </strong>
              ) : (
                <React.Fragment key={idx}>{part}</React.Fragment>
              )
            )}
          </p>
        );
      })}
    </div>
  );
}

export function SpecialistChat({
  activeNpcId,
  roomNpcIds,
  lensLabel,
  persona,
  documents,
  threads,
  activeThreadId,
  messages,
  npcAct,
  isLoading,
  enteringNpcId,
  enteringKey,
  onBackToHub,
  onSwitchNpc,
  onFocusRoomNpc,
  onInviteNpc,
  onRemoveNpc,
  onSelectThread,
  onNewThread,
  onSendMessage,
  onOpenCitation,
}: SpecialistChatProps) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const npc = NPCS[activeNpcId];

  const roomDocs = documents.filter(
    (d) => d.status === "published" && d.npcId === activeNpcId
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput("");
  };

  return (
    <div className="w-full flex-1 bg-[#EFECEF] overflow-hidden">
      <div className="max-w-[1600px] mx-auto w-full flex h-[calc(100vh-56px)] animate-room-enter overflow-hidden">
        {/* ZONE 1 (Left Rail): Fixed 260px Chat History Sidebar */}
        <aside className="hidden lg:flex w-[260px] shrink-0 flex-col bg-[#F4F2F6] border-r border-black/10 h-full overflow-hidden">
        {/* Back + New Chat Header */}
        <div className="p-3.5 border-b border-black/8 bg-white/75 space-y-2.5">
          <button
            type="button"
            onClick={onBackToHub}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#524B56] hover:text-[#74045F] cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>กลับโถงหลัก</span>
          </button>

          <button
            type="button"
            onClick={onNewThread}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#74045F] hover:bg-[#5E034D] text-white text-xs font-medium py-2 px-3 transition-colors cursor-pointer shadow-blend-sm"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>เริ่มแชทใหม่</span>
          </button>
        </div>

        {/* History List */}
        <div className="px-3 pt-3 pb-2 flex items-center justify-between text-[11px] font-medium text-[#7D7582]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
            ประวัติการสนทนา
          </span>
          <span className="font-mono tabular-nums">{threads.length}</span>
        </div>

        <div className="flex-1 overflow-y-auto px-2.5 pb-4 space-y-1.5">
          {threads.map((thread) => {
            const isSelected = thread.id === activeThreadId;
            const threadNpc = NPCS[thread.npcId];
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => onSelectThread(thread.id)}
                className={`w-full text-left p-2.5 rounded-xl border transition-[background-color,border-color,box-shadow] duration-150 cursor-pointer ${
                  isSelected
                    ? "bg-white border-[#74045F]/35 shadow-blend-sm"
                    : "bg-transparent border-transparent hover:bg-white/70 hover:border-black/8"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className="shrink-0 w-7 h-7 rounded-lg bg-[#FBF2F9] border border-[#EBC2E3] flex items-center justify-center text-[#74045F] mt-0.5">
                    <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs font-medium line-clamp-1 ${
                        isSelected ? "text-[#74045F]" : "text-[#18141A]"
                      }`}
                    >
                      {thread.title}
                    </div>
                    <div className="flex items-center justify-between gap-1 mt-1 text-[11px] text-[#7D7582]">
                      <span className="truncate">{threadNpc.name}</span>
                      <span className="font-mono text-[10px] shrink-0">
                        {thread.updatedAt}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* ZONE 2 (Center): Fluid Elevated White Chat Workspace */}
      <section className="flex-1 min-w-0 flex flex-col h-full p-2.5 sm:p-4 overflow-hidden">
        <div className="flex-1 flex flex-col bg-white rounded-2xl border border-black/10 shadow-blend-md overflow-hidden">
          {/* Chat Room Header */}
          <div className="px-5 py-3.5 border-b border-black/8 bg-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={onBackToHub}
                className="lg:hidden p-1.5 rounded-lg border border-black/10 text-[#524B56] hover:text-[#74045F] cursor-pointer"
                aria-label="กลับโถงหลัก"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm md:text-base font-semibold text-[#18141A] truncate">
                    ห้องสนทนา: {npc.name}
                  </h2>
                  {lensLabel && (
                    <span className="text-[11px] font-medium text-[#543A0C] bg-[#FCF8EC] border border-[#E6BF5E] px-2 py-0.5 rounded-md truncate max-w-[180px]">
                      {lensLabel}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#7D7582] truncate mt-0.5">
                  {npc.title}
                </p>
              </div>
            </div>

            {/* Compact Specialist Switcher */}
            <div className="flex items-center gap-1 bg-[#F4F2F6] p-1 rounded-lg border border-black/8">
              {SPECIALIST_NPCS.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => onSwitchNpc(sp.id as Exclude<NpcId, "librarian">)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    sp.id === activeNpcId
                      ? "bg-[#74045F] text-white shadow-blend-sm"
                      : "text-[#524B56] hover:text-[#18141A] hover:bg-white/80"
                  }`}
                >
                  {sp.name}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Message Thread */}
          <div className="flex-1 overflow-y-auto px-5 md:px-7 py-5 space-y-5 bg-[#FAF9FB]">
            {messages.map((msg) => {
              if (msg.role === "system_handoff") {
                return (
                  <div
                    key={msg.id}
                    className="flex items-center gap-3 my-2 animate-msg-arrive"
                  >
                    <div className="flex-1 h-px bg-[#C7911B]/35" />
                    <span className="text-xs font-medium text-[#543A0C] bg-[#FCF8EC] border border-[#E6BF5E] px-3 py-1 rounded-lg shadow-blend-sm">
                      {msg.content}
                    </span>
                    <div className="flex-1 h-px bg-[#C7911B]/35" />
                  </div>
                );
              }

              if (msg.role === "user") {
                return (
                  <div key={msg.id} className="flex justify-end animate-msg-arrive">
                    <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-[#74045F] text-white px-4.5 py-3 text-sm shadow-blend-sm">
                      <div className="font-mono text-[11px] text-white/75 mb-1">
                        {persona.shortName} ({persona.officeShort}) · {msg.timestamp}
                      </div>
                      <p className="leading-relaxed">{msg.content}</p>
                    </div>
                  </div>
                );
              }

              const msgNpc = msg.npcId ? NPCS[msg.npcId] : npc;
              return (
                <div
                  key={msg.id}
                  className="flex items-start gap-3 animate-msg-arrive"
                >
                  <div className="shrink-0 bg-white rounded-xl border border-black/10 p-1 shadow-blend-sm">
                    <NpcSprite npcId={msgNpc.id} act="idle" size="sm" />
                  </div>
                  <div className="flex-1 min-w-0 max-w-[90%]">
                    <div className="rounded-2xl rounded-tl-sm bg-white border border-black/10 p-4.5 space-y-3.5 shadow-blend-sm">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-black/8">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#18141A]">
                            {msgNpc.name}
                          </span>
                          <span className="text-xs text-[#7D7582]">
                            {msgNpc.roleBadge}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 font-mono text-[11px] text-[#7D7582]">
                          {msg.poweredBy && (
                            <span>
                              {msg.poweredBy === "gemini"
                                ? "Gemini API"
                                : "PEA KB Engine"}
                            </span>
                          )}
                          <span>{msg.timestamp}</span>
                        </div>
                      </div>

                      {renderFormattedText(msg.content)}

                      {/* Authority Summary Callout (Full Border + Warm Gold Tint) */}
                      {msg.authorityTailoring && (
                        <div className="rounded-xl bg-[#FCF8EC] border border-[#E6BF5E] px-4 py-3">
                          <div className="text-xs font-semibold text-[#543A0C] mb-1">
                            สรุปอำนาจและสิทธิ์ตามสังกัดของคุณ ({persona.officeShort} ·{" "}
                            {persona.position})
                          </div>
                          <p className="text-xs md:text-sm text-[#18141A] leading-relaxed">
                            {msg.authorityTailoring}
                          </p>
                        </div>
                      )}

                      {/* Clickable Citations */}
                      {msg.citations && msg.citations.length > 0 && (
                        <div className="pt-2.5 border-t border-black/8">
                          <div className="text-xs text-[#7D7582] mb-2">
                            แหล่งอ้างอิง (คลิกเพื่อเปิดเทียบ PDF กับ Markdown)
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {msg.citations.map((cit: ChatCitation, idx: number) => (
                              <button
                                key={`${cit.docId}-${cit.clauseId}-${idx}`}
                                type="button"
                                onClick={() => onOpenCitation(cit.docId, cit.clauseId)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-white hover:bg-[#FCF8EC] border border-[#C7911B]/55 text-[#18141A] px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer shadow-blend-sm"
                              >
                                <Paperclip
                                  className="w-3.5 h-3.5 text-[#855C10]"
                                  strokeWidth={1.5}
                                />
                                <span>
                                  {cit.docId} · {cit.clauseId} (หน้า {cit.pageNumber})
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-3 animate-msg-arrive">
                <div className="shrink-0 bg-white rounded-xl border border-black/10 p-1 shadow-blend-sm">
                  <NpcSprite npcId={activeNpcId} act="thinking" size="sm" />
                </div>
                <div className="rounded-xl bg-white border border-black/10 px-4 py-3 text-xs font-medium text-[#524B56] shadow-blend-sm">
                  {npc.name} กำลังตรวจสอบระเบียบและเทียบอำนาจอนุมัติของ{" "}
                  {persona.officeShort}...
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Elevated Docked Composer Area */}
          <div className="border-t border-black/10 bg-white px-5 py-3.5 space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {npc.quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onSendMessage(prompt)}
                  className="text-xs text-[#524B56] hover:text-[#74045F] bg-[#F4F2F6] hover:bg-[#FBF2F9] border border-black/8 hover:border-[#74045F]/35 px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-[#7D7582] px-0.5">
                <span>
                  ผู้ตอบหลักขณะนี้:{" "}
                  <strong className="font-semibold text-[#74045F]">
                    {npc.name}
                  </strong>{" "}
                  ({npc.roleBadge})
                </span>
                <span>ตอบทีละ 1 ผู้เชี่ยวชาญ</span>
              </div>
              <div className="flex items-center gap-2.5">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={isLoading}
                  placeholder={`พิมพ์คำถามถึง ${npc.name}`}
                  className="flex-1 rounded-xl border border-black/15 bg-[#FAF9FB] focus:bg-white px-4 py-2.5 text-sm text-[#18141A] placeholder:text-[#7D7582] focus:outline-none focus:border-[#74045F] transition-colors"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#74045F] hover:bg-[#5E034D] text-white font-medium px-5 py-2.5 text-sm transition-colors cursor-pointer disabled:opacity-45 shadow-blend-sm"
                >
                  <Send className="w-4 h-4" strokeWidth={1.5} />
                  <span>ส่งคำถาม</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* ZONE 3 (Right Panel): Fixed 360px-388px Interactive Consultation Room & Reference Shelf */}
      <aside className="hidden lg:flex w-[356px] xl:w-[388px] shrink-0 flex-col bg-[#FAF8FB] border-l border-black/10 h-full overflow-y-auto p-4 space-y-4">
        {/* Interactive Consultation Room with Walk-in Door & Overhead Bubbles */}
        <ConsultationRoom
          roomNpcIds={roomNpcIds}
          activeNpcId={activeNpcId}
          activeNpcAct={npcAct}
          persona={persona}
          isUserTyping={input.trim().length > 0}
          enteringNpcId={enteringNpcId}
          enteringKey={enteringKey}
          onFocusNpc={onFocusRoomNpc}
          onInviteNpc={onInviteNpc}
          onRemoveNpc={onRemoveNpc}
        />

        {/* Active Specialist Info & SSO Context Card */}
        <div className="bg-white rounded-2xl border border-black/10 shadow-blend-sm p-4 space-y-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-[#18141A] text-sm">
                {npc.name}
              </h3>
              <span className="text-[11px] font-medium text-[#74045F] bg-[#FBF2F9] border border-[#EBC2E3] px-2 py-0.5 rounded-md">
                {npc.roleBadge}
              </span>
            </div>
            <p className="text-xs text-[#524B56] mt-1.5 leading-relaxed">
              {npc.description}
            </p>
          </div>

          <div className="rounded-xl bg-[#FCF8EC] border border-[#E6BF5E] px-3 py-2.5 text-xs">
            <div className="font-medium text-[#543A0C] flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>บริบทสังกัด SSO</span>
            </div>
            <div className="text-[#18141A] mt-1 font-medium">
              {persona.officeLabel}
            </div>
            <div className="text-[#524B56] text-[11px] mt-0.5">
              {persona.position} ({persona.level})
            </div>
          </div>
        </div>

        {/* Reference Documents in Scope */}
        <div className="bg-white rounded-2xl border border-black/10 shadow-blend-sm p-4 flex-1">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#18141A] inline-flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#74045F]" strokeWidth={1.5} />
              เอกสารอ้างอิงในขอบเขต
            </span>
            <span className="font-mono text-xs text-[#7D7582] tabular-nums">
              {roomDocs.length}
            </span>
          </div>

          <div className="space-y-2">
            {roomDocs.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() =>
                  onOpenCitation(doc.id, doc.pdfClauses[0]?.clauseId)
                }
                className="w-full text-left p-3 rounded-xl border border-black/8 bg-[#FAF9FB] hover:bg-white hover:border-[#74045F]/50 hover:shadow-blend-sm transition-[background-color,border-color,box-shadow] duration-150 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#74045F]">
                  <span>{doc.id}</span>
                  <span className="text-[#7D7582]">{doc.docNumber}</span>
                </div>
                <div className="text-xs font-medium text-[#18141A] mt-1 line-clamp-2">
                  {doc.title}
                </div>
              </button>
            ))}
          </div>
        </div>
      </aside>
      </div>
    </div>
  );
}
