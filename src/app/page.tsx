"use client";

import React, { useRef, useState } from "react";
import {
  Zap,
  User,
  FileCheck2,
  Code2,
  Send,
  LogOut,
  ChevronDown,
  Building2,
  ArrowRight,
  Clock,
} from "lucide-react";
import { INITIAL_DOCUMENTS } from "@/data/documents";
import { NPCS, SPECIALIST_NPCS } from "@/data/npcs";
import { SSO_PERSONAS } from "@/data/sso-personas";
import {
  ChatMessage,
  ChatThread,
  KbDocument,
  NpcAct,
  NpcId,
  SsoPersona,
} from "@/types/kb";
import { SsoLoginScreen } from "@/components/SsoLoginScreen";
import { LensSelector, SelectedLensFilter } from "@/components/LensSelector";
import { SpecialistChat } from "@/components/SpecialistChat";
import { CitationDrawer } from "@/components/CitationDrawer";
import { AdminStudio } from "@/components/AdminStudio";
import { ApiPlayground } from "@/components/ApiPlayground";
import { NpcSprite } from "@/components/NpcSprite";
import { GhibliLibraryBackdrop } from "@/components/GhibliLibraryBackdrop";
import { smartFallbackReply } from "@/lib/smart-fallback";

type AppRoleTab = "user" | "admin" | "api";

function getTimeString() {
  return new Date().toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function createInitialThreads(): ChatThread[] {
  return [
    {
      id: "thread-sample-1",
      title: "วงเงินจัดซื้อด่วน 150,000 บาท ใครอนุมัติ",
      npcId: "legal",
      roomNpcIds: ["librarian", "legal"],
      lensLabel: "มอบอำนาจ: จัดซื้อจัดจ้าง",
      officeShort: "กฟส.",
      updatedAt: "10:15",
      wasSpawned: true,
      messages: [
        {
          id: "s1-u1",
          role: "user",
          content: "จะจัดซื้ออุปกรณ์ซ่อมด่วนวงเงิน 150,000 บาท ใครมีอำนาจอนุมัติ?",
          timestamp: "10:14",
        },
        {
          id: "s1-handoff",
          role: "system_handoff",
          content:
            "ส่งต่อห้องสนทนาไปยัง พี่นิติ · ผู้เชี่ยวชาญหนังสือมอบอำนาจ นิติกรรม และจัดซื้อจัดจ้าง",
          timestamp: "10:14",
        },
        {
          id: "s1-a1",
          role: "assistant",
          npcId: "legal",
          content:
            "ตาม **หนังสือมอบอำนาจการสั่งซื้อ สั่งจ้าง กรณีเร่งด่วนและวิธีเฉพาะเจาะจง (กฟภ. มอ. 12/2567)** ข้อ 4.2 กำหนดเกณฑ์วงเงินอนุมัติแยกตามขนาดสำนักงาน ดังนี้ครับ:\n\n- **กฟส.**: ผจก.กฟส. อนุมัติไม่เกิน **100,000 บาท**\n- **กฟจ.**: ผจก.กฟจ. อนุมัติไม่เกิน **500,000 บาท**\n- **กฟข.**: ผอ.กฟข. อนุมัติไม่เกิน **2,000,000 บาท**",
          authorityTailoring:
            "จากตำแหน่ง วิศวกรปฏิบัติการ และสังกัด การไฟฟ้าส่วนภูมิภาคสาขา (กฟส.) ของคุณ วงเงิน 150,000 บาท เกินอำนาจ ผจก.กฟส. (100,000 บาท) ต้องเสนอขออนุมัติต่อ ผจก.กฟจ. ต้นสังกัด ตามข้อ 4.2.2 ครับ",
          citations: [
            {
              docId: "DOC-01",
              docTitle: "มอบอำนาจจัดซื้อจัดจ้างฯ 2567",
              clauseId: "ข้อ 4.2",
              pageNumber: 3,
              snippet: "4.2.1 ผจก.กฟส. อนุมัติไม่เกิน 100,000 บาท | 4.2.2 ผจก.กฟจ. อนุมัติไม่เกิน 500,000 บาท",
            },
          ],
          timestamp: "10:15",
          poweredBy: "fallback",
        },
      ],
    },
    {
      id: "thread-sample-2",
      title: "ขั้นตอนขออนุมัติดับไฟระบบจำหน่าย 22 kV",
      npcId: "engineering",
      roomNpcIds: ["engineering"],
      lensLabel: "บำรุงรักษาระบบไฟฟ้า",
      officeShort: "กฟส.",
      updatedAt: "เมื่อวาน",
      messages: [
        {
          id: "s2-u1",
          role: "user",
          content: "ขั้นตอนขออนุมัติดับไฟซ่อมระบบจำหน่าย 22 kV ต้องแจ้งล่วงหน้ากี่วัน?",
          timestamp: "14:20",
        },
        {
          id: "s2-a1",
          role: "assistant",
          npcId: "engineering",
          content:
            "ตาม **คู่มือความปลอดภัยในการปฏิบัติงานระบบจำหน่าย 22 kV (กฟภ. คม. 05/2568)** ข้อ 3.1 การดับไฟตามแผนในระดับ กฟส./กฟจ. ต้องยื่นคำขอผ่านระบบ OMS ล่วงหน้าอย่างน้อย **7 วันทำการ** และประชาสัมพันธ์แจ้งผู้ใช้ไฟล่วงหน้าไม่น้อยกว่า 3 วันครับ",
          authorityTailoring:
            "จากสังกัด กฟส. ของคุณ ให้ยื่นผ่าน OMS ล่วงหน้า 7 วันทำการ และรับ Switching Code จากศูนย์สั่งการก่อนปฏิบัติงานตามข้อ 3.1–3.2 ครับ",
          citations: [
            {
              docId: "DOC-03",
              docTitle: "คู่มือความปลอดภัยและดับไฟ 22 kV",
              clauseId: "ข้อ 3.1",
              pageNumber: 6,
              snippet: "สายจำหน่าย 22 kV ยื่นคำขอผ่านระบบ OMS ล่วงหน้าอย่างน้อย 7 วันทำการ",
            },
          ],
          timestamp: "14:20",
          poweredBy: "fallback",
        },
      ],
    },
  ];
}

export default function HomePage() {
  const [persona, setPersona] = useState<SsoPersona | null>(null);
  const [roleTab, setRoleTab] = useState<AppRoleTab>("user");
  const [documents, setDocuments] = useState<KbDocument[]>(INITIAL_DOCUMENTS);
  const [showPersonaMenu, setShowPersonaMenu] = useState(false);

  // Chat Threads & Active Room
  const [threads, setThreads] = useState<ChatThread[]>(createInitialThreads);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [enteringNpcId, setEnteringNpcId] = useState<NpcId | null>(null);
  const [enteringKey, setEnteringKey] = useState<number>(0);

  // Librarian Hub State
  const [librarianInput, setLibrarianInput] = useState("");
  const [librarianAct, setLibrarianAct] = useState<NpcAct>("idle");
  const [librarianHandoffNote, setLibrarianHandoffNote] = useState<string | null>(null);

  // Specialist Room Animation State
  const [specialistAct, setSpecialistAct] = useState<NpcAct>("idle");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const talkingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleIdleAfterTalk = (ms = 2400) => {
    if (talkingTimerRef.current) clearTimeout(talkingTimerRef.current);
    setSpecialistAct("talking");
    talkingTimerRef.current = setTimeout(() => {
      setSpecialistAct("idle");
      talkingTimerRef.current = null;
    }, ms);
  };

  // Side-by-Side Citation Drawer
  const [citationDocId, setCitationDocId] = useState<string | null>(null);
  const [citationClauseId, setCitationClauseId] = useState<string | undefined>(undefined);

  if (!persona) {
    return <SsoLoginScreen onLogin={(p) => setPersona(p)} />;
  }

  const activeThread = activeThreadId
    ? threads.find((t) => t.id === activeThreadId) || null
    : null;

  const citedDocument = citationDocId
    ? documents.find((d) => d.id === citationDocId) || null
    : null;

  const createAndOpenThread = (
    npcId: Exclude<NpcId, "librarian">,
    options?: {
      lensLabel?: string;
      title?: string;
      initialMessages?: ChatMessage[];
      wasSpawned?: boolean;
    }
  ) => {
    const sp = NPCS[npcId];
    const now = getTimeString();
    const newId = `thread-${Date.now()}`;
    const defaultGreeting: ChatMessage = {
      id: `greet-${Date.now()}`,
      role: "assistant",
      npcId,
      content: `${sp.greeting.replace(/!/g, "")}\n\nสามารถเลือกคำถามด้านล่างหรือพิมพ์สอบถามเกี่ยวกับระเบียบและอำนาจอนุมัติของ **${persona.officeLabel}** ได้เลยครับ`,
      timestamp: now,
    };

    const newThread: ChatThread = {
      id: newId,
      title: options?.title || options?.lensLabel || `สนทนากับ ${sp.name}`,
      npcId,
      roomNpcIds: options?.wasSpawned ? ["librarian", npcId] : [npcId],
      lensLabel: options?.lensLabel,
      officeShort: persona.officeShort,
      updatedAt: now,
      messages: options?.initialMessages || [defaultGreeting],
      wasSpawned: options?.wasSpawned,
    };

    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newId);
    setEnteringNpcId(npcId);
    setEnteringKey((k) => k + 1);
    if (options?.wasSpawned) {
      scheduleIdleAfterTalk(2600);
    } else {
      if (talkingTimerRef.current) clearTimeout(talkingTimerRef.current);
      setSpecialistAct("idle");
    }
  };

  const handleSelectLens = (selection: SelectedLensFilter) => {
    createAndOpenThread(selection.npcId, {
      lensLabel: selection.label,
      title: selection.label,
      wasSpawned: false,
    });
  };

  const handleSelectExistingThread = (threadId: string) => {
    setActiveThreadId(threadId);
    setEnteringNpcId(null);
    if (talkingTimerRef.current) clearTimeout(talkingTimerRef.current);
    setSpecialistAct("idle");
  };

  const handleFocusRoomNpc = (npcId: Exclude<NpcId, "librarian">) => {
    if (!activeThread) return;
    setThreads((prev) =>
      prev.map((t) => (t.id === activeThread.id ? { ...t, npcId } : t))
    );
    setEnteringNpcId(null);
    if (talkingTimerRef.current) clearTimeout(talkingTimerRef.current);
    setSpecialistAct("idle");
  };

  const handleInviteNpcIntoRoom = (npcId: Exclude<NpcId, "librarian">) => {
    if (!activeThread) return;
    const sp = NPCS[npcId];
    const now = getTimeString();
    const alreadyInRoom = (activeThread.roomNpcIds || [activeThread.npcId]).includes(npcId);

    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== activeThread.id) return t;
        const currentRoom = t.roomNpcIds || [t.npcId];
        const nextRoom = currentRoom.includes(npcId)
          ? currentRoom
          : [...currentRoom, npcId];
        return {
          ...t,
          npcId,
          roomNpcIds: nextRoom,
          updatedAt: now,
          messages: alreadyInRoom
            ? [
                ...t.messages,
                {
                  id: `lead-${Date.now()}`,
                  role: "system_handoff",
                  content: `สลับผู้ตอบหลักเป็น ${sp.name} · ${sp.roleBadge}`,
                  timestamp: now,
                },
              ]
            : [
                ...t.messages,
                {
                  id: `invite-${Date.now()}`,
                  role: "system_handoff",
                  content: `เชิญ ${sp.name} · ${sp.roleBadge} เดินเข้าห้องให้คำปรึกษา (เป็นผู้ตอบหลัก)`,
                  timestamp: now,
                },
                {
                  id: `invite-greet-${Date.now() + 1}`,
                  role: "assistant",
                  npcId,
                  content: `${sp.greeting.replace(/!/g, "")} ยินดีมาร่วมให้คำปรึกษาในห้องนี้ครับ`,
                  timestamp: now,
                },
              ],
        };
      })
    );
    if (!alreadyInRoom) {
      setEnteringNpcId(npcId);
      setEnteringKey((k) => k + 1);
      scheduleIdleAfterTalk(2800);
    } else {
      if (talkingTimerRef.current) clearTimeout(talkingTimerRef.current);
      setSpecialistAct("idle");
    }
  };

  const handleRemoveNpcFromRoom = (npcId: NpcId) => {
    if (!activeThread) return;
    const currentRoom = activeThread.roomNpcIds || [activeThread.npcId];
    const remaining = currentRoom.filter((id) => id !== npcId);
    const remainingSpecialists = remaining.filter(
      (id): id is Exclude<NpcId, "librarian"> => id !== "librarian"
    );

    // Always keep at least 1 specialist in the consultation room
    if (remainingSpecialists.length === 0) return;

    const removedNpc = NPCS[npcId];
    const nextLead: Exclude<NpcId, "librarian"> =
      npcId === activeThread.npcId
        ? remainingSpecialists[remainingSpecialists.length - 1]
        : activeThread.npcId;
    const now = getTimeString();

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              npcId: nextLead,
              roomNpcIds: remaining,
              updatedAt: now,
              messages: [
                ...t.messages,
                {
                  id: `remove-${Date.now()}`,
                  role: "system_handoff",
                  content:
                    npcId === activeThread.npcId
                      ? `เชิญ ${removedNpc.name} ออกจากห้องแล้ว · สลับผู้ตอบหลักเป็น ${NPCS[nextLead].name}`
                      : `เชิญ ${removedNpc.name} ออกจากห้องให้คำปรึกษาแล้ว`,
                  timestamp: now,
                },
              ],
            }
          : t
      )
    );
    setEnteringNpcId(null);
    if (talkingTimerRef.current) clearTimeout(talkingTimerRef.current);
    setSpecialistAct("idle");
  };

  const handleAskLibrarian = async (questionText: string) => {
    if (!questionText.trim() || isChatLoading) return;
    setIsChatLoading(true);
    setLibrarianAct("thinking");
    setLibrarianHandoffNote(
      "คุณแพรวากำลังวิเคราะห์คำถามและเชิญผู้เชี่ยวชาญเฉพาะด้านเข้าห้องสนทนา"
    );

    try {
      let data: ReturnType<typeof smartFallbackReply> & { poweredBy?: "gemini" | "fallback" };
      if (process.env.NEXT_PUBLIC_STATIC_DEMO === "true") {
        data = smartFallbackReply(questionText, "librarian", persona, documents);
      } else {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: questionText,
            activeNpcId: "librarian",
            persona,
            documents,
          }),
        });
        data = res.ok
          ? await res.json()
          : smartFallbackReply(questionText, "librarian", persona, documents);
      }

      const spawnedId: Exclude<NpcId, "librarian"> = data.spawnNpcId || "legal";
      const spawnedNpc = NPCS[spawnedId];

      setLibrarianAct("talking");
      setLibrarianHandoffNote(
        `กำลังส่งต่อให้ ${spawnedNpc.name} (${spawnedNpc.roleBadge})`
      );

      const now = getTimeString();
      const handoffThread: ChatMessage[] = [
        {
          id: `u-${Date.now()}`,
          role: "user",
          content: questionText,
          timestamp: now,
        },
        {
          id: `lib-${Date.now() + 1}`,
          role: "assistant",
          npcId: "librarian",
          content: String(data.reply || "").replace(/!/g, ""),
          timestamp: now,
          poweredBy: data.poweredBy,
        },
        {
          id: `spawn-${Date.now() + 2}`,
          role: "system_handoff",
          content: `ส่งต่อห้องสนทนาไปยัง ${spawnedNpc.name} · ${spawnedNpc.title}`,
          timestamp: now,
        },
        {
          id: `sp-${Date.now() + 3}`,
          role: "assistant",
          npcId: spawnedId,
          content: data.specialistReply || data.reply,
          authorityTailoring: data.authorityTailoring,
          citations: data.citations || [],
          timestamp: now,
          poweredBy: data.poweredBy,
        },
      ];

      setTimeout(() => {
        setLibrarianInput("");
        setLibrarianAct("idle");
        setLibrarianHandoffNote(null);
        setIsChatLoading(false);
        createAndOpenThread(spawnedId, {
          lensLabel: "ส่งต่อโดยคุณแพรวา",
          title: questionText.slice(0, 44),
          initialMessages: handoffThread,
          wasSpawned: true,
        });
      }, 720);
    } catch {
      setLibrarianAct("idle");
      setLibrarianHandoffNote("ไม่สามารถเชื่อมต่อได้ชั่วคราว กรุณาลองใหม่อีกครั้ง");
      setIsChatLoading(false);
    }
  };

  const handleSendSpecialistMessage = async (questionText: string) => {
    if (!activeThread || !questionText.trim() || isChatLoading) return;
    const threadId = activeThread.id;
    const npcId = activeThread.npcId;
    const now = getTimeString();

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: questionText,
      timestamp: now,
    };

    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              title:
                t.messages.length <= 1 ? questionText.slice(0, 44) : t.title,
              updatedAt: now,
              messages: [...t.messages, userMsg],
            }
          : t
      )
    );

    setIsChatLoading(true);
    setSpecialistAct("thinking");

    try {
      let data: ReturnType<typeof smartFallbackReply> & { poweredBy?: "gemini" | "fallback" };
      if (process.env.NEXT_PUBLIC_STATIC_DEMO === "true") {
        data = smartFallbackReply(questionText, npcId, persona, documents);
      } else {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: questionText,
            activeNpcId: npcId,
            persona,
            documents,
          }),
        });
        data = res.ok
          ? await res.json()
          : smartFallbackReply(questionText, npcId, persona, documents);
      }

      const replyMsg: ChatMessage = {
        id: `a-${Date.now() + 1}`,
        role: "assistant",
        npcId,
        content: data.reply,
        authorityTailoring: data.authorityTailoring,
        citations: data.citations || [],
        timestamp: getTimeString(),
        poweredBy: data.poweredBy,
      };

      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                updatedAt: getTimeString(),
                messages: [...t.messages, replyMsg],
              }
            : t
        )
      );
      scheduleIdleAfterTalk(2400);
    } catch {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                messages: [
                  ...t.messages,
                  {
                    id: `err-${Date.now()}`,
                    role: "assistant",
                    npcId,
                    content:
                      "เกิดข้อขัดข้องในการเชื่อมต่อชั่วคราว กรุณาส่งคำถามอีกครั้ง",
                    timestamp: getTimeString(),
                  },
                ],
              }
            : t
        )
      );
      setSpecialistAct("idle");
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-white">
      {/* Quiet, Full-Width 56px Top Navigation Bar */}
      <header className="sticky top-0 z-30 h-14 w-full bg-white border-b border-black/10">
        <div className="max-w-[1600px] mx-auto h-full px-4 lg:px-6 flex items-center justify-between gap-4">
        {/* Flat Solid PEA Brand Mark */}
        <button
          type="button"
          onClick={() => {
            setRoleTab("user");
            setActiveThreadId(null);
          }}
          className="flex items-center gap-2.5 cursor-pointer text-left shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-[#74045F] text-white flex items-center justify-center">
            <Zap className="w-4 h-4" strokeWidth={1.75} />
          </div>
          <div className="leading-tight">
            <div className="font-semibold text-[#18141A] text-sm">
              PEA Knowledge Hub
            </div>
            <div className="text-[11px] text-[#7D7582] hidden sm:block">
              การไฟฟ้าส่วนภูมิภาค
            </div>
          </div>
        </button>

        {/* Quiet Text Tab Navigation */}
        <nav className="flex items-center h-full gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setRoleTab("user")}
            className={`h-full inline-flex items-center gap-1.5 px-3 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              roleTab === "user"
                ? "border-[#74045F] text-[#74045F]"
                : "border-transparent text-[#524B56] hover:text-[#18141A]"
            }`}
          >
            <User className="w-4 h-4" strokeWidth={1.5} />
            <span>ผู้ใช้งาน</span>
          </button>
          <button
            type="button"
            onClick={() => setRoleTab("admin")}
            className={`h-full inline-flex items-center gap-1.5 px-3 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              roleTab === "admin"
                ? "border-[#74045F] text-[#74045F]"
                : "border-transparent text-[#524B56] hover:text-[#18141A]"
            }`}
          >
            <FileCheck2 className="w-4 h-4" strokeWidth={1.5} />
            <span>จัดการเอกสาร</span>
          </button>
          <button
            type="button"
            onClick={() => setRoleTab("api")}
            className={`h-full inline-flex items-center gap-1.5 px-3 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              roleTab === "api"
                ? "border-[#74045F] text-[#74045F]"
                : "border-transparent text-[#524B56] hover:text-[#18141A]"
            }`}
          >
            <Code2 className="w-4 h-4" strokeWidth={1.5} />
            <span>Developer API</span>
          </button>
        </nav>

        {/* Quiet SSO Context Switcher */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setShowPersonaMenu((v) => !v)}
            className="inline-flex items-center gap-2.5 rounded-lg border border-black/12 bg-white hover:bg-[#F4F2F6] px-3 py-1.5 text-xs transition-colors cursor-pointer"
          >
            <span className="font-mono text-[11px] font-medium text-[#543A0C] bg-[#FCF8EC] border border-[#E6BF5E] px-1.5 py-0.5 rounded">
              {persona.officeShort}
            </span>
            <span className="font-medium text-[#18141A] hidden md:inline">
              {persona.shortName} · {persona.level}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#7D7582]" strokeWidth={1.5} />
          </button>

          {showPersonaMenu && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-black/12 shadow-blend-md py-1 z-40">
              <div className="px-3.5 py-2 border-b border-black/8 text-[11px] font-medium text-[#7D7582] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>สลับสังกัด SSO เพื่อเทียบอำนาจอนุมัติ</span>
              </div>
              <div className="py-1">
                {SSO_PERSONAS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPersona(p);
                      setShowPersonaMenu(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      p.id === persona.id
                        ? "bg-[#FBF2F9] text-[#74045F] font-medium"
                        : "hover:bg-[#F4F2F6] text-[#18141A]"
                    }`}
                  >
                    <div>
                      <div>{p.fullName}</div>
                      <div className="text-[11px] text-[#7D7582]">
                        {p.position} ({p.level})
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-[#543A0C] bg-[#FCF8EC] border border-[#E6BF5E] px-2 py-0.5 rounded">
                      {p.officeShort}
                    </span>
                  </button>
                ))}
              </div>
              <div className="pt-1 border-t border-black/8">
                <button
                  type="button"
                  onClick={() => {
                    setShowPersonaMenu(false);
                    setPersona(null);
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#524B56] hover:bg-[#F4F2F6] hover:text-[#18141A] cursor-pointer transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>กลับหน้าเลือก PEA SSO</span>
                </button>
              </div>
            </div>
          )}
        </div>
        </div>
      </header>

      {/* Full-Page Main Content Area */}
      <main className="flex-1 w-full flex flex-col">
        {roleTab === "admin" && (
          <AdminStudio
            documents={documents}
            onUpdateDocument={(updated) =>
              setDocuments((prev) =>
                prev.map((d) => (d.id === updated.id ? updated : d))
              )
            }
            onAddDocument={(newDoc) => setDocuments((prev) => [newDoc, ...prev])}
          />
        )}

        {roleTab === "api" && <ApiPlayground documents={documents} />}

        {roleTab === "user" && activeThread && (
          <SpecialistChat
            activeNpcId={activeThread.npcId}
            roomNpcIds={activeThread.roomNpcIds || [activeThread.npcId]}
            lensLabel={activeThread.lensLabel}
            persona={persona}
            documents={documents}
            threads={threads}
            activeThreadId={activeThread.id}
            messages={activeThread.messages}
            npcAct={specialistAct}
            isLoading={isChatLoading}
            enteringNpcId={enteringNpcId}
            enteringKey={enteringKey}
            onBackToHub={() => setActiveThreadId(null)}
            onSwitchNpc={(npcId) => handleInviteNpcIntoRoom(npcId)}
            onFocusRoomNpc={handleFocusRoomNpc}
            onInviteNpc={handleInviteNpcIntoRoom}
            onRemoveNpc={handleRemoveNpcFromRoom}
            onSelectThread={handleSelectExistingThread}
            onNewThread={() =>
              createAndOpenThread(activeThread.npcId, {
                lensLabel: activeThread.lensLabel,
                wasSpawned: false,
              })
            }
            onSendMessage={handleSendSpecialistMessage}
            onOpenCitation={(docId, clauseId) => {
              setCitationDocId(docId);
              setCitationClauseId(clauseId);
            }}
          />
        )}

        {roleTab === "user" && !activeThread && (
          <div className="flex-1 w-full bg-[#EFECEF]">
            <div className="max-w-[1600px] mx-auto w-full flex flex-col lg:flex-row min-h-[calc(100vh-56px)]">
              {/* Left Locked-Width Librarian Desk (Elevated White Surface) */}
              <aside className="w-full lg:w-[400px] xl:w-[430px] shrink-0 border-b lg:border-b-0 lg:border-r border-black/10 bg-white flex flex-col justify-between shadow-blend-sm z-10">
                <div>
                  {/* Locked 16:9 Pixel Art Moment: PEA Library Counter */}
                  <div className="relative w-full aspect-[16/9] border-b border-black/10 overflow-hidden bg-[#1B121E] shadow-blend-stage">
                    <GhibliLibraryBackdrop variant="hub" />
                    <div className="absolute inset-0 bg-[#18141A]/15 flex flex-col items-center justify-end pb-3">
                      <NpcSprite
                        npcId="librarian"
                        act={librarianAct}
                        size="md"
                        showStatusPill
                      />
                    </div>
                  </div>

                {/* Librarian Copy & Quick Questions */}
                <div className="p-6 space-y-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h1 className="text-lg font-semibold text-[#18141A]">
                        {NPCS.librarian.name}
                      </h1>
                      <span className="font-mono text-[11px] text-[#74045F] bg-[#FBF2F9] border border-[#EBC2E3] px-2 py-0.5 rounded-md">
                        Orchestrator
                      </span>
                    </div>
                    <p className="text-xs text-[#7D7582] mt-0.5">
                      {NPCS.librarian.title}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#FCF8EC] border border-[#E6BF5E] px-4 py-3 text-xs md:text-sm text-[#18141A] leading-relaxed">
                    {librarianHandoffNote ? (
                      <span className="font-medium text-[#74045F]">
                        {librarianHandoffNote}
                      </span>
                    ) : (
                      <>
                        หากไม่แน่ใจว่าระเบียบหรือคำสั่งที่ต้องการอยู่หมวดใด
                        พิมพ์ถามตรงนี้ได้เลย แพรวาจะวิเคราะห์คำถามและส่งต่อให้{" "}
                        <strong className="font-semibold">
                          NPC ผู้เชี่ยวชาญเฉพาะด้าน
                        </strong>{" "}
                        พร้อมเทียบสิทธิ์ตามสังกัด {persona.officeShort}
                      </>
                    )}
                  </div>

                  {/* Quick-Ask List Rows */}
                  <div>
                    <div className="text-xs font-medium text-[#7D7582] mb-2">
                      ตัวอย่างคำถามทดสอบการ Spawn ผู้เชี่ยวชาญ
                    </div>
                    <div className="border border-black/10 rounded-xl divide-y divide-black/8 overflow-hidden bg-white shadow-blend-sm">
                      {NPCS.librarian.quickPrompts.map((q) => (
                        <button
                          key={q}
                          type="button"
                          disabled={isChatLoading}
                          onClick={() => handleAskLibrarian(q)}
                          className="w-full text-left px-3.5 py-2.5 text-xs text-[#18141A] hover:bg-[#FBF2F9] hover:text-[#74045F] transition-colors cursor-pointer flex items-center justify-between gap-3 disabled:opacity-50"
                        >
                          <span className="leading-snug">{q}</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 text-[#7D7582] shrink-0"
                            strokeWidth={1.5}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick jump to Recent Chat History */}
                  {threads.length > 0 && (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => handleSelectExistingThread(threads[0].id)}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F4F2F6] hover:bg-[#FBF2F9] border border-black/8 text-xs font-medium text-[#524B56] hover:text-[#74045F] transition-colors cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>เปิดประวัติการสนทนาล่าสุด ({threads.length})</span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Docked Bottom Ask Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskLibrarian(librarianInput);
                }}
                className="p-4 border-t border-black/10 bg-[#FAF9FB] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={librarianInput}
                  onChange={(e) => setLibrarianInput(e.target.value)}
                  disabled={isChatLoading}
                  placeholder="ถามคุณแพรวาเกี่ยวกับระเบียบหรือวงเงินอนุมัติ"
                  className="flex-1 rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#18141A] placeholder:text-[#7D7582] focus:outline-none focus:border-[#74045F]"
                />
                <button
                  type="submit"
                  disabled={isChatLoading || !librarianInput.trim()}
                  className="inline-flex items-center justify-center rounded-xl bg-[#74045F] hover:bg-[#5E034D] text-white px-4 py-2.5 text-sm transition-colors cursor-pointer disabled:opacity-45 shadow-blend-sm"
                  aria-label="ส่งคำถามถึงคุณแพรวา"
                >
                  <Send className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </form>
            </aside>

            {/* Right Fluid View Lens + Direct Specialist Roster */}
            <section className="flex-1 min-w-0 flex flex-col justify-between bg-[#F4F2F6]">
              <div className="flex-1 flex flex-col">
                <LensSelector
                  documents={documents}
                  currentOfficeSize={persona.officeSize}
                  onSelectLens={handleSelectLens}
                />
              </div>

              {/* Bottom Specialist Directory Strip */}
              <div className="border-t border-black/10 bg-white px-6 py-5 shadow-blend-sm">
                <div className="flex items-baseline justify-between mb-3">
                  <h3 className="text-sm font-semibold text-[#18141A]">
                    เข้าห้องผู้เชี่ยวชาญเฉพาะด้านโดยตรง
                  </h3>
                  <span className="font-mono text-xs text-[#7D7582]">
                    4 ผู้เชี่ยวชาญ
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                  {SPECIALIST_NPCS.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() =>
                        createAndOpenThread(
                          sp.id as Exclude<NpcId, "librarian">,
                          { wasSpawned: false }
                        )
                      }
                      className="text-left p-3 rounded-xl border border-black/10 bg-white hover:border-[#74045F]/60 shadow-blend-sm transition-[border-color,box-shadow] duration-150 cursor-pointer flex items-center gap-3"
                    >
                      <div className="shrink-0 bg-[#F4F2F6] rounded-lg border border-black/8 p-1">
                        <NpcSprite npcId={sp.id} act="idle" size="sm" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-[#18141A] text-xs truncate">
                          {sp.name}
                        </div>
                        <div className="text-[11px] text-[#74045F] truncate">
                          {sp.roleBadge}
                        </div>
                        <div className="text-[11px] text-[#7D7582] mt-0.5 truncate">
                          {sp.domains[0]}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>
            </div>
          </div>
        )}
      </main>

      {/* Side-by-Side Citation Drawer */}
      <CitationDrawer
        document={citedDocument}
        highlightClauseId={citationClauseId}
        onClose={() => {
          setCitationDocId(null);
          setCitationClauseId(undefined);
        }}
      />
    </div>
  );
}
